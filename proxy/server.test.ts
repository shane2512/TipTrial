import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createProxy } from './server.ts';

const mint = 'So11111111111111111111111111111111111111112';
const pool = '11111111111111111111111111111111';
const usdc = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

test('validates, coalesces, caches and rate-limits read-only upstream calls', async (t) => {
  const calls: URL[] = [];
  const server = createProxy({ plan: 'demo', coinGeckoKey: 'fixture-cg', jupiterKey: 'fixture-jup' },
    async (input, init) => {
      const url = new URL(String(input));
      calls.push(url);
      const headers = new Headers(init?.headers);
      assert.equal(init?.redirect, 'error');
      if (url.hostname === 'api.jup.ag') {
        assert.equal(headers.get('x-api-key'), 'fixture-jup');
        assert.deepEqual([...url.searchParams.keys()], ['inputMint', 'outputMint', 'amount']);
        const inAmount = url.searchParams.get('amount');
        if (inAmount === '3') return Response.json({ error: 'No routes found' }, { status: 400 });
        return inAmount === '1'
          ? Response.json({ error: 'Failed to get quotes' }, { status: 400 })
          : Response.json({ inputMint: mint, outputMint: usdc, inAmount, outAmount: '123', routePlan: [{}], transaction: 'ignore' });
      }
      assert.equal(url.hostname, 'api.coingecko.com');
      assert.equal(headers.get('x-cg-demo-api-key'), 'fixture-cg');
      if (url.pathname.endsWith('/ohlcv/minute')) {
        assert.equal(url.searchParams.get('currency'), 'usd');
        return Response.json({ data: { attributes: { ohlcv_list: [] } } });
      }
      if (url.pathname.endsWith('/pools')) {
        return Response.json({ data: [{ attributes: { address: pool, reserve_in_usd: '42' } }] });
      }
      return Response.json({ data: { attributes: { address: mint, name: 'Wrapped SOL', symbol: 'SOL', decimals: 9 } } });
    });

  server.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const get = (path: string) => fetch(`http://127.0.0.1:${address.port}${path}`);

  for (const path of [
    '/token/not-a-mint', `/token/${mint}?nickname=fixture`, `/quote?mint=${mint}&amount=1&amount=2`,
    `/quote?mint=${mint}&amount=1?taker=anything`, `/quote?mint=${mint}&amount=18446744073709551616`,
    `/quote?mint=${mint}&amount=1&taker=${mint}`, `/ohlcv/${pool}?token=${mint}&timeframe=second`,
  ]) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal(calls.length, 0);

  const tokens = await Promise.all([get(`/token/${mint}`), get(`/token/${mint}`)]);
  const expected = { address: mint, name: 'Wrapped SOL', symbol: 'SOL', decimals: 9, pools: [{ address: pool, reserveUsd: 42 }] };
  for (const response of tokens) assert.deepEqual(await response.json(), expected);
  assert.deepEqual(await (await get(`/token/${mint}`)).json(), expected);
  assert.equal(calls.length, 2);

  const candles = await get(`/ohlcv/${pool}?timeframe=minute&token=${mint}`);
  assert.deepEqual(await candles.json(), { candles: [] });
  assert.deepEqual(await (await get(`/ohlcv/${pool}?limit=100&token=${mint}&timeframe=minute`)).json(), { candles: [] });
  assert.equal(calls.length, 3);

  const rejected = await get(`/quote?mint=${mint}&amount=1`);
  assert.equal(rejected.status, 502);
  assert.deepEqual(await rejected.json(), { error: 'quote_unavailable' });
  const throttled = await get(`/quote?mint=${mint}&amount=2`);
  assert.equal(throttled.status, 429);
  assert.equal(throttled.headers.get('retry-after'), '1');
  await new Promise((resolve) => setTimeout(resolve, 1050));
  const quote = await (await get(`/quote?mint=${mint}&amount=2`)).json();
  assert.deepEqual(Object.keys(quote), ['outAmount', 'quotedAt']);
  assert.equal(quote.outAmount, '123');
  assert.deepEqual(await (await get(`/quote?amount=2&mint=${mint}`)).json(), quote);
  assert.equal(calls.length, 5);
  await new Promise((resolve) => setTimeout(resolve, 1050));
  const noRoute = await get(`/quote?mint=${mint}&amount=3`);
  assert.equal(noRoute.status, 404);
  assert.deepEqual(await noRoute.json(), { error: 'no_sell_route' });
});
