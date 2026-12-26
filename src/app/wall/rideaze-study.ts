import { Component } from '@angular/core';
import { rideaze } from '../content';
import { Whiteboard } from './objects/whiteboard';

/** The Rideaze whiteboard, stepped up to: the same board, with the project pinned up under it. */
@Component({
  selector: 'app-rideaze-study',
  imports: [Whiteboard],
  template: `
    <app-whiteboard />

    <div class="dossier sheet">
      <p class="lede">{{ study.intro }}</p>

      <h3>The problem</h3>
      <p>{{ study.problem }}</p>

      <h3>What it does</h3>
      <ul class="features">
        @for (feature of study.features; track feature) {
          <li>{{ feature }}</li>
        }
      </ul>

      <h3>How it is put together</h3>
      <p>{{ study.approach }}</p>
      <dl>
        @for (row of study.stack; track row.part) {
          <dt>{{ row.part }}</dt>
          <dd>
            @for (name of row.with; track name) {
              <span>{{ name }}</span>
            }
          </dd>
        }
      </dl>

      <h3>Screens</h3>
      <div class="shots">
        @for (shot of study.shots; track shot.shows) {
          <figure>
            <img [src]="shot.src" [alt]="'Rideaze: ' + shot.shows" width="800" height="1667" loading="lazy" />
            <figcaption>{{ shot.shows }}</figcaption>
          </figure>
        }
      </div>

      <h3>Recognition</h3>
      <p class="stamp">{{ study.achievement }}</p>

      <h3>Where it stands</h3>
      <p>{{ study.status }}</p>
    </div>
  `,
  styles: `
    :host {
      container-type: inline-size;
      display: block;
      --lift: 0;
      --cast: 0 0.4em 1.1em rgb(0 0 0 / 0.4);
      padding-bottom: 8px;
    }

    /* The board as it hangs on the wall, only nearer, and never so tall it hides what follows. */
    app-whiteboard {
      width: min(100%, 90dvh);
      margin: 0 auto 1.6rem;
      font-size: calc(min(100cqw, 90dvh) / 39.5);
    }

    .dossier {
      position: relative;
      padding: clamp(1.1rem, 5cqw, 3rem);
      color: var(--ink);
      font: 1.0625rem/1.55 var(--font-print);
    }

    /* No torn edge: it cannot be seen on a sheet this tall, and filtering one lengthens frames. */
    .dossier::before {
      filter: none;
    }

    p {
      max-width: 62ch;
    }

    .lede {
      font-size: 1.3em;
      line-height: 1.4;
      text-wrap: pretty;
    }

    h3 {
      margin: 1.7em 0 0.35em;
      color: var(--marker-red);
      font: 1.75rem/1 var(--font-marker);
    }

    .features {
      columns: 2 16rem;
      column-gap: 2rem;
      list-style: none;
      padding: 0;
    }

    .features li {
      position: relative;
      break-inside: avoid;
      padding: 0.15em 0 0.15em 1.3em;
    }

    .features li::before {
      content: '→';
      position: absolute;
      left: 0;
      color: var(--marker-blue);
    }

    dl {
      display: grid;
      grid-template-columns: minmax(0, max-content) 1fr;
      margin-top: 0.9em;
      font: 0.95rem/1.4 var(--font-type);
    }

    dt,
    dd {
      margin: 0;
      padding: 0.55em 0;
      border-top: 1px dashed rgb(var(--shadow) / 0.35);
    }

    dt {
      padding-right: 1.2em;
      color: var(--marker-blue);
      font-weight: 700;
    }

    dd {
      display: flex;
      flex-wrap: wrap;
      gap: 0.2em 1.1em;
    }

    .shots {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
      justify-items: center;
      gap: 1.4rem 1rem;
      margin-top: 0.8em;
    }

    figure {
      max-width: 19rem;
      margin: 0;
      padding: 0.5rem 0.5rem 0.2rem;
      background: #fdfbf5;
      color: #26231e;
      box-shadow: 0 2px 7px rgb(0 0 0 / 0.25);
      transform: rotate(-1.2deg);
    }

    figure:nth-child(2) {
      transform: rotate(1deg);
    }

    img {
      width: 100%;
      height: auto;
    }

    figcaption {
      font: 1.3rem/1.6 var(--font-pen);
      text-align: center;
    }

    .stamp {
      width: fit-content;
      padding: 0.7em 1.1em;
      border: 3px double var(--marker-red);
      color: var(--marker-red);
      font-weight: 700;
      transform: rotate(-0.8deg);
    }
  `,
})
export class RideazeStudy {
  protected readonly study = rideaze;
}
