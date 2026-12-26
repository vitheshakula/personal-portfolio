import { Component } from '@angular/core';

@Component({
  selector: 'app-nursery-papers',
  template: `
    <div class="sketchbook sheet" aria-hidden="true">
      <svg viewBox="0 0 210 270">
        <g class="sketch" stroke-width="2.6">
          <path d="M104 236C98 190 112 150 104 96c-3-22-2-40 4-60" />
          <path d="M104 178c-34 4-62-12-76-42 34-6 64 8 76 42zM28 136c30 10 52 22 76 42" />
          <path d="M107 146c30 0 56-18 66-48-34-2-60 16-66 48zM173 98c-26 14-46 28-66 48" />
          <path d="M104 104C78 100 60 82 56 56c28 2 46 20 48 48zM56 56c16 18 32 32 48 48" />
          <path d="M106 70c16-6 28-22 28-42-18 6-28 22-28 42z" />
          <path d="M104 236c-12 6-22 14-28 24M104 236c2 10 0 18-4 28M104 236c12 4 22 12 30 24" />
          <path d="M44 236c40-5 84 4 124-1" />
        </g>
        <g class="sketch thin" stroke-width="1.4">
          <path d="M52 146l6 10M70 154l5 10M146 112l-1 12M130 124v12M74 74l-2 10" />
          <path d="M150 190c-14-2-24-8-34-16M150 34h-12" />
        </g>
        <text x="152" y="198">node</text>
        <text x="146" y="42">new leaf</text>
        <text x="12" y="256">roots</text>
      </svg>
    </div>

    <div class="stock sheet">
      <i class="pin left-1/2 top-[0.3em] [--pin:#2c5a3a]" aria-hidden="true"></i>
      <h2>Shiv Raj Nursery</h2>
      <p class="sub">Stock sheet</p>
      <ul aria-hidden="true">
        @for (row of rows; track row) {
          <li>
            <span>{{ row }}</span>
            <svg viewBox="0 0 60 18" class="sketch" stroke-width="2">
              <path d="M4 3l-1 12M11 3l-1 12M18 3l-1 12" />
              @if (!$even) {
                <path d="M25 3l-1 12M0 13 30 4" />
              }
              @if ($index < 3) {
                <path d="M42 9l5 6 11-13" class="tick" />
              }
            </svg>
          </li>
        }
      </ul>
      <p class="scribble" aria-hidden="true">water before nine,<br />shade by noon</p>
    </div>

    <!-- Drawn prints, not photographs of the real nursery. -->
    <div class="print print-rows sheet" aria-hidden="true">
      <i class="tape -top-[0.7em] left-[2em] -rotate-[5deg]"></i>
      <svg viewBox="0 0 150 104" preserveAspectRatio="xMidYMid slice">
        <path fill="#b9c8b4" d="M0 0h150v104H0z" />
        <path fill="#8ea88a" d="M0 0h150v30L75 44 0 30z" />
        <path fill="#74876a" d="M0 34 66 44 0 104zM150 34 84 44l66 60z" />
        <path fill="#a98f6b" d="M66 44h18l44 60H22z" />
        @for (plant of bench; track $index) {
          <g [attr.transform]="plant">
            <path fill="#7a4630" d="M-7 0H7L5 11H-5z" />
            <path fill="#2f5a34" d="M0 1C-12-2-14-10-12-17-4-14 0-8 0 1zM0 1C12-2 14-10 12-17 4-14 0-8 0 1z" />
            <path fill="#4d8247" d="M0 0c-7-8-6-18 0-25 6 7 7 17 0 25z" />
          </g>
        }
      </svg>
    </div>

    <div class="print print-pot sheet" aria-hidden="true">
      <i class="pin -top-[0.2em] left-[45%] [--pin:#c98f2c]"></i>
      <svg viewBox="0 0 130 120" preserveAspectRatio="xMidYMid slice">
        <path fill="#d9cba9" d="M0 0h130v120H0z" />
        <path fill="#b59f77" d="M0 88h130v32H0z" />
        <path fill="#8d7a58" d="M44 104c30-6 60-2 80 8H52z" opacity=".5" />
        <path fill="#264a2c" d="M64 74C34 70 18 50 18 26c26 2 44 20 46 48zM66 74c30-4 46-24 46-48-26 2-44 20-46 48z" />
        <path fill="#3e7040" d="M64 74C46 58 42 34 52 12c18 14 22 40 12 62zM66 74c14-14 20-36 12-54-14 12-20 36-12 54z" />
        <path fill="none" stroke="#8fb07c" stroke-width="1.2" d="M64 73C52 56 48 36 52 14M65 73C48 62 32 48 20 28M66 73c16-10 32-26 44-46" />
        <path fill="#a4583a" d="M42 72h46l-6 32H48z" />
        <path fill="#8a462d" d="M39 68h52v8H39z" />
      </svg>
    </div>

    <p class="label" aria-hidden="true">keep in shade</p>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      aspect-ratio: 27 / 29.6;
      container-type: inline-size;
    }

    /* Everything below is a fraction of the bundle's own width. */
    div,
    .label {
      position: absolute;
      font-size: 3.7cqw;
    }

    .sketchbook {
      left: 0;
      top: 1.2em;
      width: 13.4em;
      height: 19em;
      --sheet: var(--paper-aged);
      color: var(--marker-green);
      transform: rotate(-5deg);
    }

    .sketchbook svg {
      width: 100%;
      height: 100%;
    }

    .thin {
      color: var(--ink-soft);
    }

    text {
      fill: var(--ink-soft);
      font: 21px var(--font-pen);
    }

    .stock {
      left: 9.6em;
      top: 6.2em;
      width: 16.33em;
      height: 23.09em;
      padding: 2.6em 1.3em 0 1.6em;
      --crease: linear-gradient(
        93deg,
        transparent 49.4%,
        rgb(var(--shadow) / 0.14) 50%,
        rgb(255 255 255 / 0.4) 50.5%,
        transparent 52%
      );
      transform: rotate(1.8deg);
    }

    h2 {
      font: 700 1.36em/1.1 var(--font-type);
      letter-spacing: -0.045em;
      white-space: nowrap;
      color: var(--marker-green);
    }

    .sub {
      padding-bottom: 0.4em;
      border-bottom: 2px solid var(--ink);
      font: max(var(--least), 1em) var(--font-type);
    }

    li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 2.3em;
      border-bottom: 1px solid color-mix(in srgb, var(--ink) 28%, transparent);
      font: 1em var(--font-type);
    }

    li svg {
      width: 4em;
      color: var(--marker-blue);
    }

    .tick {
      color: var(--marker-red);
      stroke: var(--marker-red);
    }

    .scribble {
      margin: 0.5em 0 0 0.6em;
      color: var(--marker-blue);
      font: 1.6em/0.9 var(--font-pen);
      transform: rotate(-3deg);
    }

    .print {
      padding: 0.55em 0.55em 1.3em;
    }

    .print > svg {
      width: 100%;
      height: 100%;
    }

    /* Old prints yellow, and dim with the room. */
    .print > svg {
      filter: brightness(calc(1 - 0.26 * var(--night))) saturate(calc(1 - 0.15 * var(--night)));
    }

    .print-rows {
      left: 14.9em;
      top: -0.8em;
      width: 11.7em;
      height: 8em;
      transform: rotate(5deg);
    }

    .print-pot {
      left: 0;
      top: 18.4em;
      width: 8.6em;
      height: 10.4em;
      transform: rotate(-7deg);
    }

    .label {
      left: 60%;
      top: 90%;
      padding: 0.2em 0.9em 0.1em 1.8em;
      border-radius: 1em 0.15em 0.15em 1em;
      background: radial-gradient(circle at 0.9em 50%, var(--ink) 0.2em, transparent 0.22em)
        var(--note-sage);
      box-shadow: calc(0.2em * var(--shadow-x)) calc(0.2em * var(--shadow-y))
          calc(0.2em * var(--shadow-blur)) var(--cast-ink);
      font: 5.6cqw/1.15 var(--font-pen);
      white-space: nowrap;
      transform: rotate(-4deg);
    }
  `,
})
export class NurseryPapers {
  // Categories only. Real stock and quantities are not known, so none are shown.
  protected readonly rows = ['Flowering', 'Foliage', 'Herbs', 'Saplings', 'Pots & soil'];

  protected readonly bench = [
    'translate(34 50) scale(.6)',
    'translate(114 50) scale(.6)',
    'translate(22 66) scale(.95)',
    'translate(127 66) scale(.95)',
    'translate(8 90) scale(1.5)',
    'translate(142 90) scale(1.5)',
  ];
}
