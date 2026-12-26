import { Component, input, model } from '@angular/core';

/** Previous, where you are, and Next. The arrow keys turn too. */
@Component({
  selector: 'app-pager',
  host: {
    '(document:keydown.arrowRight)': 'live() && turn(1)',
    '(document:keydown.arrowLeft)': 'live() && turn(-1)',
  },
  template: `
    <button type="button" [attr.aria-disabled]="at() === 0" (click)="turn(-1)">Previous</button>
    <p role="status">{{ at() + 1 }} of {{ count() }}</p>
    <button type="button" [attr.aria-disabled]="at() === count() - 1" (click)="turn(1)">Next</button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      width: fit-content;
      margin: 0 auto;
      background: var(--paper);
      color: var(--ink);
      font: 1.5rem/1 var(--font-pen);
    }

    :host([hidden]) {
      display: none;
    }

    button {
      min-height: 44px;
      padding: 0 1em;
      font: inherit;
      text-decoration: underline 0.06em;
      text-underline-offset: 0.2em;
      cursor: pointer;
    }

    /* Kept focusable at the ends, so turning the last page does not lose the keyboard's place. */
    button[aria-disabled='true'] {
      text-decoration: none;
      opacity: 0.55;
      cursor: default;
    }

    button:focus-visible {
      outline: 3px solid var(--marker-blue);
      outline-offset: -4px;
    }
  `,
})
export class Pager {
  readonly at = model.required<number>();
  readonly count = input.required<number>();
  /** Whether the arrow keys are for this one. */
  readonly live = input(true);

  protected turn(by: 1 | -1) {
    this.at.set(Math.min(this.count() - 1, Math.max(0, this.at() + by)));
  }
}
