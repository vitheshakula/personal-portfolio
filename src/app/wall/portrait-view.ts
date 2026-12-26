import { Component } from '@angular/core';
import { PinnedPhoto } from './objects/pinned-photo';

/** The pinned photograph itself, brought closer. */
@Component({
  selector: 'app-portrait-view',
  imports: [PinnedPhoto],
  template: `<app-pinned-photo whole />`,
  styles: `
    :host {
      --lift: 0;
      display: grid;
      justify-items: center;
      padding: 1.2rem 0;
    }

    /* 12.6 of its own ems wide, as on the wall. No larger, or the 400px photograph goes soft. */
    app-pinned-photo {
      --wide: min(32rem, 100vw - 2.5rem, (100dvh - 9rem) * 0.86);
      width: var(--wide);
      font-size: calc(var(--wide) / 12.6);
      transform: rotate(-1.5deg);
    }
  `,
})
export class PortraitView {}
