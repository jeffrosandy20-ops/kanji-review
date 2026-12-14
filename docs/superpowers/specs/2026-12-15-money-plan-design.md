# Money plan tool — design (2026-12-15, approved by the owner)

## Privacy
This repo is public. The owner's real amounts (fixed costs, allowance, split percentages, caps,
account names, balances) are NOT committed. Code defaults are neutral placeholders; the owner
imports a private settings file once (kept on their laptop), after which everything lives in
their Firestore account like the other tools.

## Why
The owner plans each month's money by hand: income → fixed costs → split of the remaining money
into pots with caps and overflow rules, all in whole thousands because cash comes from ATMs.
A third hub tool does this, using pay from the Schedule tool.

## Rules
- Plan month M uses: work pay paid on the 25th of M−1 = take-home of work month M−2 from Schedule
  (estimate; owner can enter the actual amount), plus a monthly allowance in IDR converted at
  today's market rate (estimate; owner enters the actual yen after converting).
- **Every income item and every fixed cost is rounded DOWN to ¥1,000.** Remaining = income − fixed,
  so it is always whole thousands.
- Remaining is split by percentage into food / fun / emergency / NISA / buffer: each pot rounded to
  the nearest ¥1,000, difference to NISA (to emergency when NISA is 0%), so pots add up exactly.
  A "tight" split is used when income (before fixed costs) is under a set line.
- Last month's leftover food and utilities money go to the buffer.
- Buffer cap: overflow split between emergency and NISA. Then emergency cap: overflow split between
  NISA and fun. In each split the first share is rounded down to ¥1,000, the second gets the rest
  (this reproduced the owner's hand-worked example exactly).
- Leftover fun money is saved (fun savings), with a reminder in Nov/Dec to spend it by year end;
  money spent from fun savings is entered too.
- Running balances start from values typed once; each month applies on top of the previous one.
  "Confirm" freezes that month's income numbers; editing an earlier month recalculates later ones.
- Synced like the other tools (one Firestore doc users/{uid}/money/main); free exchange-rate source
  without a key (open.er-api.com).
- Settings can be exported/imported as a JSON file (also the backup).

## Non-goals
Daily spending tracking, bank connections, automatic transfers.
