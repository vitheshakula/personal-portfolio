import { Component } from '@angular/core';

@Component({
  selector: 'app-whiteboard',
  template: `
    <div class="board">
      <h2>RIDEAZE</h2>
      <p class="kind">Personal<br />Project</p>

      <!-- Café racer, side on. -->
      <svg class="bike" viewBox="0 0 440 280" aria-hidden="true">
        <g class="sketch" stroke-width="4">
          <circle cx="104" cy="204" r="54" />
          <circle cx="334" cy="204" r="54" />
          <path
            d="M160 108c22-24 72-30 100-8 8 7 11 16 9 24-26 9-74 12-99 5-8-3-13-12-10-21z"
            class="tank"
          />
          <path d="M160 116c-26-2-46-9-72-8-11 0-16 6-12 14 24 8 58 12 90 10" />
          <path d="M334 204 276 86M342 198 286 84M268 84l30-6" />
          <path d="M272 82c-10-10-22-14-36-12M298 80c-2-6-6-10-12-12" />
          <circle cx="306" cy="98" r="15" />
          <path d="M268 126 214 226h-62l-14-94M110 130l-6 74M104 204l66 8" />
          <path d="M178 150h42l10 58h-60z" />
          <path d="M216 176c28 4 34 34 6 46l-54 12-124 4M44 231l84-3" />
        </g>
        <g class="sketch" stroke-width="2">
          <circle cx="104" cy="204" r="45" />
          <circle cx="334" cy="204" r="45" />
          <circle cx="104" cy="204" r="9" />
          <circle cx="334" cy="204" r="9" />
          <path d="M179 162h43M178 172h46M177 182h49M176 192h51" />
          <path d="M104 159v36M104 213v36M59 204h36M113 204h36M334 159v36M334 213v36M289 204h36M343 204h36" />
          <path d="M8 262c60-5 110 3 180-1s160 3 238-2M30 270l-12 8M90 268l-12 9M330 268l-12 9M390 267l-12 9" />
        </g>
        <g class="note-lines sketch" stroke-width="2">
          <path d="M210 88c2-22 12-36 30-46M340 96c18-8 28-18 34-32M60 152c-16-20-20-36-20-52" />
        </g>
        <g class="labels">
          <text x="244" y="42">tank</text>
          <text x="352" y="58">lights on</text>
          <text x="8" y="92">spring + damper</text>
        </g>
      </svg>

      <!-- A route, and the argument about it. -->
      <svg class="route" viewBox="0 0 250 330" aria-hidden="true">
        <g class="streets sketch" stroke-width="2">
          <path d="M20 40l200 30M14 120l214 24M24 214l200 6M60 14l-14 280M130 20l4 270M196 26l14 260" />
        </g>
        <path class="path sketch" stroke-width="6" d="M50 276c-6-40 2-60 44-60 46 0 42-26 40-74 0-34 30-24 66-20" />
        <path class="path sketch" stroke-width="6" stroke-dasharray="3 14" d="M200 122c14-20 8-44 0-62" />
        <g class="stops sketch" stroke-width="4">
          <circle cx="50" cy="282" r="9" />
          <path d="M198 54c-16-20-12-38 2-38s18 18-2 38z" />
        </g>
        <g class="labels">
          <text x="0" y="256">start</text>
          <text x="98" y="28">there</text>
          <text x="144" y="180">reroute?</text>
          <text x="16" y="164">ping, ping</text>
        </g>
      </svg>

      <p class="slip">
        <i class="magnet" aria-hidden="true"></i>
        From road<br />to code.
      </p>
      <i class="ghost" aria-hidden="true"></i>
    </div>

    <div class="tray" aria-hidden="true">
      <i class="marker"></i><i class="marker"></i><i class="marker"></i><i class="eraser"></i>
    </div>
  `,
  styles: `
    :host {
      container-type: inline-size;
      display: block;
      position: relative;
      padding: 0.75em 0.75em 0.9em;
      border-radius: 0.3em;
      background: linear-gradient(
        175deg,
        var(--metal-light),
        var(--metal) 30%,
        var(--metal) 80%,
        var(--metal-dark)
      );
      box-shadow:
        inset 0 0 0 1px rgb(255 255 255 / 0.25),
        var(--cast);
      transition: box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .board {
      position: relative;
      display: grid;
      overflow: hidden;
      padding: 0.9em 1em 1.1em;
      background:
        linear-gradient(108deg, transparent 18%, rgb(255 255 255 / 0.4) 26% 34%, transparent 46%),
        var(--board);
      box-shadow: inset calc(0.25em * var(--shadow-x)) calc(0.25em * var(--shadow-y))
          calc(0.25em * var(--shadow-blur)) var(--cast-ink);
      transition: background-color 0.8s ease-out;
    }

    h2 {
      position: relative;
      z-index: 1;
      width: fit-content;
      border-bottom: 0.05em solid var(--marker-red);
      border-radius: 0 0 40% 5%;
      color: var(--ink);
      font: 4.6em/0.9 var(--font-marker);
      letter-spacing: 0.03em;
      transform: rotate(-1.4deg);
    }

    /* In the other pen, in the gap beside the name, so nothing else on the board moves. */
    .kind {
      position: absolute;
      z-index: 1;
      left: 9.8em;
      top: 0.6em;
      color: var(--marker-blue);
      font: 1.9em/0.95 var(--font-marker);
      transform: rotate(-3deg);
    }

    svg {
      position: relative;
      z-index: 1;
      width: 100%;
      color: var(--ink);
    }

    .bike {
      margin-top: 0.6em;
    }

    .tank {
      fill: color-mix(in srgb, var(--marker-red) 26%, transparent);
    }

    .streets {
      color: var(--metal);
    }

    .path {
      color: var(--marker-blue);
    }

    .stops {
      color: var(--marker-red);
    }

    .note-lines {
      color: var(--marker-blue);
    }

    .labels {
      fill: var(--marker-blue);
      font: 25px var(--font-pen);
    }

    .route {
      margin-top: 0.5em;
    }

    .slip {
      position: absolute;
      z-index: 2;
      right: 0.8em;
      bottom: 0.7em;
      padding: 1em 0.8em 0.3em;
      background: var(--note-mustard);
      box-shadow: calc(0.2em * var(--shadow-x)) calc(0.2em * var(--shadow-y))
          calc(0.2em * var(--shadow-blur)) var(--cast-ink);
      font: 1.55em/0.95 var(--font-pen);
      transform: rotate(3.5deg);
    }

    .magnet {
      position: absolute;
      left: 50%;
      top: 0.2em;
      width: 0.7em;
      height: 0.7em;
      margin-left: -0.35em;
      border-radius: 50%;
      background: var(--ink);
      box-shadow: calc(0.12em * var(--shadow-x)) calc(0.12em * var(--shadow-y))
          calc(0.12em * var(--shadow-blur)) var(--cast-ink);
    }

    /* Yesterday's diagram, wiped with a sleeve. */
    .ghost {
      position: absolute;
      left: 34%;
      bottom: 4%;
      width: 40%;
      height: 24%;
      border-radius: 50%;
      background: var(--marker-blue);
      opacity: 0.09;
      filter: blur(1.1em);
      transform: rotate(-12deg);
    }

    .tray {
      position: absolute;
      left: 12%;
      right: 20%;
      bottom: -0.35em;
      display: flex;
      align-items: flex-end;
      gap: 0.8em;
      height: 0.85em;
      padding: 0 1em 0.35em;
      border-radius: 0 0 0.25em 0.25em;
      background: linear-gradient(var(--metal-light), var(--metal-dark));
      box-shadow: calc(0.3em * var(--shadow-x)) calc(0.3em * var(--shadow-y))
          calc(0.3em * var(--shadow-blur)) var(--cast-ink);
    }

    .marker {
      width: 5.2em;
      height: 0.62em;
      border-radius: 0.15em 0.3em 0.3em 0.15em;
      background: linear-gradient(90deg, var(--marker-red) 28%, #f1f1ec 28% 92%, var(--marker-red) 92%);
      box-shadow: 0 0.1em 0.1em rgb(var(--shadow) / 0.4);
    }

    .marker:nth-child(2) {
      background: linear-gradient(90deg, #f1f1ec 8%, var(--marker-blue) 8% 34%, #f1f1ec 34%);
    }

    .marker:nth-child(3) {
      width: 4.9em;
      background: linear-gradient(90deg, var(--ink) 30%, #f1f1ec 30% 92%, var(--ink) 92%);
    }

    .eraser {
      width: 4.4em;
      height: 1.25em;
      margin-left: auto;
      border-radius: 0.15em;
      background: linear-gradient(#3a4a5a 62%, #cfcabc 62%);
    }

    /* On the wall it is always 39.5em wide; held close on a phone it is narrower and stacks. */
    @container (min-width: 30em) {
      .board {
        grid-template-columns: 1.62fr 1fr;
        column-gap: 1em;
      }

      .bike {
        align-self: end;
      }

      .route {
        grid-column: 2;
        grid-row: 1 / span 2;
        margin-top: 1.2em;
      }
    }

    @container (max-width: 29.99em) {
      h2 {
        font-size: 4em;
      }

      .route {
        width: 74%;
        margin: 0.4em auto 0;
      }

      .marker:nth-child(3) {
        display: none;
      }

      .tray {
        left: 6%;
        right: 8%;
      }
    }
  `,
})
export class Whiteboard {}
