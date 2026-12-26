import { Component, output } from '@angular/core';
import { Piece, notes } from '../../content';
import { WallPiece } from '../wall-piece';

/** Paper colour and the doodle on each note, by its address. The note keeps both in the hand. */
export const NOTE_PAPER: Record<string, { colour: string; doodle: string }> = {
  '/notes/technical-skills': {
    colour: 'var(--note-mustard)',
    doodle: 'M12 5C6 5 9 15 3 17c6 2 3 13 9 13M28 5c6 0 3 10 9 12-6 2-3 13-9 13M17 24l6-14',
  },
  '/notes/aws': {
    colour: 'var(--note-clay)',
    doodle: 'M4 9l16-6 16 6-16 6zM4 9v14l16 7 16-7V9M20 15v15M11 18l3 1',
  },
  '/notes/cloudflare': {
    colour: 'var(--note-sky)',
    doodle: 'M9 27C1 26 3 15 11 16 12 5 27 4 28 14c9-1 10 13 2 13zM14 21l10-1',
  },
  '/notes/hosting': {
    colour: 'var(--note-sage)',
    doodle: 'M5 4h29v7H5zM5 14h29v7H5zM5 24h29v7H5zM10 7.500h.1M10 17.500h.1M10 27.500h.1M22 7.500h7M22 17.500h7M22 27.500h7',
  },
  '/notes/git': {
    colour: 'var(--note-mustard)',
    doodle: 'M10 10v13M10 17c12 0 16-2 17-6M10 3a3 3 0 1 0 .1 0M10 24a3 3 0 1 0 .1 0M28 4a3 3 0 1 0 .1 0',
  },
  '/notes/reading': {
    colour: 'var(--note-sage)',
    doodle: 'M20 8C15 4 9 4 3 5v22c6-1 12-1 17 3 5-4 11-4 17-3V5c-6-1-12-1-17 3zM20 8v21M8 12l7 1M8 18l7 1',
  },
};

/** Six notes, each picked up on its own. */
@Component({
  selector: 'app-sticky-notes',
  imports: [WallPiece],
  template: `
    <h2 class="sr-only">Skills</h2>
    <div class="cluster">
      @for (note of notes; track note.path) {
        <article appWallPiece [piece]="note" (picked)="picked.emit($event)">
          <div class="note" [style.--note]="paper[note.path].colour">
            <svg class="sketch" viewBox="0 0 40 36" stroke-width="2.4" aria-hidden="true">
              <path [attr.d]="paper[note.path].doodle" />
            </svg>
            <p>{{ note.short }}</p>
          </div>
        </article>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      font-size: calc(var(--w) * var(--u) / var(--ems));
      transform: rotate(var(--r, 0deg));
    }

    :host(:hover) {
      z-index: 20;
    }

    .cluster {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.85em;
    }

    /* Too close together for the usual reach: each is as big as its paper. */
    article {
      --reach: 0px;
      position: relative;
    }

    .note {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      aspect-ratio: 1;
      padding: 0.95em 0.8em 0.75em;
      border-bottom-right-radius: 2.7em 0.45em;
      background:
        linear-gradient(rgb(var(--shadow) / 0.12), transparent 20%),
        linear-gradient(315deg, rgb(255 250 225 / 0.42), transparent 28%),
        url('/textures/paper.svg'),
        var(--note);
      background-blend-mode: normal, normal, multiply, normal;
      /* Stuck along the top, so the bottom edge stands proud: a tight shadow, then a soft one. */
      box-shadow:
        0 0.08em 0.12em rgb(var(--shadow) / 0.3),
        calc((0.55em + 1em * var(--lift)) * var(--shadow-x)) calc((0.55em + 1em * var(--lift)) * var(--shadow-y))
          calc((0.55em + 1em * var(--lift)) * var(--shadow-blur)) -0.15em var(--cast-ink);
      transition: box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .note p {
      font: 1.45em/0.9 var(--font-pen);
      overflow-wrap: anywhere;
    }

    svg {
      width: 2.2em;
    }

    article:nth-child(1) { --r: -3.4deg; left: -0.2em; }
    article:nth-child(2) { --r: 2.2deg; top: 0.35em; }
    article:nth-child(3) { --r: -1.6deg; top: -0.25em; }
    article:nth-child(4) { --r: 2.6deg; top: 0.1em; }
    article:nth-child(5) { --r: -2.8deg; top: 0.45em; }
    article:nth-child(6) { --r: 1.8deg; left: 0.1em; }
  `,
})
export class StickyNotes {
  readonly picked = output<Piece>();
  protected readonly notes = notes;
  protected readonly paper = NOTE_PAPER;
}
