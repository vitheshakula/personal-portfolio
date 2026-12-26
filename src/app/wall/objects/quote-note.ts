import { Component } from '@angular/core';
import { person, quote } from '../../content';

@Component({
  selector: 'app-quote-note',
  template: `
    <i class="pin -top-[0.2em] left-[47%]" aria-hidden="true"></i>
    <blockquote>
      @for (line of quote; track line) {
        <p>{{ line }}</p>
      }
    </blockquote>
    <p class="signed">— {{ person.name }}</p>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      padding: 1.9em 1.1em 1em 1.3em;
      /* Held by one pin, so the lower corner lifts away. */
      border-bottom-right-radius: 3.4em 0.5em;
      background:
        linear-gradient(rgb(var(--shadow) / 0.13), transparent 16%),
        linear-gradient(315deg, rgb(255 250 225 / 0.4), transparent 26%),
        var(--note-mustard);
      box-shadow:
        0 0.06em 0.1em rgb(var(--shadow) / 0.3),
        calc(0.6em * var(--shadow-x)) calc(0.6em * var(--shadow-y))
          calc(0.6em * var(--shadow-blur)) -0.1em var(--cast-ink);
      color: var(--ink);
      transition: background-color 0.8s ease-out;
    }

    blockquote p {
      font: 2em/0.98 var(--font-pen);
      text-wrap: balance;
    }

    blockquote p + p {
      margin-top: 0.2em;
    }

    .signed {
      margin: 0.4em 0.3em 0 0;
      font: 1.65em/1 var(--font-pen);
      text-align: right;
      transform: rotate(-3deg);
    }
  `,
})
export class QuoteNote {
  protected readonly person = person;
  protected readonly quote = quote;
}
