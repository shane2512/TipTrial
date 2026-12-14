# TipTrail: Build Phases

**Deadline:** appears to be 15 Dec 23:59 UTC (16 Dec 5:29 AM IST). Confirm on the listing.
**Target submit:** 15 Dec, 8:00 PM IST.

Don't start a phase until the previous exit check passes. Commit after each one.

## Phase 0: Prove the data (13 Dec, 6:30–8:00 PM)
- [x] Confirm the deadline and that you are registered
- [x] Get a CoinGecko key (Analyst if you have it, else Demo) and a Jupiter key
- [x] Test 5 real tokens, including 1 dead one: token info, candles at a past time, sell quote
- [x] Note which fail and why

**Exit:** at least 3 tokens return all three. If not, stop and rethink.

The live probe passed on 13 Dec 2026 with CoinGecko Analyst. BONK, WIF, JUP and POPCAT returned all three for the tip time `2026-12-12T12:00:00Z`. WIF, JUP and POPCAT used approximate hourly opens. Bankpocalypse (`8GrRyC5QV3m1FaZjxsWQW8yb3Ftore8fSCubo8xReLJF`) returned metadata and a minute candle for `2026-12-13T12:15:30Z` from before the [reported liquidity withdrawal](https://rugpullradar.online/rug/solana/8GrRyC5QV3m1FaZjxsWQW8yb3Ftore8fSCubo8xReLJF). Jupiter returned HTTP 400 with “Failed to get quotes” for that position. Registration is confirmed. Submissions close 15 Dec at 23:59 UTC.

## Phase 1: Skeleton (13 Dec, 8:00–10:00 PM)
- [x] `npx solana-mobile@latest create` with an Expo template
- [x] Development build runs on a device or emulator
- [x] Install Fake Wallet; connect and sign a test message
- [x] Public GitHub repo, `.gitignore`, `.env.example`

**Exit:** connect and sign both work.

The Expo scaffold in `tiptrail/` passed strict TypeScript checking, Android bundle export and Android prebuild. The x86-64 development APK launched on a Pixel 6 emulator running Android 34. The manual Fake Wallet test connected and showed “Message signed” after approval. The Windows build used a workspace-local JDK 17 and Ninja 1.13.2 to handle generated paths over 260 characters. Source is published in the [public GitHub repository](https://github.com/shane2512/TipTrial).

## Phase 2: Proxy (13 Dec, 10:00 PM – midnight)
- [x] Routes `/token`, `/ohlcv`, `/quote`
- [x] Input validation, caching, rate limit
- [x] Deploy and check from Android

**Exit:** the app gets live data and contains no keys.

The native Android app received live token metadata, a historical candle and a sell quote through the local proxy and the [hosted Vercel proxy](https://tiptrail-data-proxy.vercel.app) on the Android 34 emulator. The Android bundle was checked for both API keys. The app's local environment contains the public proxy URL.

## Phase 3: Capture a tip (14 Dec, morning)
- [x] Paste field and address extraction (base58, 32 bytes)
- [x] Confirm screen with nickname, time and size
- [x] Android share target (`expo-share-intent` or equivalent)

**Exit:** sharing from a chat app opens the confirm screen. If sharing isn't working by noon, move on with paste and return in Phase 6.

On the Android 34 emulator, sharing a simulated SMS from Android Messages opened TipTrail and displayed live BONK metadata. The native build also passed paste, multiple-address selection, missing-address and pool-address checks, and a $5,000 draft confirmation. The draft stays on the confirmation screen until the results phase is implemented.

## Phase 4: Results (14 Dec, afternoon)
- [x] Tip price, peak and 24h return functions, with unit tests
- [x] Token decimals and Jupiter sell quote
- [x] Result screen with timestamps, labels and attribution
- [x] Market-data failure states from the PRD

**Exit:** hand-check 2 tokens against GeckoTerminal and Jupiter.

Checked BONK and WIF on the Android 34 emulator against GeckoTerminal candles and direct Jupiter quotes. Both used a $50 entry at `2026-12-12T12:00:00Z`. BONK used a minute open, reached a $50.56 paper peak, and showed −0.01% at 24 hours. WIF used an approximate hourly open, reached a $51.58 paper peak, and showed +1.62% at 24 hours. Live quotes were about 49.86 and 50.18 USDC, respectively, and WIF's timestamp updated on refresh. The emulator showed pending for a new tip and both the missing-history and quote-retry states for Bankpocalypse. The explicit no-route response passed a proxy fixture test.

## Phase 5: Sign and save (14 Dec, evening)
- [x] Build the record, sign through MWA, verify the signature
- [x] Local storage and History screen
- [x] Unsigned state and retry

**Exit:** records survive a restart.

On the Android 34 development build, a live WIF tip stayed unsigned after a Fake Wallet decline and survived an app force-stop. Signing again from History verified the signature on the same saved record. The signed record survived a cold emulator restart, and its signature could be copied before deleting the test record. Opening the detail requested a fresh Jupiter quote. TypeScript, lint, formatting, six tests, Android prebuild and Android bundle export passed. The release APK and additional chat-app checks are deferred.

## Phase 6: Scorecard and follow-up (15 Dec, until noon)
- [x] Sender scorecard with the 5-tip minimum
- [x] 24h local notification: "Your 24h result is ready"
- [x] Fix share intent if still open

**Exit:** if it's noon and either is unfinished, hide it.

The Android 34 development build showed the empty scorecard, withheld scores at one tip, and showed a −0.68% median at five live WIF tips. It reported three sellable routes out of three checked and two unavailable quote checks. Pending 24h returns were excluded. The SMS share check passed in Phase 3, and additional chat apps remain deferred. Strict TypeScript, lint, formatting, all ten tests, Android prebuild, bundle export, and the x86-64 debug APK build passed.

Android granted notification permission on the first eligible save and queued a local alarm for 24 hours after the tip time. With TipTrail in the background, a reminder due at 23:14 was visible in the Android notification tray by 23:16:02. The test used a backdated WIF tip and automatic emulator time. Android uses best-effort timing for this reminder.

## Phase 7: Harden and build (15 Dec, noon–4:00 PM)
- [x] Signed release APK
- [x] Fresh install: full flow with Fake Wallet, twice
- [x] Test offline, wrong input and rejected signature
- [x] Search the repo and APK for keys
- [x] Publish the APK as a GitHub release

**Exit:** someone else can install and use it without your help. Feature freeze.

Built and verified the signed Android release APK for ARM64 and x86-64. Two clean installs on the Android 34 x86-64 emulator completed live WIF tip results and Fake Wallet signing; the second install also confirmed that declining leaves the record unsigned and that signing later works. Wrong input displayed validation, offline lookup displayed its failure state, and retry recovered to live token data. The configured CoinGecko and Jupiter keys were absent from tracked source, Git history, and all APK entries. Published [TipTrail v0.1.0](https://github.com/shane2512/TipTrial/releases/tag/v0.1.0); GitHub's asset digest matched the local APK SHA-256 `15c82bc37a4bf2e5a817d26f7379848f68f0d0a64f42c4f73ee42b1c1e25ea78`, and an anonymous download returned HTTP 200 with the expected size. The installed release flow was tested in the emulator; a physical ARM64 phone and additional chat apps were not tested.

## Phase 8: Submit (15 Dec, 4:00–8:00 PM)
- [ ] README: setup, "How CoinGecko API is used", "How Solana Mobile is used", 2–4 screenshots
- [ ] Demo video, 3 minutes or less, viewable by link
- [ ] Keep the proxy running through judging (winners due 22 Dec)
- [ ] Submit on Superteam Earn and open every link while logged out

On 14 Dec, the README and four emulator screenshots were published. The redesigned APK was published as [v0.2.0](https://github.com/shane2512/TipTrial/releases/tag/v0.2.0). The user confirmed Solflare signing on their phone. The hosted proxy returned BONK metadata during the Phase 8 check. The video and Superteam submission remain pending. Continued proxy availability through judging has not yet been verified.

### Video outline
| Time | Show |
|---|---|
| 0:00–0:20 | The problem and the pitch |
| 0:20–0:40 | Wallet connect |
| 0:40–1:40 | Share a real tip and read the result |
| 1:40–2:10 | Sign the record |
| 2:10–2:40 | A dead token and the scorecard |
| 2:40–3:00 | CoinGecko and Solana usage |

## Cut order if late
1. Notification
2. Scorecard
3. $5,000 size option
4. Visual polish

Never cut: wallet connect and sign, result screen, attribution, key proxy.
