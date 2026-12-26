import { describe, expect, it } from 'vitest';
import { wallWriting } from '../content';
import { writeTile } from './wall-writing';

describe('writeTile', () => {
  const { width, height, rows } = writeTile(wallWriting);

  it('writes the whole passage, word for word, in every row', () => {
    const passage = wallWriting.join(' ');
    for (const { letters } of rows) {
      const row = letters.slice(1, -1).map((letter) => letter.char).join('');
      expect(row + row).toContain(passage);
    }
  });

  it('joins on to itself, so the wall has no seam', () => {
    for (const { letters } of rows) {
      const [before, first] = letters, [end, after] = letters.slice(-2);
      expect([after.char, before.char]).toEqual([first.char, end.char]);
      expect(after.x - first.x).toBeCloseTo(width);
      expect(end.x - before.x).toBeCloseTo(width);
      expect(Math.abs(end.y - after.y)).toBeLessThan(0.1);
    }
  });

  it('measures whole steps, so the browser never has to stretch it', () => {
    expect([width % 80, height % 80]).toEqual([0, 0]);
  });

  it('leaves no gap wider than a space between words', () => {
    for (const { letters } of rows) {
      const steps = letters.slice(1).map((letter, i) => letter.x - letters[i].x);
      expect(Math.max(...steps)).toBeLessThan(13);
    }
  });

  it('writes the same wall every time, so hydration matches the prerendered page', () => {
    expect(writeTile(wallWriting)).toEqual(writeTile(wallWriting));
  });
});
