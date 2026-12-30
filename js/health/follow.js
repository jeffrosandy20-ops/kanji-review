// Follows shifts that changed after planning. It never makes a plan: only the buttons do that. Runs whenever the site is opened or used.
import { fitPlan } from './plan.js';
import { expandEvents } from '../events.js';

export function followShifts(data, today) {
  let busy = false;
  const next = () => fitPlan(data.health.get(), today(), (d) => expandEvents(data.events.list(), d, d), data.settings.get());
  return async function check() {
    if (busy || !next()) return;
    busy = true;
    try {
      // This device may hold an old copy: get the newest data first, then look again.
      if (!await data.health.fresh()) return;
      const main = next();
      if (main) data.health.set({ ...structuredClone(data.health.get()), main });
    } finally { busy = false; }
  };
}
