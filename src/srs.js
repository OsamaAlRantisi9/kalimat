// Spaced repetition with the Leitner system: every word sits in a box from 1 to 5.
// Knowing a word moves it up one box, so it comes back less often.
// Missing it sends it back to box 1, so it comes back in the same session.

const DAY = 24 * 60 * 60 * 1000;

export const MAX_BOX = 5;
export const NEW_WORDS_A_DAY = 10;

// How long to wait before showing a word again, by box.
export const INTERVALS = {
  1: 0,
  2: 1 * DAY,
  3: 3 * DAY,
  4: 7 * DAY,
  5: 14 * DAY,
};

export function nextReview(progress, knewIt, now = Date.now()) {
  const currentBox = progress?.box ?? 1; // a word with no progress yet starts in box 1
  const box = knewIt ? Math.min(currentBox + 1, MAX_BOX) : 1; // got it: up one box; missed: box 1
  // When the learner first answered this word. It never changes after that.
  // 0 = started before the app kept this, so it does not count as a new word of today.
  const startedAt = progress ? (progress.startedAt ?? 0) : now;
  return { box, due: now + INTERVALS[box], startedAt };
}

// The day changes at midnight on the learner's own clock.
function sameDay(a, b) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

// Today's queue: reviews whose time has come (the most overdue first),
// then new words, up to the daily limit. Words the learner already started today use up that limit.
export function buildQueue(words, progressById, now = Date.now(), newLimit = NEW_WORDS_A_DAY) {
  const due = [];
  const fresh = [];

  for (const word of words) {
    const progress = progressById[word.id];
    if (!progress) fresh.push(word);
    else if (progress.due <= now) due.push(word);
  }

  due.sort((a, b) => progressById[a.id].due - progressById[b.id].due);
  const startedToday = Object.values(progressById).filter((p) => sameDay(p.startedAt ?? 0, now)).length;
  return [...due, ...fresh.slice(0, Math.max(0, newLimit - startedToday))];
}
