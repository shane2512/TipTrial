import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import process from 'node:process';
import { isAddress } from './solana-address.ts';
import type { Candle, CandleData, SellQuote, TokenData } from './contracts.ts';

const usdc = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const maxRaw = (1n << 64n) - 1n;
const minute = 60_000;

type Config = { plan: 'demo' | 'analyst'; coinGeckoKey: string; jupiterKey: string };
type Payload = TokenData | CandleData | SellQuote;
type Route = { kind: 'token' | 'ohlcv' | 'quote'; address: string; params: URLSearchParams };
type Cached = { body: Payload; expires: number };

class HttpError extends Error {
  status: number;
  code: string;
  retryAfter: number | undefined;

  constructor(status: number, code: string, retryAfter?: number) {
    super(code);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

function isRawAmount(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{0,19}$/.test(value) && BigInt(value) <= maxRaw;
}

function parseRoute(request: IncomingMessage): Route {
  if (request.method !== 'GET') throw new HttpError(405, 'method_not_allowed');
  const target = request.url ?? '';
  if (!target.startsWith('/') || target.length > 512 || target.includes('#') || request.headers['transfer-encoding']
    || (request.headers['content-length'] && request.headers['content-length'] !== '0')) {
    throw new HttpError(400, 'invalid_request');
  }
  const questionMark = target.indexOf('?');
  const pathname = questionMark === -1 ? target : target.slice(0, questionMark);
  const params = new URLSearchParams(questionMark === -1 ? '' : target.slice(questionMark + 1));
  const match = /^\/(token|ohlcv)\/([^/]+)$/.exec(pathname);
  const kind = match?.[1] === 'token' ? 'token' : match?.[1] === 'ohlcv' ? 'ohlcv' : pathname === '/quote' ? 'quote' : null;
  if (!kind) throw new HttpError(404, 'route_not_found');

  const address = match?.[2] ?? params.get('mint') ?? '';
  const allowed = kind === 'ohlcv' ? ['timeframe', 'token', 'before_timestamp', 'limit']
    : kind === 'quote' ? ['mint', 'amount'] : [];
  if (!isAddress(address) || [...params.keys()].some((key) => !allowed.includes(key) || params.getAll(key).length !== 1)) {
    throw new HttpError(400, 'invalid_request');
  }
  if (kind === 'quote' && (address === usdc || !isRawAmount(params.get('amount')))) {
    throw new HttpError(400, 'invalid_request');
  }
  if (kind === 'ohlcv') {
    const timeframe = params.get('timeframe') ?? '';
    const before = params.get('before_timestamp');
    const limit = params.get('limit') ?? '100';
    if (!['minute', 'hour', 'day'].includes(timeframe) || !isAddress(params.get('token') ?? '')
      || !/^[1-9]\d{0,3}$/.test(limit) || Number(limit) > 1000
      || (before !== null && (!/^[1-9]\d{0,9}$/.test(before) || Number(before) > Math.floor(Date.now() / 1000)))) {
      throw new HttpError(400, 'invalid_request');
    }
    params.set('limit', limit);
  }
  params.sort();
  return { kind, address, params };
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
}

function upstreamBudget(max: number, interval: number) {
  const calls: number[] = [];
  return () => {
    const now = Date.now();
    while (calls.length && calls[0] <= now - interval) calls.shift();
    if (calls.length >= max) throw new HttpError(429, 'rate_limited', Math.ceil((calls[0] + interval - now) / 1000));
    calls.push(now);
  };
}

export function createProxy(config: Config, fetchUpstream: typeof fetch = fetch) {
  const cgHost = config.plan === 'demo' ? 'https://api.coingecko.com' : 'https://pro-api.coingecko.com';
  const cgHeaders = { [config.plan === 'demo' ? 'x-cg-demo-api-key' : 'x-cg-pro-api-key']: config.coinGeckoKey };
  const jupHeaders = { 'x-api-key': config.jupiterKey };
  const limitCoinGecko = upstreamBudget(config.plan === 'demo' ? 25 : 60, minute);
  const limitJupiter = upstreamBudget(1, 1000);
  const cache = new Map<string, Cached>();
  const pending = new Map<string, Promise<Payload>>();
  const clients = new Map<string, number>();
  let clientWindow = 0;

  async function upstream(url: string, headers: Record<string, string>) {
    let response: Response;
    try {
      response = await fetchUpstream(url, { headers, redirect: 'error', signal: AbortSignal.timeout(8000) });
    } catch {
      throw new HttpError(502, 'upstream_unavailable');
    }
    if (response.status === 429) {
      const retry = Number(response.headers.get('retry-after'));
      throw new HttpError(429, 'rate_limited', Number.isSafeInteger(retry) && retry > 0 ? retry : 2);
    }
    if (![200, 400, 404].includes(response.status)) throw new HttpError(502, 'upstream_unavailable');
    try {
      return { status: response.status, body: record(await response.json()) };
    } catch {
      throw new HttpError(502, 'upstream_unavailable');
    }
  }

  function cg(path: string, params = new URLSearchParams()) {
    limitCoinGecko();
    return upstream(`${cgHost}/api/v3/onchain/networks/solana${path}?${params}`, cgHeaders);
  }

  async function token(address: string): Promise<TokenData> {
    const includeInactive = new URLSearchParams({ include_inactive_source: 'true' });
    const result = await cg(`/tokens/${address}`, includeInactive);
    if (result.status === 404 || (result.status === 200 && result.body.data == null)) {
      const pool = await cg(`/pools/${address}`);
      if (pool.status === 200 && record(record(pool.body.data).attributes).address === address) {
        throw new HttpError(422, 'pool_address');
      }
      if (pool.status !== 404 && pool.status !== 200) throw new HttpError(502, 'upstream_unavailable');
      throw new HttpError(404, 'token_not_found');
    }
    const metadata = record(record(result.body.data).attributes);
    const { name, symbol, decimals } = metadata;
    if (result.status !== 200 || metadata.address !== address || typeof name !== 'string' || !name.trim()
      || typeof symbol !== 'string' || !symbol.trim() || typeof decimals !== 'number'
      || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
      throw new HttpError(502, 'upstream_unavailable');
    }
    // shortcut: first page of top pools, add pagination if a token needs deeper historical coverage.
    const listed = await cg(`/tokens/${address}/pools`, includeInactive);
    if (listed.status !== 200 || !Array.isArray(listed.body.data)) throw new HttpError(502, 'upstream_unavailable');
    const pools = listed.body.data.map((item) => {
      const pool = record(record(item).attributes);
      const reserveUsd = typeof pool.reserve_in_usd === 'string' && pool.reserve_in_usd.trim()
        ? Number(pool.reserve_in_usd) : NaN;
      if (typeof pool.address !== 'string' || !isAddress(pool.address) || !Number.isFinite(reserveUsd) || reserveUsd < 0) {
        throw new HttpError(502, 'upstream_unavailable');
      }
      return { address: pool.address, reserveUsd };
    });
    pools.sort((a, b) => b.reserveUsd - a.reserveUsd);
    return { address, name, symbol, decimals, pools };
  }

  async function ohlcv(address: string, params: URLSearchParams): Promise<CandleData> {
    const upstreamParams = new URLSearchParams(params);
    const timeframe = upstreamParams.get('timeframe');
    upstreamParams.delete('timeframe');
    upstreamParams.set('currency', 'usd');
    const result = await cg(`/pools/${address}/ohlcv/${timeframe}`, upstreamParams);
    if (result.status === 404) throw new HttpError(404, 'historical_unavailable');
    const candles = record(record(result.body.data).attributes).ohlcv_list;
    if (result.status !== 200 || !Array.isArray(candles) || candles.some((item) => !Array.isArray(item)
      || item.length !== 6 || !Number.isSafeInteger(item[0]) || item[0] <= 0
      || item.some((value) => typeof value !== 'number' || !Number.isFinite(value) || value < 0))) {
      throw new HttpError(502, 'upstream_unavailable');
    }
    return { candles: candles as Candle[] };
  }

  async function quote(address: string, amount: string): Promise<SellQuote> {
    limitJupiter();
    const query = new URLSearchParams({ inputMint: address, outputMint: usdc, amount });
    const { status, body } = await upstream(`https://api.jup.ag/swap/v2/order?${query}`, jupHeaders);
    const message = body.error ?? body.errorMessage;
    const noRoute = /no[ _-]+(?:sell[ _-]+)?routes?(?:[ _-]+(?:found|available)|$)|could[ _-]+not[ _-]+find[ _-]+(?:any[ _-]+)?route|token[ _-]+not[ _-]+tradable/i;
    if ((typeof message === 'string' && noRoute.test(message))
      || (status === 200 && !message && Array.isArray(body.routePlan) && body.routePlan.length === 0)) {
      throw new HttpError(404, 'no_sell_route');
    }
    if (status !== 200 || message || body.inputMint !== address || body.outputMint !== usdc || body.inAmount !== amount
      || !Array.isArray(body.routePlan) || !isRawAmount(body.outAmount)) {
      throw new HttpError(502, 'quote_unavailable');
    }
    return { outAmount: body.outAmount, quotedAt: new Date().toISOString() };
  }

  function load({ kind, address, params }: Route): Promise<Payload> {
    if (kind === 'token') return token(address);
    if (kind === 'ohlcv') return ohlcv(address, params);
    return quote(address, params.get('amount') ?? '');
  }

  function respond(response: ServerResponse, status: number, body: unknown, retryAfter?: number) {
    if (retryAfter !== undefined) response.setHeader('Retry-After', retryAfter);
    if (status === 405) response.setHeader('Allow', 'GET');
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(body));
  }

  return createServer({ requestTimeout: 10_000, headersTimeout: 5000 }, async (request, response) => {
    try {
      const now = Date.now();
      if (now >= clientWindow) {
        clientWindow = now + minute;
        clients.clear();
      }
      const ip = request.socket.remoteAddress ?? '';
      const count = clients.get(ip) ?? 0;
      if (count >= 90 || (!count && clients.size >= 1024)) {
        throw new HttpError(429, 'rate_limited', Math.ceil((clientWindow - now) / 1000));
      }
      clients.set(ip, count + 1);

      const route = parseRoute(request);
      const key = `${route.kind}/${route.address}?${route.params}`;
      const cached = cache.get(key);
      if (cached && cached.expires > now) {
        respond(response, 200, cached.body);
        return;
      }
      cache.delete(key);
      let job = pending.get(key);
      if (!job) {
        job = load(route).then((body) => {
          const ttl = route.kind === 'token' ? minute : route.kind === 'ohlcv' ? 30_000 : 5000;
          if (cache.size >= 256) cache.delete(cache.keys().next().value!);
          cache.set(key, { body, expires: Date.now() + ttl });
          return body;
        }).finally(() => pending.delete(key));
        pending.set(key, job);
      }
      respond(response, 200, await job);
    } catch (error) {
      const failure = error instanceof HttpError ? error : new HttpError(502, 'upstream_unavailable');
      respond(response, failure.status, { error: failure.code }, failure.retryAfter);
    }
  });
}

export function readConfig(): Config {
  const { COINGECKO_PLAN: plan, COINGECKO_API_KEY, JUPITER_API_KEY } = process.env;
  const coinGeckoKey = COINGECKO_API_KEY?.trim();
  const jupiterKey = JUPITER_API_KEY?.trim();
  if ((plan !== 'demo' && plan !== 'analyst') || !coinGeckoKey || !jupiterKey) {
    throw new Error('Set COINGECKO_PLAN, COINGECKO_API_KEY and JUPITER_API_KEY in the proxy environment.');
  }
  return { plan, coinGeckoKey, jupiterKey };
}

if (import.meta.main) {
  try {
    const port = Number(process.env.PORT ?? 8787);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Set a valid proxy PORT.');
    const host = process.env.HOST ?? '127.0.0.1';
    createProxy(readConfig()).listen(port, host, () => console.log(`TipTrail proxy listening on ${host}:${port}`));
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Unable to start the proxy.');
    process.exitCode = 1;
  }
}
