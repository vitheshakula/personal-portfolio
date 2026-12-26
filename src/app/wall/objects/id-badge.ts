import { Component } from '@angular/core';
import { headlineJobs, person } from '../../content';

/** A prop, on purpose: initials for a photo, no logo, no number, and it says so. */
@Component({
  selector: 'app-id-badge',
  template: `
    <svg class="lanyard" viewBox="0 0 120 170" aria-hidden="true">
      <path class="strap under" d="M66 10c10 40 6 84-5 122" />
      <path class="strap" d="M54 10c-8 38 0 80 6 122" />
      <circle cx="59" cy="9" r="7" class="hook" />
      <path class="hook" d="M46 126h28v14H46z" />
      <path class="ring" d="M60 140v10m-7 6a7 7 0 1 1 14 0v12H53z" />
    </svg>

    <div class="body">
      <i class="slot" aria-hidden="true"></i>
      <svg class="initials sketch" viewBox="0 0 120 92" stroke-width="7" aria-hidden="true">
        <path d="M14 18l20 56 22-58M62 76 84 16l22 58M70 56l30-3" />
        <path stroke-width="2.5" d="M10 86c36-5 66 1 102-3" />
      </svg>
      <h2>{{ person.name }}</h2>
      @for (job of jobs; track job.company) {
        <p [class.current]="job.current">
          {{ job.current ? '' : 'Before: ' }}{{ job.role }}
          <strong>{{ job.company }}</strong>
        </p>
      }
      <small><span class="long">Portfolio </span>prop<span class="long">, not a company ID</span></small>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }

    .lanyard {
      position: absolute;
      left: 50%;
      top: -5.8em;
      width: 5em;
      margin-left: -2.5em;
      filter: drop-shadow(calc(0.35em * var(--shadow-x)) calc(0.35em * var(--shadow-y))
          calc(0.35em * var(--shadow-blur) * 0.6) var(--cast-ink));
    }

    .strap {
      fill: none;
      stroke: var(--lanyard);
      stroke-width: 11;
    }

    .under {
      stroke: color-mix(in srgb, var(--lanyard) 72%, black);
    }

    .hook {
      fill: var(--metal);
      stroke: var(--metal-dark);
      stroke-width: 1.5;
    }

    .ring {
      fill: none;
      stroke: var(--metal-dark);
      stroke-width: 4;
    }

    .body {
      position: relative;
      box-sizing: border-box;
      aspect-ratio: 54 / 86;
      padding: 1.6em 0.3em 0.4em;
      border-radius: 0.8em;
      background:
        linear-gradient(var(--lanyard) 0 5.6em, transparent 5.6em),
        var(--paper);
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 0.35),
        var(--cast);
      font-family: var(--font-print);
      text-align: center;
      transition: box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .slot {
      position: absolute;
      left: 50%;
      top: 0.5em;
      width: 2.6em;
      height: 0.6em;
      margin-left: -1.3em;
      border-radius: 1em;
      background: rgb(0 0 0 / 0.5);
    }

    .initials {
      width: 4.7em;
      margin: 0 auto;
      color: #f1e6cc;
    }

    h2 {
      margin-top: 0.5em;
      font-size: 1.3em;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    p {
      margin-top: 0.25em;
      letter-spacing: -0.015em;
      font-size: max(var(--least), 0.92em);
      line-height: 1.2;
      text-wrap: balance;
      color: var(--ink-soft);
    }

    .current {
      color: var(--ink);
    }

    strong {
      white-space: nowrap;
      font-weight: 750;
      color: var(--ink);
    }

    small {
      display: block;
      margin: 0.35em 0.4em 0;
      padding-top: 0.25em;
      border-top: 1px dashed var(--ink-soft);
      font-size: max(var(--least), 0.78em);
      line-height: 1.15;
      text-wrap: balance;
      color: var(--ink-soft);
    }

    /* On the wall it is 54mm wide: who it is, and that it is a prop. */
    :host-context(article) p,
    :host-context(article) .long {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    :host-context(article) h2 {
      font-size: 1.75em;
      line-height: 1;
    }

    :host-context(article) small {
      margin-top: 0.5em;
      font-size: 1.35em;
    }
  `,
})
export class IdBadge {
  protected readonly person = person;
  protected readonly jobs = headlineJobs;
}
