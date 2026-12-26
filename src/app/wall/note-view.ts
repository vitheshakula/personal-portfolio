import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Note, reading } from '../content';
import { NOTE_PAPER } from './objects/sticky-notes';
import { TwoSides } from './two-sides';

/** One sticky note, taken off the wall. It turns over; some backs are bare. */
@Component({
  selector: 'app-note-view',
  imports: [NgTemplateOutlet, TwoSides],
  host: { '[style.--note]': 'colour()' },
  template: `
    <app-two-sides class="note" [name]="note().title + ' note'" [open]="open()" [blank]="note().back === null">
      <ng-container ngProjectAs="[front]" [ngTemplateOutlet]="front" />
      <section back class="face reverse">
        @if (note().back; as back) {
          <p class="words">{{ back.words }}</p>
        }
      </section>
    </app-two-sides>

    <ng-template #front>
      <section class="face">
        <h2>{{ note().title }}</h2>
        @if (note().unchecked) {
          <p class="stamp-draft">Pay per use, so be careful</p>
        }
        @if (lines(); as lines) {
          <dl>
            @for (line of lines; track line.label) {
              <div>
                <dt>{{ line.label }}</dt>
                @if (line.text) {
                  <dd>{{ line.text }}</dd>
                }
              </div>
            }
          </dl>
        } @else {
          <ul>
            @for (book of reading; track book.title) {
              <li>
                <svg class="sketch" viewBox="0 0 40 36" aria-hidden="true">
                  <path d="M5 8l24-1 1 24-24 1z" />
                  @if (book.status === 'finished') {
                    <path class="mark" d="M10 18l8 9L36 3" />
                  } @else if (book.status === 'to read') {
                    <path class="mark" d="M11 20h13M19 14l6 6-6 6" />
                  }
                </svg>
                <span>{{ book.title }}<span class="sr-only">: {{ states[book.status] }}</span></span>
              </li>
            }
          </ul>
          <p class="key">tick = finished, arrow = to be read, empty = not noted yet</p>
        }
      </section>
    </ng-template>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      padding: 0.6rem 0 1.2rem;
      /* The fullest note sets this: it still fits a 320 by 568 window. */
      font-size: clamp(1.1rem, min(5.4vw, 2.75dvh), 1.4rem);
    }

    .note {
      display: grid;
      width: min(27rem, 100vw - 2.5rem);
      min-height: min(27rem, 100vw - 2.5rem);
    }

    .face {
      padding: 1.9em clamp(1.1rem, 6vw, 1.9rem) 1.2em;
      border-bottom-right-radius: 3.4rem 0.5rem;
      /* The gummed strip along the top holds flat; the foot lifts and catches the light. */
      background:
        linear-gradient(rgb(var(--shadow) / 0.12), transparent 14%),
        linear-gradient(315deg, rgb(255 250 230 / 0.35), transparent 24%),
        url('/textures/paper.svg'),
        var(--note);
      background-blend-mode: normal, normal, multiply, normal;
      box-shadow:
        0 1px 2px rgb(0 0 0 / 0.3),
        0 1.1rem 1.6rem -0.5rem rgb(0 0 0 / 0.45);
      color: var(--ink);
      font: 1em/1.15 var(--font-pen);
    }

    /* The reverse, with the band of glue across it. */
    .reverse {
      display: grid;
      align-content: center;
      border-radius: 0 0 0 3.4rem / 0 0 0 0.5rem;
      background:
        linear-gradient(rgb(255 255 255 / 0.2) 0 3.4rem, rgb(var(--shadow) / 0.1) 3.4rem, transparent 3.7rem),
        linear-gradient(45deg, rgb(var(--shadow) / 0.12), transparent 30%),
        url('/textures/paper.svg'),
        color-mix(in srgb, var(--note), white 9%);
      background-blend-mode: normal, normal, multiply, normal;
    }

    h2 {
      margin-bottom: 0.25em;
      font: 1.45em/1 var(--font-marker);
    }

    /* The stamp's red needs paper behind it to be read on this colour. */
    .stamp-draft {
      background: var(--paper);
    }

    dl {
      display: grid;
      gap: 0.35em;
      margin: 0.5em 0 0;
    }

    dt {
      font-size: 1.07em;
      text-decoration: underline 0.05em;
      text-underline-offset: 0.12em;
    }

    div > dt:only-child {
      text-decoration: none;
    }

    dd {
      margin: 0;
    }

    .words {
      font: 1.9em/1.05 var(--font-pen);
      text-align: center;
      text-wrap: balance;
      transform: rotate(-2deg);
    }

    ul {
      display: grid;
      gap: 0.5em;
      margin: 0.5em 0 0.9em;
    }

    li {
      display: flex;
      align-items: center;
      gap: 0.4em;
      font-size: 1.2em;
    }

    li svg {
      flex: none;
      width: 1em;
      stroke-width: 3;
    }

    .mark {
      stroke: var(--marker-red);
      stroke-width: 4.5;
    }

    .key {
      font-size: 0.9em;
    }
  `,
})
export class NoteView {
  readonly note = input.required<Note>();
  readonly open = input(true);

  protected readonly reading = reading;
  protected readonly states = { finished: 'finished', 'to read': 'to be read', unknown: 'not noted yet' };

  protected readonly lines = computed(() => {
    const front = this.note().front;
    return front === 'reading' ? null : front;
  });

  protected readonly colour = computed(() => NOTE_PAPER[this.note().path].colour);
}
