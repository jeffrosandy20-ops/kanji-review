// Study planning: pace to the test date, streak, free time around shifts,
// and the weekly study blocks for the Schedule tool. Pure; dates are 'YYYY-MM-DD'.
import { parseDate, addDays, mondayOf } from '../pay.js';

const DAY_WEIGHT = [0.5, 1, 1, 1, 1, 0, 0.5]; // Sun..Sat: Mon–Thu study days, weekends half, Fri off
const dow = (d) => parseDate(d).getUTCDay();
export const isWeekday = (d) => DAY_WEIGHT[dow(d)] === 1;
export const STUDY_START = '09:00', STUDY_END = '10:30';
export const REVIEW_CAP = 250;
export const FINISH_BEFORE_DAYS = 42;
export const MAX_NEW_VOCAB = 80, MAX_NEW_GRAMMAR = 6; // a catch-up day can be bigger, never absurd

// Study days from `from` (inclusive) to `to` (exclusive).
export function studyDaysBetween(from, to) {
  let n = 0;
  for (let d = from; d < to; d = addDays(d, 1)) n += DAY_WEIGHT[dow(d)];
  return n;
}

// New items for today, spread so new material ends 6 weeks before the test,
// slowed down when reviews pile up past REVIEW_CAP.
// After the test date: nothing new (passed: true) until a new date is set.
export function dailyPlan({ remainingVocab, remainingGrammar, dueNow, today, target }) {
  const endNew = addDays(target, -FINISH_BEFORE_DAYS);
  const passed = today >= target;
  const days = Math.max(1, endNew > today ? studyDaysBetween(today, endNew) : studyDaysBetween(today, target));
  const factor = passed ? 0 : dueNow > REVIEW_CAP ? Math.max(0, 1 - (dueNow - REVIEW_CAP) / REVIEW_CAP) : 1;
  const per = (n, cap) => Math.min(cap, Math.floor(Math.ceil(Math.max(0, n) / days) * factor));
  return { vocabNew: per(remainingVocab, MAX_NEW_VOCAB), grammarNew: per(remainingGrammar, MAX_NEW_GRAMMAR), endNew, days, passed };
}

const isStudyBlock = (o) => String(o.occurrenceOf || o.id || '').startsWith('jp-study-');
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const busy = (occ, date) => occ.filter(o => o.date === date && !isStudyBlock(o));

// The first event that overlaps the study slot that day, or null.
export function clash(occurrences, date, start = STUDY_START, end = STUDY_END) {
  return busy(occurrences, date).find(o => o.start < end && o.end > start) || null;
}

// Free stretches of at least `min` minutes between from and to.
export function freeGaps(occurrences, date, from = '08:00', to = '22:00', min = 90) {
  const evs = busy(occurrences, date).map(o => [toMin(o.start), toMin(o.end)]).sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let cur = toMin(from);
  const end = toMin(to);
  for (const [s, e] of evs) {
    if (s > cur) gaps.push([cur, Math.min(s, end)]);
    cur = Math.max(cur, e);
  }
  if (cur < end) gaps.push([cur, end]);
  return gaps.filter(([s, e]) => e - s >= min).map(([s, e]) => ({ start: toTime(s), end: toTime(e) }));
}

export const studied = (day) => !!day && ((day.ms || 0) >= 30 * 60e3 || !!day.cleared);

// Study days in a row. Only a missed Mon–Thu without a clash breaks it;
// other days add when studied. Today counts once studied, never breaks it.
export function streak(log, today, blockedDates = new Set()) {
  let n = 0;
  for (let d = today, i = 0; i < 400; d = addDays(d, -1), i++) {
    if (studied(log[d])) { n++; continue; }
    if (d === today || !isWeekday(d) || blockedDates.has(d)) continue;
    break;
  }
  return n;
}

export function weekView(log, today) {
  const mon = mondayOf(today);
  const dots = [0, 1, 2, 3].map(i => studied(log[addDays(mon, i)]));
  const stars = [5, 6].filter(i => studied(log[addDays(mon, i)])).length;
  return { dots, stars };
}

const DAYS = [['mon', 1], ['tue', 2], ['wed', 3], ['thu', 4]];

// Four weekly repeating "Japanese study" events for the Schedule tool.
export function studyEvents(fromDate, untilDate) {
  return DAYS.map(([name, wd]) => {
    let date = fromDate;
    while (dow(date) !== wd) date = addDays(date, 1);
    return { id: `jp-study-${name}`, type: 'other', title: 'Japanese study', date, start: STUDY_START, end: STUDY_END, repeatUntil: untilDate };
  });
}

// Order of new kanji & words: each kanji (N5 first), then that level's words
// written with it, then the level's other words; items already in `cards` skipped.
export function newQueue(kanjiList, words, cards) {
  const out = [], seen = new Set(Object.keys(cards || {}));
  const add = (item) => { if (!seen.has(item.id)) { seen.add(item.id); out.push(item); } };
  for (const level of [5, 4, 3, 2]) {
    const lw = words.filter(x => x.level === level).map(x => ({ ...x, id: `w:${x.w}|${x.r}` }));
    for (const k of kanjiList.filter(x => x.level === level)) {
      add({ ...k, id: `k:${k.k}` });
      for (const x of lw) if (x.w.includes(k.k)) add(x);
    }
    lw.forEach(add);
  }
  return out;
}
