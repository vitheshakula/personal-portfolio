import { Component, input } from '@angular/core';
import { toolbox } from '../content';
import { Pages } from './pages';

/** The notes sorted into piles, each skill with the project that shows it. No scores. */
@Component({
  selector: 'app-skills-view',
  imports: [Pages],
  template: `
    <app-pages bare [open]="open()">
      <div class="leaf sheet head">
        <h2>Skills</h2>
        <p>Each one is in a project of mine, named under it. Work for employers is on the badge.</p>
      </div>

      <div class="piles gap" data-split>
        @for (pile of toolbox; track pile.group) {
          <section>
            <h3>{{ pile.group }}</h3>
            <ul>
              @for (skill of pile.skills; track skill.name) {
                <li>
                  <strong>{{ skill.name }}</strong>
                  <span>{{ skill.used }}</span>
                </li>
              }
            </ul>
          </section>
        }
      </div>
    </app-pages>
  `,
  styles: `
    :host {
      display: block;
      --pad: 0px;
    }

    .head {
      padding-block: 1rem;
    }

    h2 {
      color: var(--marker-red);
      font: 1.9rem/1.2 var(--font-marker);
    }

    /* Columns, so notes of different heights sit close like stuck paper, not a card grid. */
    .piles {
      width: min(100% - 1rem, 44rem);
      margin: 0 auto;
      columns: 15rem;
      column-gap: 1.2rem;
    }

    section {
      break-inside: avoid;
      margin-bottom: 1.2rem;
      padding: 1rem 1.1rem 1.2rem;
      border-bottom-right-radius: 2em 0.4em;
      background: linear-gradient(rgb(var(--shadow) / 0.1), transparent 2.5em), var(--note);
      box-shadow: 0 0.4em 0.9em rgb(0 0 0 / 0.4);
      color: var(--ink);
      font-family: var(--font-print);
      transform: rotate(-0.8deg);
    }

    section:nth-child(4n + 1) { --note: var(--note-mustard); }
    section:nth-child(4n + 2) { --note: var(--note-sage); transform: rotate(0.9deg); }
    section:nth-child(4n + 3) { --note: var(--note-sky); }
    section:nth-child(4n) { --note: var(--note-clay); transform: rotate(0.6deg); }

    h3 {
      margin-bottom: 0.3em;
      font: 1.6rem/1.1 var(--font-pen);
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      padding: 0.35em 0;
      border-top: 1px solid color-mix(in srgb, var(--ink) 30%, transparent);
      line-height: 1.3;
    }

    strong,
    span {
      display: block;
    }

    span {
      font-size: 0.875rem;
    }
  `,
})
export class SkillsView {
  readonly open = input(true);
  protected readonly toolbox = toolbox;
}
