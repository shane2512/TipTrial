# TipTrail

TipTrail is a native Android app for checking what a Solana token tip would be worth on paper and what a live sell quote returns. It is being built for the CoinGecko × Superteam Seeker Mobile Apps track.

The development build connects to Fake Wallet and signs a test message using Solana Mobile’s Mobile Wallet Adapter. Share or paste a token tip to look up the mint and confirm the sender, time, and hypothetical entry size. The market-data proxy serves token metadata, historical candles and quote-only USDC output. Results and signed tip history are planned in [phases.md](phases.md).

## Local development

1. Set the three proxy settings in a root `.env` using [.env.example](.env.example). Start the proxy with `node --env-file=.env proxy/server.ts`.
2. For the Android emulator, run `adb reverse tcp:8787 tcp:8787`. Set `EXPO_PUBLIC_TIPTRAIL_PROXY_URL=http://127.0.0.1:8787` in `tiptrail/.env.local`.
3. With the Android SDK, JDK 17, Node.js 24 or newer and a connected device or emulator, run `npm ci` and `npm run android` from `tiptrail/`.

The [proxy README](proxy/README.md) describes the API and hosting configuration. CoinGecko supplies Solana token and candle data. Jupiter supplies indicative sell quotes. API keys belong in the proxy’s environment.
