import { Component } from '@angular/core';
import { contact, resume, toolbox } from '../content';

/** The pinned sheet, unfolded: the same facts, in the same order, as the PDF. */
@Component({
  selector: 'app-resume-view',
  template: `
    @if (pdf) {
      <a class="download" [href]="pdf" download>Download PDF</a>
    } @else {
      <button type="button" class="download" disabled>Download PDF</button>
    }

    <div class="leaf sheet">
      <h2>{{ resume.name }}</h2>
      <p class="title">{{ resume.title }}</p>
      <p class="links">
        <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
        <a [href]="contact.github" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a [href]="contact.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </p>

      <h3>Professional summary</h3>
      <p>{{ resume.summary }}</p>

      <h3>Experience</h3>
      @for (job of resume.experience; track job.role) {
        <h4>{{ job.role }}</h4>
        <p class="meta">{{ job.employer }} · {{ job.dates }}</p>
        <ul>
          @for (item of job.highlights; track item) {
            <li>{{ item }}</li>
          }
        </ul>
      }

      <h3>Personal projects</h3>
      @for (project of resume.projects; track project.name) {
        <h4>{{ project.role ? project.role + ' — ' + project.name : project.name }}</h4>
        <p>{{ project.line }}</p>
        @if (project.honour) {
          <p>{{ project.honour }}</p>
        }
        <p class="meta">{{ project.tools }}</p>
      }

      <h3>Technical skills</h3>
      <p>Used in projects, including those above and this portfolio.</p>
      @for (group of groups; track group.group) {
        <p><strong>{{ group.group }}:</strong> {{ group.names }}</p>
      }

      <h3>Education</h3>
      @for (school of resume.education; track school.institution) {
        <p><strong>{{ school.qualification }}</strong>, {{ school.institution }} · {{ school.score }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      padding-bottom: 12px;
    }

    /* Beside Put it back, which close-up.ts sets 8px above this. */
    .download {
      position: absolute;
      left: 0;
      bottom: calc(100% + 8px);
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0 1em;
      background: var(--tape);
      color: var(--ink);
      font: 1.4rem/1 var(--font-pen);
    }

    .download:disabled {
      background: #6f685c;
      color: #d9d2c3;
      text-decoration: line-through;
      cursor: not-allowed;
    }

    a:focus-visible {
      outline: 3px solid var(--marker-blue);
      outline-offset: 2px;
    }

    h2 {
      margin-top: 0.3em;
      font-size: 2.1rem;
      font-weight: 800;
      line-height: 1.1;
    }

    .title {
      font-size: 1.15rem;
    }

    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1.2em;
    }

    .links a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      text-decoration: underline;
      overflow-wrap: anywhere;
    }

    h3 {
      margin: 1.2em 0 0.4em;
      padding-bottom: 0.15em;
      border-bottom: 2px solid var(--ink);
      font-size: 1.1rem;
      font-weight: 700;
    }

    h4 {
      margin-top: 0.7em;
      font-weight: 700;
    }

    .meta {
      font: 0.9rem/1.5 var(--font-type);
    }

    ul {
      margin: 0.2em 0 0;
      padding-left: 1.2em;
      list-style: disc;
    }
  `,
})
export class ResumeView {
  protected readonly resume = resume;
  protected readonly pdf = resume.approved ? resume.pdf : null;
  protected readonly contact = contact;
  protected readonly groups = toolbox.map(({ group, skills }) => ({
    group,
    names: skills.map((skill) => skill.name).join(', '),
  }));
}
