import { Component } from '@angular/core';
import { manuscript } from '../content';
import { pages } from '../tokyo-nowaru';

/** The manuscript, picked up: its typed sheets laid one below another, set as the original is. */
@Component({
  selector: 'app-manuscript-view',
  template: `
    <h2 class="sr-only">{{ manuscript.title }}</h2>

    @for (page of pages; track $index) {
      <section class="page" [attr.aria-label]="'Page ' + ($index + 1)">
        @for (line of page; track $index) {
          <p [class]="line[0]">{{ line[1] }}</p>
        } @empty {
          <p class="sr-only">This page is blank.</p>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 1.4rem;
      padding-bottom: 1.4rem;
    }

    /* A4, or longer if the writing needs it; none quite straight. */
    .page {
      position: relative;
      width: min(100% - 1.5rem, 48rem);
      aspect-ratio: 210 / 297;
      box-shadow:
        0 1px 2px rgb(0 0 0 / 0.3),
        0 0.5rem 1.2rem rgb(0 0 0 / 0.4);
      transform: rotate(-0.25deg);
      /* On a full-width sheet this leaves the 60 letters a line has in the original. */
      padding: clamp(2.8rem, 11vw, 5.6rem) clamp(1.2rem, 18vw - 4rem, 4.6rem) clamp(2.8rem, 11vw, 5.6rem)
        clamp(1.2rem, 22vw - 5rem, 5.6rem);
      background:
        linear-gradient(90deg, rgb(var(--shadow) / 0.12), transparent 5%),
        url('/textures/paper.svg'),
        var(--paper);
      background-blend-mode: normal, multiply, normal;
      color: var(--ink);
      font: 1rem/1.2 var(--font-type);
    }

    .page:nth-of-type(even) {
      transform: rotate(0.3deg);
    }

    p {
      margin-top: 1lh;
    }

    .title,
    .by {
      text-align: center;
    }

    .title {
      margin-top: 30%;
    }

    .title + .by {
      margin-top: 4lh;
    }

    .by + .by {
      margin-top: 2lh;
    }

    .number {
      position: absolute;
      top: clamp(0.9rem, 5vw, 2.8rem);
      right: clamp(1.2rem, 18vw - 4rem, 4.6rem);
      margin: 0;
    }

    .page > :first-child:not(.title),
    .number + p,
    .aside,
    .speech {
      margin-top: 0;
    }

    /* The script's own indents, drawn in where a phone has no room for them. */
    .name {
      margin-left: min(20ch, 100% - 19ch);
    }

    .aside {
      margin-left: min(16ch, 100% - 24.5ch);
    }

    .speech {
      max-width: 35.5ch;
      margin-left: min(10ch, 16%);
    }

    .cut {
      padding-right: min(4ch, 6%);
      text-align: right;
    }
  `,
})
export class ManuscriptView {
  protected readonly manuscript = manuscript;
  protected readonly pages = pages;
}
