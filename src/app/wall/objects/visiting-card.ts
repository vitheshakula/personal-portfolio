import { Component, booleanAttribute, input } from '@angular/core';
import { person } from '../../content';

/** Heavy ivory stock, one ink, and the initials pressed in without any. `reverse` is its bare back. */
@Component({
  selector: 'app-visiting-card',
  template: `
    @if (reverse()) {
      <ng-content />
    } @else {
      <span class="press" aria-hidden="true">VA</span>
      <h2>{{ person.name }}</h2>
      <p>{{ person.cardTitle }}</p>
    }
  `,
  styles: `
    :host {
      --stock: color-mix(in srgb, #f6f0e1, #e9dfca var(--dusk));
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      position: relative;
      aspect-ratio: 90 / 50;
      padding: 1em 1.15em;
      background:
        linear-gradient(115deg, rgb(255 255 255 / 0.5), transparent 45%),
        url('/textures/paper.svg'),
        var(--stock);
      background-blend-mode: normal, multiply, normal;
      /* The cut edge of thick board, then where it meets what it lies on. */
      box-shadow:
        0 0.06em 0 #ddd1b8,
        0 0.13em 0 #c6b897,
        0 0.2em 0.12em rgb(var(--shadow) / 0.55),
        0 0.5em 0.9em rgb(var(--shadow) / 0.35);
      color: #2c2823;
      font-family: var(--font-serif);
    }

    /* Letterpress: the ink sits a little below the surface, so the lower lip catches the light. */
    h2,
    p {
      text-shadow:
        0 0.045em 0.01em rgb(255 255 255 / 0.95),
        0 -0.02em 0.02em rgb(0 0 0 / 0.3);
    }

    h2 {
      font-size: 1.3em;
      font-weight: 500;
      font-variant-caps: small-caps;
      line-height: 1.1;
      letter-spacing: 0.09em;
    }

    p {
      margin-top: 0.35em;
      font-size: max(12px, 0.62em);
      letter-spacing: 0.03em;
      line-height: 1.25;
    }

    /* Blind deboss: the paper's own colour, seen only by its shadows. */
    .press {
      position: absolute;
      top: 0.42em;
      right: 0.6em;
      color: var(--stock);
      font-size: 1.9em;
      letter-spacing: 0.02em;
      line-height: 1;
      text-shadow:
        0 0.03em 0.01em rgb(255 255 255 / 0.95),
        0 -0.025em 0.03em rgb(70 55 30 / 0.55);
    }

    /* On the desk it is 90mm wide: the name, and no more. */
    :host-context(article) {
      justify-content: center;
    }

    /* Drawn tall, because it is read at a slant. */
    :host-context(article) h2 {
      font-size: 1.95em;
      font-variant-caps: normal;
      text-align: center;
      text-shadow: none;
      letter-spacing: 0;
      white-space: nowrap;
      transform: scaleY(1.35);
    }

    :host-context(article) p {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    :host-context(article) .press {
      display: none;
    }
  `,
})
export class VisitingCard {
  readonly reverse = input(false, { transform: booleanAttribute });
  protected readonly person = person;
}
