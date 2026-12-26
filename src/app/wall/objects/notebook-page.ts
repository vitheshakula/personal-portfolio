import { Component, booleanAttribute, input } from '@angular/core';
import { jottings } from '../../content';

/** The jottings. Turned over (`reverse`), the same sheet carries whatever is put on it. */
@Component({
  selector: 'app-notebook-page',
  host: { '[class.reverse]': 'reverse()' },
  template: `
    <div class="page" aria-hidden="true"></div>
    <i class="tape -top-[0.7em] left-[5em] rotate-[4deg]" aria-hidden="true"></i>
    <i class="curl" aria-hidden="true"></i>

    @if (reverse()) {
      <ng-content />
    } @else {
      <h2 class="sr-only">Notebook page</h2>
      <ul>
        @for (name of jottings; track name) {
          <li>{{ name }}</li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      padding: 2.45em 1em 2.3em 2.85em;
      color: var(--ink);
    }

    /* Torn from a spiral pad: ragged left edge, punched holes, ruled lines, a margin. */
    .page {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 0.85em 0.9em, rgb(var(--shadow) / 0.55) 0.26em, transparent 0.3em)
          0 0 / 1.7em 2.1em repeat-y,
        linear-gradient(90deg, transparent 2.35em, #c4665a 2.35em 2.43em, transparent 2.43em),
        repeating-linear-gradient(transparent 0 2.02em, #8fa9bb 2.02em 2.1em),
        var(--paper);
      filter: url(#torn) drop-shadow(0 0.06em 0.08em rgb(var(--shadow) / 0.4))
        drop-shadow(
          calc((0.35em + 0.7em * var(--lift)) * var(--shadow-x)) calc((0.35em + 0.7em * var(--lift)) * var(--shadow-y))
          calc((0.35em + 0.7em * var(--lift)) * var(--shadow-blur) * 0.6) var(--cast-ink)
        );
    }

    /* Bottom corner lifting off the wall. */
    .curl {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 2.8em;
      height: 2.8em;
      background: linear-gradient(
        135deg,
        rgb(var(--shadow) / 0.22),
        var(--paper-aged) 34%,
        var(--paper) 48%,
        var(--wall) 50%
      );
      border-top-left-radius: 0.5em;
    }

    ul {
      position: relative;
    }

    /* The back is a journal page, its margin (--margin) on the left; what is put on it brings its own
       rules. The holes are the front's, so they are on the other side. */
    :host(.reverse) {
      padding: 0;
    }

    :host(.reverse) .page {
      background:
        radial-gradient(circle at 0.85em 0.9em, rgb(var(--shadow) / 0.55) 0.26em, transparent 0.3em)
          0 0 / 1.7em 2.1em repeat-y,
        linear-gradient(-90deg, transparent var(--margin), #c4665a 0 calc(var(--margin) + 2px), transparent 0),
        var(--paper);
      transform: scaleX(-1);
    }

    :host(.reverse) .tape {
      left: 12%;
      font-size: 1.5rem;
      rotate: -8deg;
    }

    :host(.reverse) .curl {
      display: none;
    }

    /* One line of writing per ruled line (2.1em), none quite level or quite under the last. */
    li {
      width: fit-content;
      color: var(--marker-blue);
      font: 1.62em/1.296 var(--font-pen);
      white-space: nowrap;
      transform-origin: left;
    }

    li::before {
      content: '- ' / '';
    }

    li:nth-child(3n + 1) { transform: rotate(-0.7deg); }
    li:nth-child(3n + 2) { transform: translateX(0.18em) rotate(0.6deg); }
    li:nth-child(even) { color: var(--ink); }
  `,
})
export class NotebookPage {
  readonly reverse = input(false, { transform: booleanAttribute });
  protected readonly jottings = jottings;
}
