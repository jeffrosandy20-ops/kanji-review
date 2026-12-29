// Starts the next week of dinners when the last one has ended. Runs whenever the site is opened or used.
import { renewPlan } from './plan.js';
import { expandEvents } from '../events.js';

export function autoRenew(data, today) {
  let busy = false;
  const next = () => renewPlan(data.health.get(), today(), (d) => expandEvents(data.events.list(), d, d), data.settings.get());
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
