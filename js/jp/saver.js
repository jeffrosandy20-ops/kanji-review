// Batched saving: waits for a quiet moment (debounce) but never longer than
// maxWait after the first unsaved change, so a crash loses little.
export function makeSaver(write, { debounce = 8000, maxWait = 30000, now = Date.now,
  setTimeout: st = globalThis.setTimeout.bind(globalThis), clearTimeout: ct = globalThis.clearTimeout.bind(globalThis) } = {}) {
  let timer = null, first = 0;
  const flush = () => { if (timer === null) return; ct(timer); timer = null; write(); };
  return {
    touch() {
      const t = now();
      if (timer === null) first = t; else ct(timer);
      timer = st(flush, Math.max(0, Math.min(debounce, first + maxWait - t)));
    },
    flush,
    pending: () => timer !== null,
  };
}
