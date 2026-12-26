import { Component } from '@angular/core';
import { manuscript } from '../../content';

/** The manuscript at rest: a few typed sheets, not quite squared up, with a pencil across them. */
@Component({
  selector: 'app-manuscript-pile',
  template: `
    <i class="under" aria-hidden="true"></i>
    <i class="under second" aria-hidden="true"></i>
    <div class="top">
      <h2>{{ manuscript.title }}</h2>
    </div>
    <svg viewBox="0 0 120 12" aria-hidden="true">
      <path fill="#c1902f" d="M10 1.500h92v9H10z" />
      <path fill="#dcb257" d="M10 1.500h92v2.600H10z" />
      <path fill="#8f671d" d="M10 8h92v2.500H10z" />
      <path fill="#dfc49b" d="M10 1.500 1 6l9 4.500z" />
      <path fill="#2b2825" d="M4 4.500 1 6l3 1.500z" />
      <path fill="#a9a79f" d="M102 1.300h7v9.400h-7z" />
      <path fill="#a8564c" d="M109 1.500h6c3 0 3 9 0 9h-6z" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      aspect-ratio: 1 / 1.25;
    }

    .top,
    .under {
      position: absolute;
      inset: 0;
      background: url('/textures/paper.svg'), var(--paper);
      background-blend-mode: multiply, normal;
      box-shadow:
        0 0.06em 0 #cbbfa5,
        0 0.1em 0.14em rgb(var(--shadow) / 0.35);
    }

    .under {
      background-color: var(--paper-aged);
      box-shadow:
        0 0.08em 0 #b5a98e,
        0 0.16em 0.2em rgb(var(--shadow) / 0.6),
        0 0.7em 1.1em rgb(var(--shadow) / 0.4);
      transform: translate(0.35em, 0.2em) rotate(2.4deg);
    }

    .second {
      transform: translate(-0.25em, 0.1em) rotate(-1.4deg);
    }

    .top {
      padding-top: 5.4em;
      color: var(--ink);
      text-align: center;
    }

    /* Typed a little tall, because it is read at a slant. */
    h2 {
      font: 700 1.5em/1 var(--font-type);
      letter-spacing: 0.02em;
      white-space: nowrap;
      transform: scaleY(1.3);
    }

    svg {
      position: absolute;
      left: 24%;
      bottom: 12%;
      width: 86%;
      overflow: visible;
      filter: drop-shadow(0 0.25em 0.15em rgb(var(--shadow) / 0.5));
      transform: rotate(-24deg);
    }
  `,
})
export class ManuscriptPile {
  protected readonly manuscript = manuscript;
}
