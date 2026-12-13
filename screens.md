# TipTrail: Screens

## Flow
```
Welcome → Home ──(share or paste)──→ Confirm tip → Result → Sign → Home
                 ├──→ Tip detail (same layout as Result)
                 └──→ Sender scorecard
Settings (from Home)
```
If a share arrives before the wallet is connected, keep the text and open Confirm tip. Connect is asked for at signing.

## Design rules
- Dark theme, one accent colour, large numbers.
- Green and red always come with a + or − sign.
- Paper values are muted and tagged "paper". The sell quote is the largest figure.
- "Data powered by CoinGecko API" (linked) on every data screen; follow the attribution guide.

## 1. Welcome
```
TipTrail
He said it did 5x.
What would you have now?

[ Connect wallet ]
  Try without connecting
```
States: connecting, rejected, no wallet app found.

## 2. Home
```
TipTrail                     ⚙
[ Paste a token address    ]

Recent tips
BONK · from Ravi · 3d
Sell today $X (+/−%)     ✓ signed

[ Senders ]
```
Empty state: "Share a token tip from any chat to TipTrail, or paste an address."

## 3. Confirm tip
```
Token found
Name (SYMBOL)
Full address            [copy]

From      [ nickname        ]
Received  [ now ▾ date/time ]
Size      ( $50 )( $500 )( $5,000 )

[ Show result ]
```
States: loading, several addresses (pick one), no address, pool address, token not found.

## 4. Result
```
SYMBOL · tip from Ravi · 6 Dec, 9:14 PM

$500 on this tip
At tip time    $500      paper
Peak since     $2,410    paper

SELL TODAY
$870
Jupiter quote, 5:57 PM  [refresh]

24h after tip: +40%

Entry ignores fees and price impact.
Data powered by CoinGecko API

[ Sign record ]
```
Numbers above are layout placeholders.

States: loading skeleton, "Historical data unavailable", "No sell route found right now", quote error with retry, 24h "pending", hourly price marked "approximate".

## 5. Sign
The wallet's own sheet opens. Before it, show: "You're signing a record of this tip. No funds move."

Success: "Signed ✓". Rejected: "Saved unsigned. Sign later."

## 6. Tip detail
Result layout, plus saved time, pool used, signature (copy) and [ Delete ]. Quote refreshes on open.

## 7. Sender scorecard
```
Senders (on this phone only)

Ravi         8 tips
Median 24h   −12%
Sellable     5 of 8

Asha         2 tips
Needs 5 tips to rank
```
Tips without a completed 24h are left out of the median.

## 8. Settings
- Wallet address and disconnect
- Delete all data
- About the calculations
- CoinGecko attribution
