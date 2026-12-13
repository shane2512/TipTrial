import process from 'node:process';

const base58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const usdc = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const maxRaw = (1n << 64n) - 1n;
const sizeUsd = 50n;

export function isAddress(value: string): boolean {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) return false;
  let decoded = 0n;
  for (const char of value) decoded = decoded * 58n + BigInt(base58.indexOf(char));
  const leadingZeros = value.match(/^1*/)?.[0].length ?? 0;
  const bytes = decoded === 0n ? 0 : Math.ceil(decoded.toString(16).length / 2);
  return leadingZeros + bytes === 32;
}

export function candleOpen(candles: number[][], timestamp: number, seconds: number) {
  const start = Math.floor(timestamp / seconds) * seconds;
  const open = candles.find((candle) => candle[0] === start)?.[1];
  return typeof open === 'number' && Number.isFinite(open) && open > 0 ? open : undefined;
}

export function rawPosition(open: number, decimals: number): bigint {
  const [coefficient, exponent] = open.toExponential().split('e');
  const digits = coefficient.replace('.', '');
  const shift = decimals + digits.length - 1 - Number(exponent);
  const divisor = BigInt(digits);
  const amount = shift >= 0
    ? sizeUsd * 10n ** BigInt(shift) / divisor
    : sizeUsd / (divisor * 10n ** BigInt(-shift));
  if (amount < 1n || amount > maxRaw) throw new Error('Position is outside the mint raw-unit range.');
  return amount;
}

type TokenResponse = { data?: { attributes?: { address?: string; name?: string; symbol?: string; decimals?: number } } };
type PoolResponse = { data?: { attributes: { address: string; reserve_in_usd: string } }[] };
type CandleResponse = { data?: { attributes?: { ohlcv_list?: number[][] } } };
type QuoteResponse = {
  inputMint?: string;
  outputMint?: string;
  inAmount?: string;
  outAmount?: string;
  routePlan?: unknown[];
  error?: string;
  errorMessage?: string;
};

async function get(url: string, headers: Record<string, string>, service: string): Promise<Response> {
  try {
    return await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(10_000) });
  } catch {
    throw new Error(`${service} network request failed or timed out.`);
  }
}

function httpError(service: string, status: number): Error {
  const detail = status === 429 ? ' (rate limited)'
    : status === 401 || status === 403 ? ' (check API key and plan access)' : '';
  return new Error(`${service} HTTP ${status}${detail}.`);
}

async function json<T>(response: Response, service: string): Promise<T> {
  try {
    return await response.json() as T;
  } catch {
    throw new Error(`${service} returned unreadable JSON.`);
  }
}

function failure(error: unknown): string {
  return `FAIL · ${error instanceof Error ? error.message : 'Unexpected error.'}`;
}

async function main() {
  const [, , defaultTime, ...inputs] = process.argv;
  if (!defaultTime || inputs.length !== 5) {
    throw new Error('Usage: node --env-file-if-exists=.env scripts/phase0.ts <past ISO UTC time> <five mints, optionally each mint@past-ISO-UTC-time>');
  }
  const cases = inputs.map((input) => {
    const [mint, time = defaultTime, extra] = input.split('@');
    const timestamp = Math.floor(Date.parse(time) / 1000);
    if (extra !== undefined || !isAddress(mint) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(time)
      || !Number.isFinite(timestamp) || new Date(timestamp * 1000).toISOString() !== time.replace('Z', '.000Z')
      || timestamp <= 0 || timestamp >= Math.floor(Date.now() / 1000)) {
      throw new Error('Each case needs a valid Solana mint and a past UTC time in YYYY-MM-DDTHH:mm:ssZ format.');
    }
    return { mint, timestamp, time };
  });
  if (new Set(cases.map(({ mint }) => mint)).size !== cases.length) {
    throw new Error('Supply five distinct mint addresses.');
  }

  const { COINGECKO_PLAN: plan, COINGECKO_API_KEY: cgKey, JUPITER_API_KEY: jupKey } = process.env;
  if ((plan !== 'demo' && plan !== 'analyst') || !cgKey?.trim() || !jupKey?.trim()) {
    throw new Error('Set COINGECKO_PLAN to demo or analyst and fill both API keys in your local .env.');
  }
  const cgHost = plan === 'demo' ? 'api.coingecko.com' : 'pro-api.coingecko.com';
  const cgHeader = plan === 'demo' ? 'x-cg-demo-api-key' : 'x-cg-pro-api-key';

  async function cg<T>(path: string, params: Record<string, string> = {}) {
    const url = `https://${cgHost}/api/v3/onchain/networks/solana${path}?${new URLSearchParams(params)}`;
    const response = await get(url, { [cgHeader]: cgKey! }, 'CoinGecko');
    if (!response.ok) throw httpError('CoinGecko', response.status);
    return json<T>(response, 'CoinGecko');
  }

  async function findCandle(mint: string, timestamp: number) {
    // shortcut: checks the first page of top pools, paginate if the intended tokens need deeper coverage.
    const pools = await cg<PoolResponse>(`/tokens/${mint}/pools`, { include_inactive_source: 'true' });
    if (!Array.isArray(pools?.data)) throw new Error('CoinGecko returned invalid pool data.');
    const ranked = pools.data.map((pool) => pool?.attributes);
    if (ranked.some((pool) => !pool || typeof pool.address !== 'string' || !isAddress(pool.address)
      || typeof pool.reserve_in_usd !== 'string' || !pool.reserve_in_usd.trim()
      || !Number.isFinite(Number(pool.reserve_in_usd)) || Number(pool.reserve_in_usd) < 0)) {
      throw new Error('CoinGecko returned a pool with an invalid address or liquidity.');
    }
    ranked.sort((a, b) => Number(b.reserve_in_usd) - Number(a.reserve_in_usd));
    for (const pool of ranked) {
      for (const [interval, seconds] of [['minute', 60], ['hour', 3600]] as const) {
        const result = await cg<CandleResponse>(`/pools/${pool.address}/ohlcv/${interval}`, {
          currency: 'usd', token: mint, before_timestamp: String(timestamp), limit: '1',
        });
        const candles = result?.data?.attributes?.ohlcv_list;
        if (!Array.isArray(candles) || candles.some((candle) => !Array.isArray(candle))) {
          throw new Error('CoinGecko returned invalid candle data.');
        }
        const open = candleOpen(candles, timestamp, seconds);
        if (open !== undefined) return { open, interval, pool: pool.address };
      }
    }
    const detail = ranked.length ? `No matching candle in ${ranked.length} candidate pool(s).` : 'No candidate pools returned.';
    throw new Error(`Historical data unavailable for this token. ${detail}`);
  }

  let complete = 0;
  const rows = [];
  for (const { mint, timestamp, time } of cases) {
    const row = { Mint: mint, 'Tip time (UTC)': time, 'CoinGecko token': '', 'CoinGecko candle': '', 'Jupiter sell quote': '' };
    let decimals: number | undefined;
    let open: number | undefined;

    try {
      const token = (await cg<TokenResponse>(`/tokens/${mint}`, { include_inactive_source: 'true' }))?.data?.attributes;
      if (!token || token.address !== mint || typeof token.name !== 'string' || !token.name.trim()
        || typeof token.symbol !== 'string' || !token.symbol.trim() || typeof token.decimals !== 'number'
        || !Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 255) {
        throw new Error('Token missing or CoinGecko returned invalid metadata.');
      }
      decimals = token.decimals;
      row['CoinGecko token'] = `PASS · ${decimals} decimals`;
    } catch (error) {
      row['CoinGecko token'] = failure(error);
    }

    try {
      const candle = await findCandle(mint, timestamp);
      open = candle.open;
      const interval = candle.interval === 'hour' ? 'hour, approximate' : 'minute';
      row['CoinGecko candle'] = `PASS · $${open} open (${interval}, ${candle.pool})`;
    } catch (error) {
      row['CoinGecko candle'] = failure(error);
    }

    const basis = open === undefined ? '1-token diagnostic' : `$${sizeUsd} at tip`;
    try {
      if (decimals === undefined) throw new Error('Unavailable without mint decimals.');
      if (mint === usdc) throw new Error('Input mint is already USDC.');
      const raw = open === undefined ? 10n ** BigInt(decimals) : rawPosition(open, decimals);
      if (raw > maxRaw) throw new Error('One token is outside the mint raw-unit range.');
      const amount = raw.toString();
      const query = new URLSearchParams({ inputMint: mint, outputMint: usdc, amount });
      const response = await get(`https://api.jup.ag/swap/v2/order?${query}`, { 'x-api-key': jupKey }, 'Jupiter');
      if (!response.ok && response.status !== 400) throw httpError('Jupiter', response.status);
      const quote = await json<QuoteResponse>(response, 'Jupiter');
      const message = quote?.error ?? quote?.errorMessage;
      const noRoute = /no[ _-]+(?:sell[ _-]+)?routes?(?:[ _-]+(?:found|available)|$)|could[ _-]+not[ _-]+find[ _-]+(?:any[ _-]+)?route|token[ _-]+not[ _-]+tradable/i;
      if ((typeof message === 'string' && noRoute.test(message))
        || (response.ok && !quote?.error && !quote?.errorMessage && Array.isArray(quote?.routePlan) && quote.routePlan.length === 0)) {
        throw new Error('No sell route found right now.');
      }
      if (response.status === 400 && message === 'Failed to get quotes') {
        throw new Error('Jupiter HTTP 400 (Failed to get quotes).');
      }
      if (!response.ok) throw httpError('Jupiter', response.status);
      if (quote?.error || quote?.errorMessage || quote?.inputMint !== mint || quote?.outputMint !== usdc
        || quote?.inAmount !== amount || !Array.isArray(quote.routePlan) || typeof quote.outAmount !== 'string'
        || !/^[1-9]\d{0,19}$/.test(quote.outAmount)) {
        throw new Error('Jupiter returned no usable sell quote.');
      }
      const amountUsdc = quote.outAmount.padStart(7, '0');
      row['Jupiter sell quote'] = `PASS · ${amountUsdc.slice(0, -6)}.${amountUsdc.slice(-6)} USDC (${basis})`;
      if (open !== undefined) complete++;
    } catch (error) {
      row['Jupiter sell quote'] = `${failure(error)} (${basis})`;
    }
    rows.push(row);
  }

  console.table(rows);
  console.log(`Data powered by CoinGecko API (${plan}). Jupiter quotes are indicative.\nPhase 0 data check: ${complete >= 3 ? 'PASS' : 'FAIL'} · ${complete}/5 tokens passed all three checks; 3 required.`);
  process.exitCode = complete >= 3 ? 0 : 1;
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(failure(error));
    process.exitCode = 1;
  });
}
