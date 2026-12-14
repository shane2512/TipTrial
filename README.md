# TipTrail

TipTrail is a native Android app for tracking Solana token tips. Paste or share a token address, choose when the tip arrived and a hypothetical position size, and compare its paper peak with a current Jupiter sell quote. Save the record locally and sign it with a Solana Mobile wallet.

[Download the Android APK](https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk) · [Source code](https://github.com/shane2512/TipTrial)

| Welcome | Home | Confirm | Result |
| --- | --- | --- | --- |
| ![Welcome](screenshots/welcome.png) | ![Home](screenshots/home.png) | ![Confirm](screenshots/confirm.png) | ![Result showing a historical BONK quote](screenshots/result.png) |

The result screenshot was captured on 14 December 2026. Quotes change over time.

## Try the app

1. Download and install the APK on Android. Install a compatible Mobile Wallet Adapter wallet to sign, or try the app without connecting.
2. Paste a Solana token address or share text from an app that supports Android sharing. Confirm the token, tip time, optional sender nickname and position size.
3. Review the paper values and current quote. Slide to sign the record in your wallet. No transaction is created and no funds move.

Some chat apps do not expose Android sharing for individual messages. Copy the token address and paste it into TipTrail in that case.

## How CoinGecko API is used

The proxy fetches Solana token metadata, pools and OHLCV candles from CoinGecko's onchain API. TipTrail uses the open of the candle covering the tip time for its hypothetical entry. It calculates the paper peak from the highest completed candle close after the tip, and the 24-hour return from the candle covering that time. Hourly fallback prices are marked approximate. Paper values ignore fees and price impact. CoinGecko attribution appears on screens showing its data.

Jupiter supplies an indicative USDC sell quote. It is not a guaranteed sale and can change. The app requests quotes without a taker and cannot swap or transfer funds.

## How Solana Mobile is used

The Expo and React Native app uses Solana Mobile's Mobile Wallet Adapter to connect a compatible wallet and request a message signature. TipTrail verifies the returned signature and saves the record on the device. A signature confirms the wallet signed the record. The saved time comes from the phone and is not independent proof of when it was saved. Nicknames and tip history remain on the device.

## Local development

Requirements include Node.js 24, Android SDK, JDK 17, and an Android device or emulator with a compatible wallet. Expo Go cannot run the native wallet integration.

1. Copy the root [.env.example](.env.example) to `.env` and set the CoinGecko plan and API key plus the Jupiter API key. Keep these values in the proxy environment only.
2. Run `node --env-file=.env proxy/server.ts` from the project root. See the [proxy README](proxy/README.md) for routes and deployment.
3. Set `EXPO_PUBLIC_TIPTRAIL_PROXY_URL` in `tiptrail/.env.local` to your proxy origin. For an Android emulator using the local proxy, run `adb reverse tcp:8787 tcp:8787` and use `http://127.0.0.1:8787`.
4. In `tiptrail/`, run `npm ci`, then `npm run android` for a native development build.

Run app checks with `npx tsc --noEmit`, `npm run lint:check`, `npm run format:check` and `node --test src/features/tips/*.test.mjs` in `tiptrail/`. Run proxy checks from the project root with `node --test proxy/server.test.ts scripts/phase0.test.ts`.

The optional Next.js landing page is in `landing/`. Run `npm ci` and `npm run dev` there to preview it.
