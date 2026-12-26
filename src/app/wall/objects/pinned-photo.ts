import { Component, booleanAttribute, input } from '@angular/core';
import { person, photo } from '../../content';

/** An instant print. Up close it shows the whole photograph. */
@Component({
  selector: 'app-pinned-photo',
  template: `
    <i class="tape -top-[0.8em] left-1/2 -ml-[2.75em] -rotate-[4deg]" aria-hidden="true"></i>
    <figure>
      <div class="film" [class.whole]="whole()">
        <img [src]="whole() ? photo.whole : photo.src" [alt]="photo.alt" />
      </div>
      <figcaption>{{ person.name }}</figcaption>
    </figure>
  `,
  host: { class: 'sheet' },
  styles: `
    :host {
      --cast:
        0 0.06em 0.1em rgb(var(--shadow) / 0.35),
        calc((0.55em + 0.9em * var(--lift)) * var(--shadow-x)) calc((0.55em + 0.9em * var(--lift)) * var(--shadow-y))
          calc((0.55em + 0.9em * var(--lift)) * var(--shadow-blur)) var(--cast-ink);
      display: block;
      position: relative;
      padding: 0.8em 0.8em 0.55em;
    }

    .film {
      position: relative;
      overflow: hidden;
      aspect-ratio: 1 / 1.04;
      background: linear-gradient(155deg, #6c6a5e, #45463f 55%, #393a36);
      box-shadow: inset 0 0 0.5em rgb(0 0 0 / 0.45);
    }

    .film.whole {
      aspect-ratio: 1;
    }

    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* The gloss of a print, over the picture. */
    .film::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.13) 38% 52%, transparent 60%);
    }

    figcaption {
      padding-top: 0.35em;
      color: var(--ink);
      font: 1.75em/1 var(--font-pen);
      text-align: center;
      transform: rotate(-1.5deg);
    }

    img {
      filter: brightness(calc(1 - 0.14 * var(--night))) saturate(calc(1 - 0.1 * var(--night)));
    }
  `,
})
export class PinnedPhoto {
  readonly whole = input(false, { transform: booleanAttribute });
  protected readonly person = person;
  protected readonly photo = photo;
}
