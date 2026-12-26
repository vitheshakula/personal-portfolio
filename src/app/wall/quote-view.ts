import { Component } from '@angular/core';
import { QuoteNote } from './objects/quote-note';

/** The pinned note itself, brought closer. */
@Component({
  selector: 'app-quote-view',
  imports: [QuoteNote],
  template: `<app-quote-note />`,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      padding: 0.6rem 0 1.2rem;
    }

    /* 14.75 of its own ems wide, as on the wall, so it is the same note and only larger. */
    app-quote-note {
      --wide: min(27rem, 100vw - 2.5rem, (100dvh - 8rem) * 0.8);
      width: var(--wide);
      font-size: calc(var(--wide) / 14.75);
      transform: rotate(-2deg);
    }
  `,
})
export class QuoteView {}
