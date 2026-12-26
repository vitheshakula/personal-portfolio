import { Component, ElementRef, afterRenderEffect, input, viewChild } from '@angular/core';
import { about, person } from '../content';
import { NotebookPage } from './objects/notebook-page';
import { TwoSides } from './two-sides';

/** The jottings page, taken off the wall. On its back, a journal in the first person. */
@Component({
  selector: 'app-about-view',
  imports: [NotebookPage, TwoSides],
  template: `
    <app-two-sides #paper name="notebook page" [open]="open()">
      <app-notebook-page front />
      <app-notebook-page back reverse>
        <div #journal class="journal" tabindex="0" role="region" aria-label="About me">
          <h2 class="sr-only">About me</h2>
          <h3>Who I am</h3>
          <p>{{ about.who }}</p>

          <h3>How I approach problems</h3>
          <p>{{ about.approachNote }}</p>
          <ol>
            @for (step of about.approach; track step) {
              <li>{{ step }}</li>
            }
          </ol>
          <p>{{ about.approachAfter }}</p>

          <h3>Why I build</h3>
          @for (reason of about.why; track reason.heading) {
            <h4>{{ reason.heading }}</h4>
            <p>{{ reason.text }}</p>
          }

          <h3>What I'm working toward</h3>
          @for (aim of about.towards; track aim) {
            <p>{{ aim }}</p>
          }
          <p class="signed">— {{ name }}</p>
        </div>
      </app-notebook-page>
    </app-two-sides>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      padding-bottom: 0.8rem;
    }

    /* 18.5 of its own ems wide, as on the wall. */
    app-two-sides {
      --rule: 1.9rem;
      --margin: clamp(1.6rem, 7vw, 3.2rem);
      --wide: min(44rem, 100vw - 1.75rem);
      --tall: round(down, min(100dvh - 8rem, 38rem), var(--rule));
      width: var(--wide);
      font-size: calc(var(--wide) / 18.5);
    }

    /* The page's writing scrolls on it, and the rules go with the words. */
    .journal {
      position: relative;
      box-sizing: border-box;
      height: var(--tall);
      padding: var(--rule) 1.9em var(--rule) calc(var(--margin) + 0.9rem);
      overflow: hidden auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: rgb(var(--shadow) / 0.45) transparent;
      background: repeating-linear-gradient(transparent 0 calc(var(--rule) - 1px), #8fa9bb calc(var(--rule) - 1px) var(--rule)) local;
    }

    .journal > * {
      font: 1.5rem / var(--rule) var(--font-pen);
    }

    .journal:focus-visible {
      outline: 3px solid var(--marker-blue);
      outline-offset: -4px;
    }

    .journal > h3 {
      color: var(--marker-red);
      font: 1.5rem / var(--rule) var(--font-marker);
    }

    p + h3 {
      margin-top: var(--rule);
    }

    .journal > h4 {
      color: var(--marker-blue);
      font-size: 1.7rem;
      text-decoration: underline 0.07em;
      text-underline-offset: 0.12em;
    }

    ol {
      display: flex;
      flex-wrap: wrap;
      margin: 0;
      padding: 0;
      list-style: none;
      color: var(--marker-blue);
    }

    li:not(:last-child)::after {
      content: '→' / '';
      padding: 0 0.45em;
      color: var(--ink);
    }

    .signed {
      text-align: right;
    }
  `,
})
export class AboutView {
  readonly open = input(true);
  protected readonly about = about;
  protected readonly name = person.name.split(' ')[0];
  private readonly paper = viewChild.required<TwoSides>('paper');
  private readonly journal = viewChild.required<ElementRef<HTMLElement>>('journal');

  constructor() {
    // Turned over, it starts at the top with the keys ready to scroll it.
    afterRenderEffect(() => {
      const turned = this.paper().turned();
      const journal = this.journal().nativeElement;
      journal.scrollTop = 0;
      if (turned) journal.focus({ preventScroll: true });
    });
  }
}
