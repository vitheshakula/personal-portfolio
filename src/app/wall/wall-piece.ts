import { Component, input, output } from '@angular/core';
import { Piece } from '../content';

/**
 * Anything on the wall a visitor can pick up. The drawing is projected in; a single
 * button covers it, so the text underneath stays readable to assistive technology.
 */
@Component({
  selector: 'article[appWallPiece]',
  host: { '[attr.aria-label]': 'piece().name' },
  template: `
    <ng-content />
    <button
      type="button"
      class="absolute top-1/2 left-1/2 z-10 h-full w-full -translate-1/2 cursor-pointer"
      [attr.aria-label]="piece().action ?? piece().name + ': open ' + piece().opens.toLowerCase()"
      aria-haspopup="dialog"
      (click)="picked.emit(piece())"
    ></button>
  `,
  styles: `
    :host {
      --lift: 0;
      --cast:
        0 0.06em 0.1em rgb(var(--shadow) / 0.3),
        calc((0.4em + 0.9em * var(--lift)) * var(--shadow-x)) calc((0.4em + 0.9em * var(--lift)) * var(--shadow-y))
          calc((0.4em + 0.9em * var(--lift)) * var(--shadow-blur)) var(--cast-ink);
      display: block;
      font-size: calc(var(--w) * var(--u) / var(--ems));
      transform: rotate(var(--r, 0deg));
      transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* Only keyboard focus lifts it: put back with a click, it hangs flat again. */
    :host(:hover),
    :host(:has(> button:focus-visible)) {
      --lift: 1;
      z-index: 20;
    }

    @media (prefers-reduced-motion: no-preference) {
      :host(:hover),
      :host(:has(> button:focus-visible)) {
        transform: translateY(-0.4em) rotate(calc(var(--r, 0deg) * 0.4)) scale(1.012);
      }
    }

    /* Never too small to hit, unless its neighbours are closer than that. */
    button {
      min-width: var(--reach, 44px);
      min-height: var(--reach, 44px);
      outline: none;
    }

    button:focus-visible {
      outline: 3px solid var(--marker-blue);
      outline-offset: 5px;
      box-shadow: 0 0 0 5px var(--paper);
    }
  `,
})
export class WallPiece {
  readonly piece = input.required<Piece>();
  readonly picked = output<Piece>();
}
