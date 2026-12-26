import { Component } from '@angular/core';
import { wallWriting } from '../content';

const ROWS = 16;
const SIZE = 17;
const LEADING = 15;
// A tile measures whole STEPs both ways, and the drawing grows in twentieths (72px of 1440), so a
// tile always lands on whole pixels. Off them, the browser resamples it and every stroke softens.
const STEP = 80;

// How wide the pen face draws each character from space to ~, in hundredths of an em.
const WIDTHS =
  '282726634262452531284143243720323619393046383034323630304540453549464234364139504521304444614644' +
  '4146454049434265464252343235374815363436363537344124294121624240384036344141405738414736243655';
const widthOf = (char: string) => {
  const at = (char.charCodeAt(0) - 32) * 2;
  return Number(WIDTHS.slice(at, at + 2) || 34) / 100;
};

// Seeded, so the prerendered wall and the browser's wall are written identically.
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/**
 * One tile of handwriting. Every row is the whole passage, bent round until its end meets its
 * beginning, so tiles set side by side read on without a seam. It knows nothing of what hangs on it.
 */
export function writeTile(passage: string[]) {
  const random = seeded(2049);
  const between = (min: number, max: number) => min + random() * (max - min);
  const chars = Array.from(passage.join(' ') + ' ');
  const natural = chars.reduce((sum, char) => sum + widthOf(char), 0) * SIZE;
  const width = Math.max(1, Math.round(natural / STEP)) * STEP;

  const rows = Array.from({ length: ROWS }, (_, row) => {
    // Start mid-word, somewhere new each row, so no gaps line up from row to row.
    let start = Math.floor(((row * 0.382 + between(0, 0.16)) % 1) * chars.length);
    while (chars[start] === ' ' || chars.at(start - 1) === ' ') start = (start + 1) % chars.length;
    const text = [...chars.slice(start), ...chars.slice(0, start)];

    // Each word sits a little loose or tight, and a little off a line that itself wanders.
    const [sway, phase] = [between(0.8, 2.4), between(0, 6.3)];
    let x = 0, loose = 0, lift = 0, ink = 0, words = 0;
    const letters = text.map((char, i) => {
      if (i === 0 || text[i - 1] === ' ') {
        [loose, lift] = [between(-0.35, 0.35), between(-0.9, 0.9)];
        // Age is paler ink, a few words at a time. Never a soft edge.
        if (words-- <= 0) [ink, words] = [between(0.3, 0.68), Math.floor(between(2, 8))];
      }
      const letter = { char, x: x + between(-0.25, 0.25), y: lift, ink };
      x += widthOf(char) * SIZE + loose;
      return letter;
    });
    // The word the row starts in is also the one it ends in, so it keeps one height and one ink.
    const last = text.lastIndexOf(' ');
    const { y: height, ink: shade } = letters[0];
    letters.forEach((letter, i) => {
      if (i > last) [letter.y, letter.ink] = [height, shade];
      letter.x *= width / x;
      letter.y += sway * Math.sin((letter.x / width) * 2 * Math.PI + phase);
    });
    // One letter more at each end, for strokes that reach over the join.
    const end = letters[letters.length - 1];
    return {
      letters: [{ ...end, x: end.x - width }, ...letters, { ...letters[0], x: letters[0].x + width }],
      y: (row + 0.78) * LEADING + between(-1.1, 1.1),
      size: between(16.2, 17.8),
    };
  });

  return { width, height: ROWS * LEADING, rows };
}

type Row = ReturnType<typeof writeTile>['rows'][number];

/** A row as SVG text, one element for each change of ink. */
function strokes({ letters, y, size }: Row) {
  const starts = letters.flatMap((letter, i) => (letter.ink === letters[i - 1]?.ink ? [] : [i]));
  return starts.map((from, i) => {
    const run = letters.slice(from, starts[i + 1]);
    return {
      text: run.map((letter) => letter.char).join(''),
      x: run.map((letter) => letter.x.toFixed(1)).join(' '),
      y: (y + run[0].y).toFixed(1),
      dy: run.map((l, k) => (k ? +(l.y - run[k - 1].y).toFixed(2) : 0)).join(' '),
      size: size.toFixed(1),
      ink: run[0].ink.toFixed(2),
    };
  });
}

function writeWall(passage: string[]) {
  const { width, height, rows } = writeTile(passage);
  const random = seeded(1982);
  const between = (min: number, max: number) => min + random() * (max - min);
  const [top, bottom] = [rows[0], rows[ROWS - 1]];
  return {
    width,
    height,
    // The outer rows once more past each edge, for tails and tall letters that cross it.
    lines: [...rows, { ...top, y: top.y + height }, { ...bottom, y: bottom.y - height }].flatMap(strokes),
    // Here and there a few words were gone over again, not quite in the same place.
    again: Array.from({ length: 14 }, (_, i) => {
      const row = rows[Math.floor(random() * ROWS)];
      const from = Math.floor(random() * (row.letters.length - 60));
      const letters = row.letters.slice(from, from + Math.floor(between(22, 55)));
      while (letters[0].char === ' ') letters.shift();
      const [right, down] = [between(2, 5) + (i % 4 === 3 ? width : 0), between(1.5, 4)];
      return strokes({
        ...row,
        letters: letters.map((letter) => ({ ...letter, x: letter.x + right })),
        y: row.y + down + (i % 5) * height,
      });
    }).flat(),
  };
}

/** Decorative: one passage, written over the whole wall before anything was hung on it. */
@Component({
  selector: 'app-wall-writing',
  host: { 'aria-hidden': 'true', class: 'pointer-events-none absolute inset-y-0 select-none' },
  template: `
    <svg viewBox="0 0 1440 3000">
      <defs>
        <pattern id="lines" patternUnits="userSpaceOnUse" [attr.width]="wall.width" [attr.height]="wall.height">
          @for (line of wall.lines; track $index) {
            <text [attr.x]="line.x" [attr.y]="line.y" [attr.dy]="line.dy" [attr.font-size]="line.size" [attr.fill-opacity]="line.ink">{{ line.text }}</text>
          }
        </pattern>
      </defs>
      <!-- Deeper than any window shows. The wall crops it. -->
      <path fill="url(#lines)" d="M0 0h1440v3000H0z" />
      @for (line of wall.again; track $index) {
        <text [attr.x]="line.x" [attr.y]="line.y" [attr.dy]="line.dy" [attr.font-size]="line.size" [attr.fill-opacity]="line.ink">{{ line.text }}</text>
      }
    </svg>
  `,
  styles: `
    :host {
      /* Past the stage, to both edges of the wall. Not by a transform: half a pixel would blur it. */
      left: calc((100% - 100cqw) / 2);
      width: 100cqw;
      overflow: clip;
      will-change: transform; /* Its own layer, or every change of light draws each letter again. */
    }

    svg {
      width: round(up, max(100cqw, 1440 * var(--u) * var(--hand, 1)), 72px);
      max-width: none;
      fill: var(--wall-writing);
      font-family: var(--font-pen);
      text-rendering: geometricPrecision; /* One font for every size, not one each: far less layout. */
    }

    /* The pieces hang smaller on a phone, so the hand behind them is smaller too. */
    @media (max-width: 699.98px) and (max-aspect-ratio: 11/10) {
      svg { --hand: 0.72; }
    }
  `,
})
export class WallWriting {
  protected readonly wall = writeWall(wallWriting);
}
