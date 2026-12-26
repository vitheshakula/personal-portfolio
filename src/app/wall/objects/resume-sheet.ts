import { Component } from '@angular/core';
import { headlineJobs, resume } from '../../content';

@Component({
  selector: 'app-resume-sheet',
  template: `
    <!-- Bulldog clip -->
    <svg class="clip" viewBox="0 0 90 70" aria-hidden="true">
      <path class="wire" d="M33 34V16a12 12 0 0 1 24 0v18" />
      <path class="jaw" d="M12 32h66l8 30H4z" />
      <path class="shine" d="M15 37h60" />
      <circle cx="45" cy="7" r="4.5" class="nail" />
    </svg>

    <h2>{{ resume.name }}</h2>
    <p class="title">{{ resume.title }}</p>

    <h3>Experience</h3>
    @for (job of jobs; track job.company) {
      <p>
        <strong>{{ job.role }}</strong
        ><br />{{ job.company }}
      </p>
    }

    <h3>Projects</h3>
    @for (project of resume.projects; track project.name) {
      <p>
        <strong>{{ project.name }}</strong>
      </p>
    }

    <h3>Skills</h3>
    <p>{{ practised }}</p>

    @if (!resume.pdf) {
      <span class="pencil" aria-hidden="true">full copy to follow</span>
    }
  `,
  host: { class: 'sheet' },
  styles: `
    :host {
      /* Folded in half once, to fit a bag. */
      --crease: linear-gradient(
        transparent 49.6%,
        rgb(var(--shadow) / 0.16) 50%,
        rgb(255 255 255 / 0.5) 50.3%,
        transparent 51.5%
      );
      display: block;
      position: relative;
      aspect-ratio: 210 / 297;
      padding: 2.5em 1.6em 0.5em;
      font-family: var(--font-print);
      color: var(--ink);
    }

    .clip {
      position: absolute;
      top: -2.1em;
      left: 50%;
      width: 5.4em;
      margin-left: -2.7em;
      filter: drop-shadow(calc(0.3em * var(--shadow-x)) calc(0.3em * var(--shadow-y))
          calc(0.3em * var(--shadow-blur) * 0.6) var(--cast-ink));
    }

    .wire {
      fill: none;
      stroke: var(--metal);
      stroke-width: 4;
    }

    .jaw {
      fill: #25272a;
    }

    .shine {
      stroke: #6a6f74;
      stroke-width: 2;
    }

    .nail {
      fill: var(--metal-dark);
    }

    h2 {
      font-size: 2em;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.03em;
    }

    .title {
      margin-top: 0.25em;
      font-size: 1.1em;
      color: var(--ink-soft);
    }

    h3 {
      margin: 0.7em 0 0.2em;
      padding-top: 0.4em;
      border-top: 1.5px solid var(--ink);
      font-size: max(var(--least), 0.95em);
      font-weight: 700;
    }

    p {
      font-size: max(var(--least), 0.94em);
      line-height: 1.25;
    }

    p + p {
      margin-top: 0.25em;
    }

    .pencil {
      display: block;
      margin: 0.2em -0.4em 0 0;
      color: var(--ink-soft);
      font: 1.4em/1 var(--font-pen);
      text-align: right;
      transform: rotate(-3deg);
    }
  `,
})
export class ResumeSheet {
  protected readonly resume = resume;
  protected readonly jobs = headlineJobs;
  protected readonly practised = resume.skills
    .filter((skill) => skill.practised)
    .map((skill) => skill.name)
    .join(', ');
}
