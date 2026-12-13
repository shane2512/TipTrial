# TipTrail: Product Requirements

**Track:** Long Tail, Seeker Mobile Apps with CoinGecko Data
**Pitch:** "He said it did 5x. What would you have now?"

## 1. Problem
Token tips arrive in chat apps. People remember the peak, not what the position is worth today or whether it can still be sold.

## 2. User
A Solana holder on an Android phone who gets tips on Telegram, WhatsApp or X.

## 3. Core loop
Share a tip → confirm the token → pick a size → see the result → sign the record → check back later.

## 4. Scope

### Must have
| ID | Requirement | Done when |
|---|---|---|
| R1 | Connect a wallet through Mobile Wallet Adapter (MWA) | Works with Fake Wallet on a fresh install |
| R2 | Accept shared text and pasted text | A valid Solana address is extracted, or the paste field is shown |
| R3 | Confirm the token | Name, symbol and full address are shown before saving |
| R4 | Set sender nickname, tip time and size ($50, $500, $5,000) | Tip time defaults to now and can be backdated |
| R5 | Show value at tip time, peak since and sell value today | Each figure is labelled and timestamped |
| R6 | Sign the tip record with the wallet | The signature is verified and stored |
| R7 | Keep a tip history on the device | Survives an app restart |
| R8 | Attribute CoinGecko | Visible wherever its data is shown |
| R9 | Keep API keys on a proxy | No key in the APK or the repo |

### Should have
- Sender scorecard: median 24h return, share still sellable, tip count. No ranking below 5 tips.
- Local notification 24 hours after a new tip.

### Out of scope
Buying or selling, public leaderboards, accounts, cloud sync, ticker-only matching, screenshot or QR reading, historical exit estimates, holder data, iOS.

## 5. Calculation rules
- `tokens = size_usd / tip_price`
- **At tip time:** equals the chosen size, a hypothetical entry at `tip_price`.
- **Tip price:** open of the 1-minute candle containing the tip time, else the hourly candle (marked "approximate").
- **Peak since (paper):** `tokens × highest candle close after the tip`. Closes are used so one wick doesn't set the peak.
- **Sell today:** USDC output of a Jupiter quote for selling `tokens`. Convert to raw units using the mint's decimals.
- **24h return:** `price_at(tip + 24h) / tip_price - 1`. Shows "pending" if 24 hours haven't passed.
- Entry ignores fees and price impact. The result card says so.

## 6. Failure states
| Case | Message or behaviour |
|---|---|
| No address found | "Paste the token address." |
| Several addresses | User picks one |
| Address is a pool, not a token | "This looks like a pool address. Paste the token address." |
| No candles at tip time | "Historical data unavailable for this token." |
| No Jupiter route | "No sell route found right now." Never show $0 |
| Quote or network error | "Couldn't get a quote." Offer retry; don't count as unsellable |
| Wallet rejects signing | Save as "unsigned" and allow signing later |

## 7. Architecture
- **App:** Expo / React Native, from the official Solana Mobile template (`npx solana-mobile@latest create`).
- **Proxy:** small Node or Cloudflare Worker service, with rate limiting and short caching.
- **Storage:** on-device (MMKV or AsyncStorage).
- **Wallet:** MWA `signMessage`. No funds needed.
- **Market data is mainnet**, since quotes and candles for real tokens live there.

### Proxy routes and upstream calls
| Proxy route | Upstream |
|---|---|
| `GET /token/:mint` | CoinGecko `/onchain/networks/solana/tokens/{mint}` (name, decimals, top pools) |
| `GET /ohlcv/:pool` | CoinGecko `/onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` with `token`, `before_timestamp`, `limit` |
| `GET /quote` | Jupiter `api.jup.ag/swap/v2/order` with no `taker` (quote only) |

A Demo key uses `api.coingecko.com` and the `x-cg-demo-api-key` header. An Analyst key uses `pro-api.coingecko.com` and `x-cg-pro-api-key`.

**Pool choice:** the highest-liquidity pool that has candles at the tip time.

## 8. Signed record
```
TipTrail v1
mint: <address>
tip_time: <ISO 8601>
saved_at: <ISO 8601>
tip_price_usd: <number>
size_usd: <number>
sender_hash: <sha256 of nickname + local salt>
```
The signature shows that this wallet signed these values. `saved_at` comes from the phone's clock, so it is **not** independent proof of time. Don't claim it is.

## 9. Success criteria
- A judge installs the APK, connects, shares a tip, sees a result and signs it in under 2 minutes.
- Five test tokens, including one dead one, give correct results or clear errors.
- Demo video is 3 minutes or less and uses real tokens and timestamps.

## 10. Risks
| Risk | Response |
|---|---|
| No Analyst key (form closed 12 Dec) | Use a Demo key and test limits in Phase 0 |
| Share intent fails in Expo | Paste field is the fallback; use a development build, not Expo Go |
| Thin or missing candles | Show the unavailable state |
| Quote differs from a real trade | Label as a quote with its time |
