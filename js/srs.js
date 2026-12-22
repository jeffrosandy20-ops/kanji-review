// Spaced-repetition scheduling. `step` is the index of the interval used
// on the next correct answer; a miss starts the card over.
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;

export const STEPS_MS = [10 * MIN, HOUR, DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 60 * DAY, 120 * DAY];

export function newCardState(now) {
  return { step: 0, due: now, misses: 0 };
}

// Answered right the first time it was ever asked: treat as already learned
// (as if step 4 had just been passed), so the next check is in 7 days.
export function knownCardState(now) {
  return { step: 5, due: now + STEPS_MS[4], misses: 0 };
}

export function review(state, correct, now) {
  if (!correct) {
    return { step: 0, due: now + STEPS_MS[0], misses: state.misses + 1 };
  }
  const last = STEPS_MS.length - 1;
  const idx = Math.min(state.step, last);
  return { step: Math.min(state.step + 1, last + 1), due: now + STEPS_MS[idx], misses: state.misses };
}

export function isDue(state, now) {
  return state.due <= now;
}
