// What is waiting for you (start screen) and where the back button goes. Pure.
import { shiftsFrom, expandEvents } from './events.js';
import { monthSummary, addDays } from './pay.js';
import { planMonthFor, prevMonth, nextMonth } from './money.js';
import { isWeekday, studied } from './jp/plan.js';
import { healthSteps } from './health/plan.js';

const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (m) => LONG[Number(m.slice(5, 7)) - 1];
export const dayName = (d) => `${Number(d.slice(8))} ${monthName(d).slice(0, 3)}`;

// The newest payslip that should have arrived. null when it is entered or there was no work.
export function slipDue(events, settings, today) {
  for (let m = prevMonth(today.slice(0, 7)), i = 0; i < 2; m = prevMonth(m), i++) {
    const shifts = shiftsFrom(expandEvents(events, `${m}-01`, addDays(`${nextMonth(m)}-01`, -1)));
    const sum = monthSummary(shifts, settings, m, 'main');
    if (sum.payday > today) continue;
    return sum.shifts && !settings.slips?.[m] ? { month: m, payday: sum.payday } : null;
  }
  return null;
}

export function nextSteps({ today, events, settings, money, jp, health, now = 720 }) {
  const out = [];
  const slip = slipDue(events, settings, today);
  if (slip) out.push({ id: 'slip', icon: '🧾', title: 'Enter your payslip', text: `Paid ${dayName(slip.payday)}, for work in ${monthName(slip.month)}`, href: `#schedule/slip/${slip.month}` });

  const month = planMonthFor(today), day = Number(today.slice(8));
  if (!money.start) out.push({ id: 'setup', icon: '💴', title: 'Set up your money plan', text: 'Type how much you have saved now', href: '#money/setup' });
  else if ((day >= 25 || day < 15) && month >= money.start.month && !money.months[month]?.confirmed) {
    out.push({ id: 'money', icon: '💴', title: `Divide ${monthName(month)}'s money`, text: 'See how much goes where', href: `#money/${month}` });
  }

  if (!events.some(e => String(e.id).startsWith('jp-study-'))) out.push({ id: 'studytime', icon: '📅', title: 'Put study time in your schedule', text: 'Mon–Thu 9:00–10:30, one tap', href: '#jp/today' });
  if (isWeekday(today) && !studied(jp.log[today])) out.push({ id: 'study', icon: '📖', title: 'Study Japanese', text: 'Today\'s session', href: '#jp/today' });
  if (health) out.push(...healthSteps(health, today, now, (d) => expandEvents(events, d, d), settings));
  return out;
}

// One step up from any screen: [link, label].
export function backLink([tool, screen, arg, from]) {
  if (tool === 'jp' && screen === 'study') return ['#jp/today', 'Today'];
  if (tool === 'jp' && screen === 'grammar' && arg) return ['#jp/grammar', 'Grammar'];
  if (tool === 'jp' && screen) return ['#jp', 'Japanese'];
  if (tool === 'health' && screen === 'cook' && arg && from === 'use') return ['#health/use', 'What I have'];
  if (tool === 'health' && ((screen === 'cook' && arg) || screen === 'new' || screen === 'use')) return ['#health/cook', 'Cook'];
  if (tool === 'health' && screen) return ['#health', 'Health'];
  if (tool === 'kanji') return screen && screen !== 'home' ? ['#kanji', 'My chapters'] : ['#jp/vocab', 'Kanji & Vocab'];
  return ['#hub', 'Menu'];
}
