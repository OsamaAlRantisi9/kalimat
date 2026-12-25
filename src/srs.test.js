import { describe, it, expect } from 'vitest';
import { nextReview, buildQueue, INTERVALS, MAX_BOX } from './srs.js';

const NOW = new Date(2026, 11, 25, 12).getTime(); // noon, local time
const HOUR = 60 * 60 * 1000;

describe('nextReview', () => {
  it('moves a new word to box 2 when the learner knows it', () => {
    expect(nextReview(undefined, true, NOW)).toEqual({ box: 2, due: NOW + INTERVALS[2], startedAt: NOW });
  });

  it('sends a word back to box 1, due right away, when the learner misses it', () => {
    expect(nextReview({ box: 4, due: 0, startedAt: 5 }, false, NOW)).toEqual({ box: 1, due: NOW, startedAt: 5 });
  });

  it('never goes past the last box', () => {
    expect(nextReview({ box: MAX_BOX, due: 0 }, true, NOW).box).toBe(MAX_BOX);
  });

  it('does not count a word saved before start times were kept as started now', () => {
    expect(nextReview({ box: 2, due: 0 }, true, NOW).startedAt).toBe(0);
  });
});

describe('buildQueue', () => {
  const words = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

  it('puts due reviews first (most overdue first), skips future ones, then adds new words', () => {
    const progress = {
      a: { box: 2, due: NOW - 10 },
      b: { box: 3, due: NOW + 99 },
      c: { box: 2, due: NOW - 50 },
    };
    expect(buildQueue(words, progress, NOW).map((w) => w.id)).toEqual(['c', 'a', 'd']);
  });

  it('limits how many new words a learner gets in one day', () => {
    expect(buildQueue(words, {}, NOW, 2).map((w) => w.id)).toEqual(['a', 'b']);
  });

  it('counts the words the learner already started today', () => {
    const progress = { a: { box: 2, due: NOW + 1, startedAt: NOW - HOUR } };
    expect(buildQueue(words, progress, NOW, 2).map((w) => w.id)).toEqual(['b']);
    expect(buildQueue(words, progress, NOW, 1)).toEqual([]);
  });

  it('does not count words started yesterday, even when they were reviewed today', () => {
    const progress = { a: nextReview({ box: 2, due: NOW, startedAt: NOW - 13 * HOUR }, true, NOW) };
    expect(buildQueue(words, progress, NOW, 2).map((w) => w.id)).toEqual(['b', 'c']);
  });
});
