import { Component } from '@angular/core';
import { resume } from '../content';
import { IdBadge } from './objects/id-badge';

/** The badge, and behind it the file: each role on a line through time, newest first. */
@Component({
  selector: 'app-experience-dossier',
  imports: [IdBadge],
  template: `
    <app-id-badge />

    <div class="leaf sheet">
      <i class="tape -top-[0.7em] right-[10%] rotate-[3deg]" aria-hidden="true"></i>
      <h2>Experience</h2>
      <ol>
        @for (job of resume.experience; track job.role) {
          <li [class.current]="job.current">
            <p class="dates">{{ job.dates }}</p>
            <h3>{{ job.role }}</h3>
            <p class="employer">{{ job.employer }}</p>
            <ul>
              @for (item of job.highlights; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          </li>
        }
      </ol>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-bottom: 12px;
    }

    app-id-badge {
      width: 11.4em;
      margin: 5.6em auto 1.6em;
    }

    .leaf {
      --sheet: var(--paper-aged);
    }

    h2 {
      margin: 0 0 0.4em;
      color: var(--marker-blue);
      font: 1.9rem/1 var(--font-marker);
    }

    ol {
      margin: 1.4em 0 0;
      padding: 0;
      list-style: none;
    }

    /* The line, with a pin where each role begins. */
    ol > li {
      position: relative;
      padding: 0 0 1.6em 1.8em;
      border-left: 2px solid color-mix(in srgb, var(--ink) 45%, transparent);
      margin-left: 0.4em;
    }

    ol > li:last-child {
      padding-bottom: 0;
    }

    ol > li::before {
      content: '';
      position: absolute;
      left: -0.55em;
      top: 0.3em;
      width: 0.9em;
      height: 0.9em;
      border: 2px solid var(--ink);
      border-radius: 50%;
      background: var(--paper);
    }

    ol > li.current::before {
      background: var(--marker-red);
    }

    .dates {
      font: 0.95rem/1.4 var(--font-type);
    }

    h3 {
      font-size: 1.3rem;
      font-weight: 750;
      line-height: 1.25;
    }

    .employer {
      font-weight: 600;
    }

    ul {
      margin: 0.4em 0 0;
      padding-left: 1.2em;
      list-style: disc;
    }
  `,
})
export class ExperienceDossier {
  protected readonly resume = resume;
}
