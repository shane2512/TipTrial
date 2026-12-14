# TipTrail market data proxy

Run from the project root with Node.js 24 or newer.

```sh
node --env-file=.env proxy/server.ts
node --test proxy/server.test.ts scripts/phase0.test.ts
```

The `.env` at the project root holds `COINGECKO_PLAN` (`demo` or `analyst`), `COINGECKO_API_KEY` and `JUPITER_API_KEY`. The local server binds to `127.0.0.1:8787` by default. For an Android emulator, forward `adb reverse tcp:8787 tcp:8787` and use `EXPO_PUBLIC_TIPTRAIL_PROXY_URL=http://127.0.0.1:8787` in `tiptrail/.env.local`. The app environment holds only the proxy URL.

| Method and route | Query | Response |
| --- | --- | --- |
| `GET /token/:mint` | None | Token name, symbol, decimals and CoinGecko’s first page of top pools sorted by USD reserves |
| `GET /ohlcv/:pool` | `timeframe` (`minute`, `hour` or `day`), `token` mint, optional `before_timestamp` in Unix seconds, optional `limit` (default 100, max 1000) | USD OHLCV rows |
| `GET /quote` | `mint` and positive integer `amount` in mint raw units | Raw USDC `outAmount` and `quotedAt` timestamp |

Jupiter receives a quote-only request. The proxy returns an explicit `no_sell_route` only when Jupiter identifies a missing route. Other provider failures remain errors. Successful responses are cached for 60 seconds for tokens, 30 seconds for candles and five seconds for quotes. Cache and request limits are per server process or Vercel function instance.

## Vercel deployment

Connect the full Git repository, set the Vercel root directory to `proxy` and enable access to source files outside that directory. Set the three server environment variables above in Vercel. The build in [vercel.json](vercel.json) installs the sibling landing project's locked dependencies and copies its Next.js static export into `public`. Vercel serves the website at `/` alongside the API routes above. Use the HTTPS origin as the app's `EXPO_PUBLIC_TIPTRAIL_PROXY_URL`.
