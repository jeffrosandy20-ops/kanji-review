# Private hub: Kanji + Schedule & Pay, synced via Firebase — design (2026-12-14)

## Why
The user (international student in Kyoto, part-time restaurant job) wants one private site, used on phone and laptops, where they pick a tool:
- **Kanji** — the existing So Matome N2 review tool.
- **Schedule** — a Google-Calendar-like place for classes, work shifts and other events, which also works out pay.

Problems today: data is saved per device (kanji added on the phone doesn't show on the laptop), and the user must stay under yearly income limits so their National Health Insurance stays at the cheapest level (~¥1,900/month, 国保 7割軽減). The user enters shift hours anyway, so the schedule should do the pay maths.

## Goals
1. **Google sign-in** replaces the password lock. Only the user's account can read/write data.
2. **Start screen** after sign-in: Kanji / Schedule. Room for more tools later (user said more details will come).
3. **Sync** of all data (kanji chapters + progress, events, pay settings) across phone and laptops, working offline and catching up later.
4. **Schedule**: week view (default) and month view; add/edit/delete events of type class / work / other; classes can repeat weekly until an end date, with single dates skippable.
5. **Shift pay** (per work shift), defaults from the user:
   - Business hours (営業中) 11:30–20:30 at ¥1,160/h; outside them (仕込み) ¥1,122/h. Split by the minute.
   - On site ≥ 7 h 00 m → 45 min unpaid break, taken out of business-hours minutes (any remainder from prep minutes).
   - Transport +¥460 per shift. Staff meal (まかない) −¥300 per shift, a per-shift tick box, ticked by default.
   - Rates kept with an effective-from date so older months keep older rates (minimum wage rose 16 Nov 2026; real current rate to be confirmed from a payslip later).
   - Example check: 10:00–17:00 → 90 m prep, 330 m business, −45 m break → ¥1,683 + ¥5,510 + 460 − 300 = **¥7,353** (6 h 15 m paid).
6. **Monthly totals**: per work month — paid hours, wages, transport, meals, take-home (wages + transport − meals), and "paid on 25 <next month>".
7. **28-hour week check**: paid hours Monday–Sunday; show "this week 22 / 28 h"; warn when adding/editing a shift would exceed 28.
8. **Yearly income tracker** (separate from monthly totals): wages only (no transport, no meals), counted by **payday year** (Dec work → next year). Shows total so far, year-end forecast, amount left, and hours/week still affordable. Lines (editable settings):
   - Main line **¥1,080,000** — 国保 7割軽減 (total income ≤ ¥430,000 after the ¥650,000 employment-income deduction). Might be ¥1,170,000 for 2026 wages if the deduction rises to ¥740,000; unconfirmed, so default stays conservative.
   - Secondary marker **¥1,100,000** — resident tax line (Kyoto, ~¥1,190,000 expected for 2026 wages).
   - Colours: green; orange when forecast ≥ 90% of main line; red when forecast exceeds it.
9. **Existing kanji data** on each device is merged into the account on first sign-in on that device.

## Non-goals
Tax filing or exact tax/insurance premium calculation; income tax line (¥1,780,000 — far above the 国保 line, shown only as info); notifications/reminders; Google Calendar import; multiple users; payslip deduction modelling (until the user shares a payslip).

## Anti-goals
- Anything that can cost money (no Blaze plan, no paid APIs).
- Data readable by anyone but the user.
- A pay total that silently disagrees with the payslip — every number must be traceable per shift.

## Constraints
- Static site on GitHub Pages (public repo `jeffrosandy20-ops/kanji-review`, URL unchanged). Vanilla JS ES modules, no build step; Firebase JS SDK loaded from gstatic CDN.
- Firebase Spark (free) plan only.
- Mobile-first, 360px wide, tap targets ≥ 44px; existing style.
- Time zone Asia/Tokyo; dates stored as `YYYY-MM-DD`, times as `HH:MM`. Shifts never cross midnight (user never works past 22:00).
- The public repo must not contain the user's email; access rules use the Firebase user ID.

## Approaches considered
1. **Firebase (Auth with Google + Firestore)** — chosen. Real privacy, offline cache with sync, free tier never pauses, user already uses Gmail everywhere. Cost: one-time ~10 min console setup by the user.
2. Supabase — similar, but free projects pause after 7 days idle; a missed week breaks the tool.
3. GitHub as storage — no new service, but needs a token pasted on the phone, no merging, no offline.

## Decisions (user)
Firebase + Google sign-in; Schedule and Pay inside one Schedule tool; break from 7 h on site, mid-business-hours; meal per shift when eaten; pay month = work month, paid 25th of next month; yearly tracker on wages only; 28 h/week warning; Kyoto (Ukyo).

## Data model (Firestore) — builder's call within this shape
- `users/{uid}/kanjiChapters/{chapterId}` — one doc per chapter: `{name, createdAt, kanji:[…], cards:{cardId: srsState}}` (keeps docs well under 1 MiB).
- `users/{uid}/events/{eventId}` — `{type:'class'|'work'|'other', title, date, start, end, repeatUntil?, skipDates?:[], jobId?, ate?:bool, note?}`.
- `users/{uid}/settings/main` — `{job:{name, businessStart:'11:30', businessEnd:'20:30', rates:[{from:'2026-04-01', business:1160, prep:1122}], breakAfterMin:420, breakMin:45, transport:460, meal:300, payday:25}, limits:{main:1080000, secondary:1100000}, weeklyCapHours:28}`.
- Security rules: read/write only when `request.auth.uid == uid` **and** uid is the user's (allowlisted after first sign-in).

## Merge rule for existing kanji data
On first sign-in per device: upload local chapters not in the account; for a chapter already there, union kanji/words and for each card keep the state with the larger `step` (ties → later `due`). Then local data is cleared from that device's own storage (Firestore's offline cache takes over).

## Left to the builder
Exact screens and styling within the existing look; forecast formula (suggested: wages paid/worked so far + scheduled future shifts + average monthly wage of past months for months with nothing scheduled); event colours; how repeating classes are edited (whole series, or skip one date).

## Setup the user must do (guided)
Create Firebase project (Spark), enable Google sign-in, add `jeffrosandy20-ops.github.io` as authorized domain, create Firestore, then `firebase login` once so rules can be deployed.

## Addendum (user, 2026-12-14): timetable
- Periods: 1 = 09:00–10:30, 2 = 10:40–12:10, 3 = 13:00–14:30, 4 = 14:40–16:10, 5 = 16:20–17:50. Class form offers "period 1–5" as a shortcut that fills start/end.
- Current (Fall 2026) classes repeat weekly until about mid/late January 2027; Spring 2027 starts April (user will enter it later).
- The timetable contains personal details (university, rooms, teachers), so it is NOT committed to the public repo. It is prepared as a local JSON file and loaded through an "Import events" button in Schedule settings (also usable as a backup/restore).
- Firebase setup is done through the console by the user (no CLI): copy the web config to the builder, paste the security rules provided.
- 2026-12-14 (user): break applies from 6 h 45 m on site (405 min): 6:45 → 6:00 paid, 7:00 → 6:15 paid. Default changed from 420.
