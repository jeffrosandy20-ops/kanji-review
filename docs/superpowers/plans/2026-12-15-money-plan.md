# Money Plan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Third hub tool that turns monthly income into whole-thousand pots per the user's rules.
**Architecture:** Pure `js/money.js` (rounding, split, overflow, month chain) tested with node; `data.money` one-doc store (cloud + local) in `data.js`; UI `js/moneyplan.js` routed at `#money…` by `main.js`.
**Tech Stack:** as the rest of the site; rate from `https://open.er-api.com/v6/latest/IDR` (CORS *, no key).
**Spec:** `docs/superpowers/specs/2026-12-15-money-plan-design.md`

## Global Constraints
Free only; whole thousands; income items and fixed costs rounded DOWN; no personal amounts in the repo (neutral defaults + private import file).

## Review Focus
1. Remaining ≤ 0 (income below fixed costs) → all pots 0, clear warning, no negative balances.
2. Balances not multiples of 1,000 (typed starting balances) → overflow still exact, pots still whole thousands.
3. Rate service offline → estimate missing, user can still type actual yen; no crash.
4. Editing an earlier month → later months' balances recompute.
5. Tight-month boundary: income exactly at the line is normal; ¥1 under rounds down → tight.

### Task 1: `js/money.js` + `tests/money.test.js`
Produces: `DEFAULT_MONEY`, `floorK(n)`, `splitK(total, pct)`, `planMonth(input) -> {incomeK, tight, fixedK, remaining, alloc, overflow, final, after, warning}`, `planChain(money, months, estimates) -> {[month]: plan}`, `planMonthFor(today) -> 'YYYY-MM'`, `workMonthFor(planMonth) -> 'YYYY-MM'`.
- [ ] Tests incl. a made-up example with both funds full (overflow 5k/3k then 25k/9k), tight split, income < fixed, non-thousand balances, chain recompute. FAIL → implement → PASS → commit.

### Task 2: data layer + UI + hub tile
`data.money {get,set,onChange}` (cloud doc `users/{uid}/money/main`, local `hub.money`, migrated on first sign-in like settings); `js/moneyplan.js` screens `#money[/<YYYY-MM>]`, `#money/setup`, `#money/settings`; hub tile 💴 Money plan.
- [ ] Browser check 360px local mode: setup balances, plan shows pots, actual numbers override estimates, confirm, next month carries balances, rate offline path. Commit, push, verify live.
