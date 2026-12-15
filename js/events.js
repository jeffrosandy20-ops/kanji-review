// Calendar events: classes, work shifts and other. Pure helpers.
// Event: {id, type:'class'|'work'|'other', title, date, start, end, repeatUntil?, skipDates?, ate?, job?, note?}
import { parseDate, addDays } from './pay.js';

export const PERIODS = [
  { n: 1, start: '09:00', end: '10:30' }, { n: 2, start: '10:40', end: '12:10' },
  { n: 3, start: '13:00', end: '14:30' }, { n: 4, start: '14:40', end: '16:10' },
  { n: 5, start: '16:20', end: '17:50' },
];

export const TYPES = ['class', 'work', 'other'];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const validDate = (d) => typeof d === 'string' && DATE_RE.test(d) && !isNaN(parseDate(d)) && parseDate(d).toISOString().startsWith(d);

export function validateEvent(ev) {
  if (!TYPES.includes(ev.type)) return 'Pick a type.';
  if (ev.type !== 'work' && !String(ev.title ?? '').trim()) return 'Add a title.';
  if (!validDate(ev.date)) return 'Pick a valid date.';
  if (!TIME_RE.test(ev.start ?? '') || !TIME_RE.test(ev.end ?? '')) return 'Enter times like 17:00.';
  if (ev.end <= ev.start) return 'End time must be after the start time.';
  if (ev.repeatUntil) {
    if (!validDate(ev.repeatUntil)) return 'Pick a valid repeat end date.';
    if (ev.repeatUntil < ev.date) return 'Repeat end must be on or after the first date.';
  }
  return null;
}

// Every occurrence between from and to (inclusive), sorted by date then start.
export function expandEvents(events, from, to) {
  const out = [];
  for (const ev of events) {
    if (!ev.repeatUntil) {
      if (ev.date >= from && ev.date <= to) out.push({ ...ev });
      continue;
    }
    const skip = new Set(Array.isArray(ev.skipDates) ? ev.skipDates : []);
    const end = ev.repeatUntil < to ? ev.repeatUntil : to;
    for (let d = ev.date; d <= end; d = addDays(d, 7)) {
      if (d >= from && !skip.has(d)) out.push({ ...ev, date: d, occurrenceOf: ev.id });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}

export const shiftsFrom = (occurrences) => occurrences
  .filter(o => o.type === 'work')
  .map(o => ({ date: o.date, start: o.start, end: o.end, ate: o.ate !== false, ...(o.job ? { job: o.job } : {}) }));

const ID_RE = /^[\w-]{1,64}$/;

// Rebuild an event from untrusted data (an import file or a synced document):
// known fields only, a safe id, and a valid event — or null.
export function cleanEvent(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const str = (x) => (typeof x === 'string' ? x : '');
  const ev = {
    id: typeof raw.id === 'string' && ID_RE.test(raw.id) && !/^__.*__$/.test(raw.id) ? raw.id : newId(),
    type: raw.type, title: str(raw.title).trim(), date: raw.date, start: raw.start, end: raw.end,
  };
  if (raw.repeatUntil) ev.repeatUntil = raw.repeatUntil;
  if (ev.repeatUntil && Array.isArray(raw.skipDates)) {
    const skips = raw.skipDates.filter(d => validDate(d));
    if (skips.length) ev.skipDates = skips;
  }
  if (ev.type === 'work') {
    ev.ate = raw.ate !== false;
    if (typeof raw.job === 'string' && ID_RE.test(raw.job) && raw.job !== 'main') ev.job = raw.job;
  }
  if (str(raw.note).trim()) ev.note = str(raw.note).trim();
  return validateEvent(ev) ? null : ev;
}

// Read a typed time: '17:00', '1700', '930', '17', '17.30', '5pm', '5:30 PM', full-width '１７：００'.
// Returns 'HH:MM' or null.
export function parseTime(input) {
  if (typeof input !== 'string') return null;
  const s = input.replace(/[\uFF10-\uFF19]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/\uFF1A/g, ':').trim().toLowerCase();
  let m = /^(\d{1,2})(?:\s*[:.h ]\s*(\d{2}))?\s*(am|pm)?$/.exec(s);
  let h, min;
  if (m) { h = Number(m[1]); min = m[2] ? Number(m[2]) : 0; }
  else if ((m = /^(\d{3,4})\s*(am|pm)?$/.exec(s))) { h = Number(m[1].slice(0, -2)); min = Number(m[1].slice(-2)); m = [m[0], , , m[2]]; }
  else return null;
  const ap = m[3];
  if (ap) { if (h < 1 || h > 12) return null; h = (h % 12) + (ap === 'pm' ? 12 : 0); }
  if (h > 23 || min > 59) return null;
  return String(h).padStart(2, '0') + ':' + String(min).padStart(2, '0');
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
