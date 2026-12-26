import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { contact, pieces } from '../content';
import { VisitingCard } from './objects/visiting-card';
import { TwoSides } from './two-sides';

/** The card in the hand: who on the front, how to reach them on the back. */
@Component({
  selector: 'app-contact-view',
  imports: [RouterLink, TwoSides, VisitingCard],
  template: `
    <app-two-sides name="visiting card" [open]="open()">
      <app-visiting-card front />
      <app-visiting-card back reverse>
        <h2 class="sr-only">Contact</h2>
        <ul>
          <li>
            <a [href]="contact.github" target="_blank" rel="noopener noreferrer">GitHub<small>{{ contact.github.split('/').at(-1) }}</small></a>
          </li>
          <li>
            <a [href]="contact.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn<small>{{ contact.linkedin.split('/').at(-1) }}</small></a>
          </li>
          <li>
            <a [href]="'mailto:' + contact.email">Email<small>{{ contact.email }}</small></a>
          </li>
          <li><a [routerLink]="resume.path">Résumé</a></li>
        </ul>
      </app-visiting-card>
    </app-two-sides>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      padding: 0.6rem 0 1.4rem;
    }

    /* 15 of its own ems wide, as on the desk. */
    app-two-sides {
      --wide: min(34rem, 100vw - 2rem, (100dvh - 7rem) * 1.75);
      width: var(--wide);
      font-size: calc(var(--wide) / 15);
    }

    ul {
      display: grid;
      grid-template-columns: auto auto;
      gap: 0.6em 1em;
      justify-content: space-between;
      margin: auto 0;
    }

    li {
      display: grid;
      align-content: center;
      min-height: 44px;
      font-size: 1.05em;
      font-variant-caps: small-caps;
      letter-spacing: 0.06em;
      line-height: 1.1;
    }

    small {
      color: #5c5346;
      font-size: max(12px, 0.6em);
      font-variant-caps: normal;
      letter-spacing: 0;
    }

    a {
      display: grid;
      align-content: center;
      width: fit-content;
      min-height: 44px;
      text-decoration: underline 0.05em;
      text-underline-offset: 0.2em;
    }

    a:focus-visible {
      outline: 3px solid var(--marker-blue);
      outline-offset: 2px;
    }
  `,
})
export class ContactView {
  readonly open = input(true);
  protected readonly contact = contact;
  protected readonly resume = pieces.resume;
}
