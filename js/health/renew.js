// Makes the next dinner plan when one is about to end, and follows shifts that changed after planning. Runs whenever the site is opened or used.
import { renewPlan, fitPlan } from './plan.js';
import { expandEvents } from '../events.js';

export function autoRenew(data, today) {
  let busy = false;
  const next = () => {
    const args = [data.health.get(), today(), (d) => expandEvents(data.events.list(), d, d), data.settings.get()];
    return renewPlan(...args) || fitPlan(...args);
  };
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
