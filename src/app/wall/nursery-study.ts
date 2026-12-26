import { Component } from '@angular/core';
import { nurseryStudy } from '../content';
import { NurseryPapers } from './objects/nursery-papers';

/** The nursery's bundle, brought closer: the same papers as on the wall, then its four documents. */
@Component({
  selector: 'app-nursery-study',
  imports: [NurseryPapers],
  template: `
    <app-nursery-papers />

    @for (paper of papers; track paper.title) {
      <section class="paper sheet">
        <i class="tape -top-[0.7em] left-[12%] -rotate-[4deg]" aria-hidden="true"></i>
        <h3>{{ paper.title }}</h3>
        <p class="note">{{ paper.note }}</p>
        @for (list of paper.lists; track list.heading) {
          <h4>{{ list.heading }}</h4>
          <ul>
            @for (item of list.items; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        }
        @for (shot of paper.shots; track shot.src) {
          <figure>
            <img [src]="shot.src" [alt]="'Shiv Raj Nursery: ' + shot.shows" width="987" height="583" loading="lazy" />
            <figcaption>{{ shot.shows }}</figcaption>
          </figure>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
      --lift: 0;
      --cast: 0 0.4em 1.1em rgb(0 0 0 / 0.4);
      padding-bottom: 12px;
    }

    /* The bundle as it hangs, only nearer, and short enough that the first paper shows under it. */
    app-nursery-papers {
      width: min(100% - 3rem, 58dvh);
      margin: 0 auto 3rem;
    }

    /* Loose sheets laid one below another, none quite straight. */
    .paper {
      position: relative;
      width: min(100% - 1.5rem, 44rem);
      margin: 0 auto 1.4rem;
      padding: clamp(1.1rem, 4vw, 2.4rem);
      color: var(--ink);
      font: 1.0625rem/1.5 var(--font-print);
      transform: translateX(-0.25rem) rotate(-0.5deg);
    }

    .paper:nth-of-type(even) {
      --sheet: var(--paper-aged);
      transform: translateX(0.25rem) rotate(0.6deg);
    }

    /* No torn edge: it can barely be seen at this size, and filtering big sheets lengthens frames. */
    .paper::before {
      filter: none;
    }

    h3 {
      margin: 0 0 0.5em;
      color: var(--marker-green);
      font: 1.9rem/1 var(--font-marker);
    }

    .note {
      max-width: 60ch;
      font-size: 1.15em;
      text-wrap: pretty;
    }

    h4 {
      margin: 1.3em 0 0.2em;
      padding-bottom: 0.2em;
      border-bottom: 2px solid var(--ink);
      font: 700 1rem var(--font-type);
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      position: relative;
      padding: 0.45em 0 0.4em 1.5em;
      border-bottom: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
    }

    li::before {
      content: '✓';
      position: absolute;
      left: 0.1em;
      color: var(--marker-blue);
    }

    /* Prints laid on the paper, leaning either way. */
    figure {
      width: min(100%, 36rem);
      margin: 1.8rem 0 0;
      padding: 0.5rem 0.5rem 0.2rem;
      background: #fdfbf5;
      color: #26231e;
      box-shadow: 0 2px 7px rgb(0 0 0 / 0.25);
      transform: rotate(-0.8deg);
    }

    figure + figure {
      margin: 1.2rem 0 0 auto;
      transform: rotate(0.9deg);
    }

    img {
      width: 100%;
      height: auto;
    }

    figcaption {
      font: 1.3rem/1.6 var(--font-pen);
      text-align: center;
    }

    /* A tick means done; what is still to do gets an empty box. */
    .paper:last-of-type h4:not(:first-of-type) + ul li::before {
      content: '□';
    }
  `,
})
export class NurseryStudy {
  protected readonly papers = nurseryStudy;
}
