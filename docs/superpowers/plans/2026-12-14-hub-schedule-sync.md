# Hub + Schedule & Pay + Firebase Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the kanji site into a private, Google-sign-in hub with two synced tools: Kanji and Schedule (calendar + shift pay + 28 h/week + yearly income tracker).

**Architecture:** Pure logic modules (`pay.js`, `events.js`, `cloud.js`) tested with `node --test`. A data layer (`data.js`) exposes the same API over two backends: Firestore (real) and localStorage (used when no Firebase config is set, and for browser tests). UI: `main.js` (auth gate + hub + router), existing `app.js` (kanji, routes moved under `#kanji`), new `schedule.js`.

**Tech Stack:** Vanilla JS ES modules, Firebase JS SDK v12 from `https://www.gstatic.com/firebasejs/`, Node built-in test runner, headless Edge (puppeteer-core in scratchpad) for UI checks, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-14-hub-schedule-sync-design.md`

## Global Constraints
- Free only: Firebase Spark plan; no paid services.
- No build step; repo stays public; no personal data (email, timetable) committed.
- Times `HH:MM`, dates `YYYY-MM-DD`, Asia/Tokyo; shifts never cross midnight.
- Pay defaults: business 11:30–20:30 ¥1,160; prep ¥1,122; break 45 min when on-site ≥ 420 min, taken from business minutes first; transport ¥460/shift; meal ¥300/shift when `ate`; payday 25th of next month.
- Limits: main ¥1,080,000 (国保 7割軽減), secondary ¥1,100,000 (resident tax); weekly cap 28 h; orange at forecast ≥ 90% of main, red above.
- Periods: 1 09:00–10:30, 2 10:40–12:10, 3 13:00–14:30, 4 14:40–16:10, 5 16:20–17:50.
- Money rounding: wages per shift = round(prepMin×prep/60 + businessMin×business/60) in yen.
- Commits: user's identity only, no Claude co-author line.

## Review Focus
1. Shift edges exactly at 11:30 / 20:30, and shifts entirely in prep time → split correct, break still applied (from prep when no business minutes).
2. On-site 419 vs 420 minutes → break only from 420.
3. Wage change mid-month (e.g. from 2026-11-16) → each shift uses the rate effective on its own date.
4. December work counts toward next year's tracker; tracker year Y = work months Dec (Y−1) … Nov (Y).
5. A Mon–Sun week spanning two months is counted whole for the 28 h check.

---

### Task 1: Shift pay, weekly hours, monthly summary

**Files:** Create `js/pay.js`, `tests/pay.test.js`

**Interfaces — Produces:**
- `DEFAULT_SETTINGS` (shape from spec `settings/main`, rates `[{from:'2000-01-01', business:1160, prep:1122}]`, limits `{main:1080000, secondary:1100000}`, `weeklyCapHours:28`).
- `rateFor(job, date) -> {business, prep}` — latest rate with `from <= date`.
- `shiftPay(shift, job) -> {onSiteMin, prepMin, businessMin, breakMin, paidMin, wage, transport, meal, net}` where shift = `{date,start,end,ate}`.
- `weekHours(shifts, job, date) -> number` (paid hours, Mon–Sun week containing date).
- `monthSummary(shifts, job, 'YYYY-MM') -> {shifts:n, paidMin, wage, transport, meal, net, payday:'YYYY-MM-25'}`.

- [ ] Tests: 10:00–17:00 ate → prep 90, business 330, break 45, paid 375, wage 7193, transport 460, meal 300, net 7353. 11:30–18:29 (419) → no break. 11:30–18:30 → break 45. 08:00–11:00 (all prep, 180) → no break; 07:00–11:30 (270 prep) no break; 05:00–12:00 → break taken 30 from business then 15 from prep. 20:30–22:00 → all prep. Rate history `[{from:'2026-04-01',…1160/1122},{from:'2026-11-16',business:1200,prep:1160}]` → shift on 11-15 uses old, 11-16 new. `weekHours` for a week Mon 2026-11-30 … Sun 2026-12-06 sums shifts on both months. `monthSummary('2026-12')` payday `'2027-01-25'`; ate=false → meal 0.
- [ ] Run → FAIL; implement; run → PASS; commit `feat: shift pay calculation`.

### Task 2: Yearly income tracker

**Files:** Modify `js/pay.js`, `tests/pay.test.js`

**Interfaces — Produces:** `yearTracker(shifts, settings, year, today:'YYYY-MM-DD') -> {year, earned, scheduled, forecast, left, status:'ok'|'near'|'over', months:[{month, wage, payday, done:boolean}], hoursPerWeekLeft}`.
- Counts wage only for work months Dec (year−1) … Nov (year). `earned` = wages of shifts dated ≤ today; `scheduled` = wages of later shifts in range; `forecast` = earned + scheduled + avgMonthlyWage × (months in range after today's month with no shifts), avg over months that have shifts and are done (0 if none). `left = main − forecast`. `hoursPerWeekLeft` = max(0, (main − earned − scheduled) / business rate today / remaining weeks in range) rounded to 1 decimal. Status per Global Constraints.
- [ ] Tests: Dec-2025 shift counts in 2026, Dec-2026 shift does not; forecast fills empty future months with average; status near at 90%, over above main; no shifts → forecast 0, status ok.
- [ ] FAIL → implement → PASS; commit `feat: yearly income tracker`.

### Task 3: Events and recurrence

**Files:** Create `js/events.js`, `tests/events.test.js`

**Interfaces — Produces:** `PERIODS` (spec values); `validateEvent(ev) -> string|null` (error text: missing title for non-work, end ≤ start, bad date/time, repeatUntil < date); `expandEvents(events, from, to) -> [{...ev, date, id, occurrenceOf?}]` sorted by date then start — weekly repeat on same weekday up to `repeatUntil`, excluding `skipDates`; `shiftsFrom(occurrences) -> shift[]` (type work only, for pay.js); `newId() -> string`.
- [ ] Tests: weekly class 2026-12-07 until 2027-01-18 with skip 2026-12-28 → 6 occurrences; range clipping; validation messages; work events map to shifts with `ate` default true.
- [ ] FAIL → implement → PASS; commit `feat: events and weekly repeats`.

### Task 4: Cloud mapping and merge (pure)

**Files:** Create `js/cloud.js`, `tests/cloud.test.js`

**Interfaces — Consumes:** kanji state shape from `store.js`. **Produces:**
- `chapterDocs(state) -> {[chapterId]: {name, createdAt, kanji, cards}}` (cards limited to that chapter's cardIds `chapterId|…`).
- `stateFromChapterDocs(docs) -> state` (passes through store's sanitize via `importJSON(JSON.stringify(...))`).
- `diffDocs(prevDocs, nextDocs) -> {upserts:{[id]:doc}, deletes:[id]}` (JSON equality).
- `mergeKanji(local, cloud) -> state` — union chapters by id; same chapter: union kanji (by char) and words (by written); cards keep larger `step`, tie → larger `due`.
- [ ] Tests: round trip state→docs→state equal; diff detects change/delete only; merge rules incl. tie-break; merging empty local is identity.
- [ ] FAIL → implement → PASS; commit `feat: cloud mapping and merge`.

### Task 5: Data layer, sign-in, hub, kanji on the data layer

**Files:** Create `js/firebase-config.js` (exports `FIREBASE_CONFIG = null` until setup), `js/data.js`, `js/main.js`, `firestore.rules`; Modify `index.html` (entry `js/main.js`, header brand → `#hub`), `js/app.js` (export `mountKanji(data)`; routes `#kanji`, `#kanji/add`, `#kanji/chapter/<id>`, `#kanji/study…`; `commit` goes through data layer); Delete `js/gate.js`, `js/lock.js`.

**Interfaces — Produces (`data.js`):** `createData(config) -> {mode:'cloud'|'local', signIn(), signOut(), onUser(cb), kanji:{get():state, set(state), onChange(cb)}, events:{list():ev[], put(ev), remove(id), onChange(cb)}, settings:{get(), set(s), onChange(cb)}}`. Cloud: Firestore with `persistentLocalCache` + multi-tab manager, `onSnapshot` listeners, Google popup sign-in (redirect fallback if popup blocked); on first sign-in per device run `mergeKanji(local localStorage state, cloud)`, write, then remove `kanjiReview.v1`. Local mode: localStorage keys `hub.events`, `hub.settings`, existing `kanjiReview.v1`.
- `main.js`: signed-out → sign-in screen; permission-denied → "This Google account isn't allowed"; signed-in → route `#hub` (two big tiles: 漢字 Kanji, 📅 Schedule) / `#kanji…` / `#schedule…`; sign-out link on hub.
- `firestore.rules`: `match /users/{uid}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == uid && uid in ['OWNER_UID']; }` (placeholder until first sign-in).
- [ ] `npm test` still green. Browser check (local mode, 360px): hub → Kanji add/study works as before, reload keeps data, back to hub. Commit `feat: hub, sign-in and data layer`.

### Task 6: Schedule UI

**Files:** Create `js/schedule.js`; Modify `css/style.css`.

Screens: `#schedule` (week view, Mon–Sun, prev/next/today, coloured blocks: class blue, work orange, other grey; this-week hours "22 / 28 h" bar; tap block → edit), `#schedule/month` (month grid with dots + month pay summary card: shifts, hours, wages, +transport, −meals, take-home, "paid on <payday>"), `#schedule/new?date=` and `#schedule/edit/<id>` (type, title, date, start/end, period 1–5 buttons for class, repeat weekly until, skip this date (for repeating), work: ate tick box (default on), live pay preview; warn if week would exceed 28 h; validateEvent errors inline), `#schedule/money` (year tracker bar with main + secondary markers, forecast, left, hours/week left, months table), `#schedule/settings` (rates list with from-date add, business hours, break rule, transport, meal, limits, weekly cap; Export/Import events JSON).
- [ ] Browser check (local mode, 360px): add 10:00–17:00 shift → preview ¥7,353; month card totals; 7 shifts of 5 h in one week → warning; class with period buttons and weekly repeat shows on later weeks; import a JSON file of events; tracker colours. No console errors. Commit `feat: schedule, pay and income tracker UI`.

### Task 7: Timetable file, deploy, setup guide

- [ ] Write `Documents\School\Fall 2026 timetable (import into Schedule).json` (outside repo; 8 weekly classes from the user's screenshot, 2026-12-14 … 2027-01-19, skip 2026-12-26…2027-01-04 weekdays) and add it to `Documents\WHERE THINGS ARE.txt`.
- [ ] Push to GitHub; verify Pages serves the hub in local mode (no config yet) without errors.
- [ ] Give the user Firebase console steps; after they send the web config, set `firebase-config.js`, push, have them sign in, read their uid, fill `firestore.rules`, have them paste rules; verify sync phone ↔ laptop.
