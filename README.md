<h1 align="center">TipTrail</h1>

<p align="center">
  <strong>What would that Solana tip from the group chat be worth today?</strong><br>
  Compare the paper peak with a current USDC sell quote, then sign the record on Android.
</p>

<p align="center">
  <a href="https://tiptrail-data-proxy.vercel.app/">Website</a> ·
  <a href="https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk"><strong>Download APK</strong></a> ·
  <a href="https://github.com/shane2512/TipTrial/releases/tag/v0.2.0">Release notes</a> ·
  <a href="proxy/README.md">API guide</a>
</p>

[![TipTrail for Android. Scan the QR code or tap this poster to download the v0.2.0 APK.](screenshots/poster.png)](https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk)

## Why TipTrail?

A friend says a token went 5×. When did they send the tip? Was the peak before or after that message? Could you get a quote for the whole position today?

TipTrail starts with the original message. Give it a Solana token address, a time and a hypothetical dollar amount. It uses **CoinGecko** to reconstruct the position and **Jupiter** to quote that quantity in USDC. You can check a tip without connecting a wallet.

[Try it](#try-it) · [User flow](#user-flow) · [Calculations](#how-the-numbers-work) · [Tech stack](#tech-stack) · [Privacy](#privacy-and-signatures) · [Development](#local-development) · [Tests](#testing) · [Roadmap](#roadmap)

## Try it

1. [Install TipTrail v0.2.0](https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk) on Android. Choose **Try without connecting** or connect a compatible wallet such as Solflare.
2. Paste a message and tap **Find token**. To try BONK, copy the address below.
3. Confirm the token, choose a time such as yesterday afternoon, and select **$500**. Add a sender nickname if you want to track their tips.
4. Tap **Show result**. Compare the peak with **Sell today** and check the quote timestamp.
5. To keep a signed record, tap **Sign record**, slide to confirm, then approve the message in your wallet.

```text
DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
```

**Using a chat app?** Choose TipTrail in Android’s share sheet when the app supports sharing text. If you only see Forward or Copy, use Copy and paste the message into TipTrail. The app extracts addresses without opening links.

## User flow

![A tip moves from message to token confirmation, paper position and quote. The wallet can sign the saved record now or later.](screenshots/user-flow.png)

**History** keeps the quote captured at save time. Reopen a tip to check a fresh quote. If you cancel in the wallet or signature verification fails, the record stays unsigned and you can try again from History.

**Senders** groups tips by nickname. After five tips for a sender, the scorecard shows the median of available 24-hour returns and how many positions have a sell route. Unavailable quote checks are counted separately.

[Welcome](screenshots/welcome.png) · [Home](screenshots/home.png) · [Confirm tip](screenshots/confirm.png) · [Historical BONK result](screenshots/result.png)

## How the numbers work

| On screen | How TipTrail gets the value |
| --- | --- |
| At tip time | CoinGecko’s onchain API identifies the token and its pools. TipTrail uses the open of the minute candle covering the tip. If only an hourly open is available, it marks the price approximate. |
| Paper peak | Multiply the token quantity by the highest **completed candle close** since the tip. The display identifies the candle interval. A brief high inside a candle can be higher. |
| Sell today | Divide the paper amount by the entry price, round down to the token’s smallest unit, then request a Jupiter quote for the full quantity in USDC. |
| 24h after tip | Divide the price at the 24-hour mark by the entry price and subtract one. The result stays pending until 24 hours have passed. |

Paper values ignore fees and price impact. A quote can change before a sale. TipTrail distinguishes missing history, no completed candles, a missing sell route and a failed quote request. None of those outcomes means the token is worth zero.

## Tech stack

![TipTrail uses CoinGecko, Jupiter, Solana Mobile Wallet Adapter, Expo, React Native and TypeScript. Next.js and the Node.js proxy share a Vercel deployment.](screenshots/tech-stack.png)

| Component | Responsibility |
| --- | --- |
| [Android app](tiptrail/src/) | Expo, React Native and strict TypeScript handle text intake, calculations, the wallet prompt and local MMKV history. |
| [Market data proxy](proxy/) | Node.js validates requests, keeps provider keys on the server and caches short-lived responses. |
| [Landing page](landing/) | Next.js exports the public website to the same Vercel deployment as the proxy. |
| [Calculation tests](tiptrail/src/features/tips/) | Node’s test runner checks address extraction, prices, raw token amounts, sender medians and signatures. |

### API

The production origin is [tiptrail-data-proxy.vercel.app](https://tiptrail-data-proxy.vercel.app/). The website uses the root path. The app uses three read-only routes.

| GET route | Input | Output |
| --- | --- | --- |
| `/token/:mint` | Solana mint address | Token metadata, decimals and pools |
| `/ohlcv/:pool` | Token, timeframe and optional time bound and limit | USD candles |
| `/quote` | Mint and raw token amount | Quoted USDC output and timestamp |

See the [proxy guide](proxy/README.md) for query parameters, cache durations and deployment instructions.

## Privacy and signatures

- **On the phone** — Nicknames, saved tips and signatures stay in local storage. The proxy receives market lookup parameters, including addresses, candle time bounds and raw amounts.
- **In the wallet** — Solana Mobile’s Mobile Wallet Adapter requests a message signature. The [record](tiptrail/src/features/tips/tip-record.ts) includes the mint, tip and save times, entry price, paper amount and a salted sender hash. TipTrail checks the signature against the original message before showing **Signed**.
- **What signing proves** — The wallet signed those bytes. The phone supplies the save time. The signature cannot independently establish when the chat arrived, verify a price or guarantee a sale.
- **No trading** — Jupiter requests omit the taker. TipTrail never asks the wallet to sign a transaction or move funds.

## Local development

Use Node.js 24. For the native app, install JDK 17, the Android SDK and Android platform tools. Use an Android phone or emulator. The wallet integration needs a native build and a compatible wallet. Expo Go cannot run it.

### Run the app against the hosted proxy

Create `tiptrail/.env.local` with this public setting.

```dotenv
EXPO_PUBLIC_TIPTRAIL_PROXY_URL=https://tiptrail-data-proxy.vercel.app
```

Connect an Android device or start an emulator. Run these commands from the repository root.

```sh
cd tiptrail
npm ci
npm run android
```

### Run your own proxy

Copy [.env.example](.env.example) to `.env` in the repository root. Set `COINGECKO_PLAN` to `demo` or `analyst`, then provide `COINGECKO_API_KEY` and `JUPITER_API_KEY` there. Keep both keys out of the Android and landing-page environments.

```sh
adb reverse tcp:8787 tcp:8787
node --env-file=.env proxy/server.ts
```

Set `EXPO_PUBLIC_TIPTRAIL_PROXY_URL=http://127.0.0.1:8787` in `tiptrail/.env.local` and restart the development build. The local Node server serves the API. To preview the website, run `npm ci` and `npm run dev` in `landing/`.

## Testing

Run these checks from the repository root after installing app dependencies.

```sh
node --test proxy/server.test.ts scripts/phase0.test.ts
cd tiptrail
node --test src/features/tips/*.test.mjs
npx tsc --noEmit
npm run lint:check
npm run format:check
```

For a device check, open the release APK, sign a tip and reopen it from History. Repeat with a different tip and cancel in the wallet. Confirm the second record remains unsigned.

## Roadmap

Two ideas for future releases are importing a tip from a Telegram link and letting someone verify a shared signed record in a browser.

## Acknowledgements

TipTrail is an entry in the [Long Tail Seeker Mobile Apps track](https://superteam.fun/earn/listing/long-tail-seeker-mobile-apps-with-coingecko-data), organized by CoinGecko API and Superteam. The three graphics use the [event’s official organizer logos](https://superteam.fun/earn/hackathon/long-tail). Market data comes from [CoinGecko](https://www.coingecko.com/en/api), quotes from [Jupiter](https://jup.ag/) and wallet connectivity from [Solana Mobile](https://solanamobile.com/).
