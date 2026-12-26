import { Component, computed, inject } from '@angular/core';
import { DayNight } from '../../day-night';

/**
 * The desk the wall stands behind. Its lamp and the light strip along its back edge are two of
 * the room's light sources: here they glow on the bare wall and the wood, and `.light` in
 * wall.css lifts the papers near them. Each thing is placed by --x (from the middle) and --b
 * (from the bottom). The lamp and clock are pictures, made by scripts/render-desk.mjs. The card and the manuscript lie on it but belong to the wall (wall.html).
 */
@Component({
  selector: 'app-desk',
  template: `
    <i class="glow strip-glow" aria-hidden="true"></i>
    <i class="glow lamp-glow" aria-hidden="true"></i>

    <div class="top" aria-hidden="true">
      <i class="pool"></i><i class="spill"></i>
      <!-- Years of use: a mug, a few scratches, a dent. -->
      <svg class="wear" viewBox="0 0 400 40">
        <ellipse cx="222" cy="22" rx="17" ry="7.500" />
        <path d="M206 25c-5-8 10-13 20-12M40 28l46-3M122 12l22 2M338 30l30-2M160 34l12-1M310 9l8 1" />
      </svg>
    </div>
    <i class="front" aria-hidden="true"></i>

    <!-- The spines are plain designs of our own, not the publishers'. Left ends show: they sit to the right. -->
    <svg class="thing books" viewBox="0 0 220 100" aria-hidden="true">
      <defs>
        <linearGradient id="spine" x2="0" y2="1">
          <stop stop-color="#fff" stop-opacity=".2" />
          <stop offset=".22" stop-color="#fff" stop-opacity=".07" />
          <stop offset=".6" stop-opacity=".04" />
          <stop offset="1" stop-opacity=".42" />
        </linearGradient>
        <pattern id="leaves" width="3" height="2" patternUnits="userSpaceOnUse">
          <path fill="#e2d6bb" d="M0 0h3v2H0z" />
          <path stroke="#9d8f70" stroke-width=".5" d="M0 .5h3" />
        </pattern>
      </defs>
      <ellipse class="cast" cx="112" cy="95" rx="108" ry="5" />

      <g class="book">
        <path fill="#46211f" d="M2 57l10 6v32L2 89z" />
        <path fill="url(#leaves)" d="M3 60l9 5.500v27L3 87z" />
        <path fill="#5d2c29" d="M2 57h196l12 6H12z" />
        <path fill="#4a2220" d="M12 63h198v32H12z" />
        <path class="gilt" d="M24 63v32M28 63v32M194 63v32M198 63v32" />
        <text class="serif" x="111" y="83.500" textLength="146" fill="#f0d8a2">CRIME AND PUNISHMENT</text>
        <path fill="url(#spine)" d="M12 63h198v32H12z" />
      </g>
      <g class="book">
        <path fill="#17202c" d="M18 32l9 5v26l-9-5z" />
        <path fill="url(#leaves)" d="M19 34.500l8 4.500v21.500l-8-4z" />
        <path fill="#2c3a4c" d="M18 32h170l12 5H27z" />
        <path fill="#25313f" d="M27 37h173v26H27z" />
        <circle cx="42" cy="50" r="5.500" fill="#c98a3a" />
        <path stroke="#c98a3a" stroke-width="1" d="M52 50h9M185 37v26" />
        <text class="sans" x="122" y="54.200" textLength="112" fill="#dcd6c6">PROJECT HAIL MARY</text>
        <path fill="url(#spine)" d="M27 37h173v26H27z" />
      </g>
      <g class="book">
        <path fill="#8d7d5c" d="M9 13l9 5v19l-9-5z" />
        <path fill="url(#leaves)" d="M10 15.500l8 4.500v14.500l-8-4z" />
        <path fill="#e0d4b4" d="M9 13h156l11 5H18z" />
        <path fill="#d6c8a4" d="M18 18h158v19H18z" />
        <path stroke="#3a342a" stroke-width="1.400" stroke-dasharray="9 6" d="M112 27.500h56" />
        <text class="sans" x="62" y="31.400" textLength="68" fill="#1e1a14">THE DRIVE</text>
        <path fill="url(#spine)" d="M18 18h158v19H18z" />
      </g>
    </svg>

    <!-- The clock is turned a little, so its dial is drawn through the same turn (the matrix). -->
    <svg class="thing clock" viewBox="0 0 120 132" role="img" [attr.aria-label]="time()">
      <ellipse class="cast" cx="60" cy="125" rx="44" ry="4" />
      <ellipse class="touch" cx="23" cy="127.500" rx="6" ry="1.600" />
      <ellipse class="touch" cx="97" cy="127.500" rx="6" ry="1.600" />
      <image class="metal" href="/images/desk/clock.webp" width="120" height="132" />
      <g transform="matrix(.971 .058 -.029 .991 58.200 61.900)">
        <circle class="face" r="45" />
        <circle class="minutes" r="42" pathLength="60" />
        <circle class="hours" r="41" pathLength="60" />
        <g class="numerals">
          @for (n of numerals; track n.hour) {
            <text [attr.x]="n.x" [attr.y]="n.y">{{ n.hour }}</text>
          }
        </g>
        <g class="shade">
          <path class="hand hour" d="M-2 8-1.700-20 0-25 1.700-20 2 8z" />
          <path class="hand" d="M-1.400 11-1-35 0-39.500 1-35 1.400 11z" />
        </g>
        <path class="hand hour" d="M-2 8-1.700-20 0-25 1.700-20 2 8z" />
        <path class="hand" d="M-1.400 11-1-35 0-39.500 1-35 1.400 11z" />
        <circle r="3.200" fill="#5d4c30" />
        <circle r="2.500" fill="#a48a5a" />
        <circle cx="-.7" cy="-.8" r="1" fill="#e9dab6" />
      </g>
      <image href="/images/desk/clock-glass.webp" width="120" height="132" />
    </svg>

    <div class="thing lamp">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <path class="flex" d="M30 224C8 230-10 223-60 228" />
        <ellipse class="cast" cx="76" cy="227" rx="54" ry="9" />
        <ellipse class="touch" cx="72" cy="223" rx="46" ry="11" />
        <image class="metal" href="/images/desk/lamp.webp" width="240" height="240" />
        <image class="lit" href="/images/desk/lamp-on.webp" width="240" height="240" />
      </svg>
      <button type="button" aria-label="Desk lamp" [attr.aria-pressed]="light.lampOn()" (click)="light.switchLamp()"></button>
    </div>
  `,
  styles: `
    :host {
      --wood-top: 86;
      --lamp-w: 88;
      --front: calc(13 * var(--u));
      position: absolute;
      bottom: 0;
      width: 100cqw;
      left: 50%;
      height: calc(var(--wood-top) * var(--u));
      transform: translateX(-50%);
      font-size: calc(10 * var(--u));
    }

    /* The wood, seen from a little above: darkest where the wall stands on it. */
    .top {
      position: absolute;
      inset: 0 0 var(--front);
      overflow: hidden;
      background:
        linear-gradient(rgb(var(--shadow) / 0.5), rgb(var(--shadow) / 0.14) 14%, transparent 42%),
        radial-gradient(ellipse 60% 120% at calc(var(--light-x) * 1%) 60%, rgb(255 244 224 / 0.2), transparent),
        url('/textures/wood.svg') 0 0 / calc(1100 * var(--u)) calc(150 * var(--u)),
        var(--wood);
      background-blend-mode: normal, normal, multiply, normal;
      box-shadow: 0 -0.5em 1.3em rgb(var(--shadow) / calc(0.34 * (1 - var(--backlight))));
    }

    /* Its front edge, rounded over: a line of light on the turn, then away into shade. */
    .front {
      position: absolute;
      inset: auto 0 0;
      height: var(--front);
      background:
        linear-gradient(
          rgb(255 240 214 / 0.34),
          rgb(255 240 214 / 0.08) 16%,
          rgb(var(--shadow) / 0.12) 34%,
          rgb(var(--shadow) / 0.62)
        ),
        url('/textures/wood.svg') 40% 70% / calc(1500 * var(--u)) calc(120 * var(--u)),
        var(--wood);
      background-blend-mode: normal, multiply, normal;
    }

    .wear {
      position: absolute;
      left: 50%;
      width: calc(var(--wear, 390) * var(--u));
      transform: translateX(-50%);
      fill: none;
      stroke: rgb(var(--shadow) / 0.2);
      stroke-width: 0.5;
      stroke-linecap: round;
    }

    .wear ellipse {
      stroke: rgb(58 30 12 / 0.2);
      stroke-width: 1;
      stroke-dasharray: 46 9 14 3;
    }

    .glow,
    .pool {
      position: absolute;
      pointer-events: none;
    }

    /* Bounced off the wall from behind the desk: wide, low and even. */
    .strip-glow {
      inset: calc(-300 * var(--u)) 0 0;
      background: radial-gradient(
        ellipse 78% 100% at 50% calc(300 * var(--u)),
        rgb(236 168 116 / 0.7),
        rgb(222 146 104 / 0.28) 45%,
        transparent
      );
      opacity: var(--backlight);
    }

    /* By day the lamp has the sun to compete with. */
    .lamp-glow,
    .pool {
      opacity: calc(var(--lamp) * (0.6 + 0.4 * var(--night)));
    }

    /* The shade lets it out one way only, down and to the right, with a little leaking round. */
    .lamp-glow {
      left: calc(50% + var(--lamp-x) * var(--across) - 260 * var(--u));
      bottom: calc((var(--lamp-y) - 260) * var(--u));
      width: calc(520 * var(--u));
      height: calc(520 * var(--u));
      background: radial-gradient(
        closest-side,
        rgb(255 222 158 / 0.9),
        rgb(255 200 122 / 0.42) 30%,
        rgb(255 186 104 / 0.13) 64%,
        transparent
      );
      mask:
        conic-gradient(from 155deg, #000 40deg, transparent 88deg 272deg, #000 320deg),
        radial-gradient(closest-side, rgb(0 0 0 / 0.5), transparent 34%);
    }

    .pool {
      left: calc(50% + (var(--lamp-x) + 34) * var(--across) - 210 * var(--u));
      top: -45%;
      width: calc(420 * var(--u));
      height: 190%;
      background: radial-gradient(closest-side, rgb(255 220 158 / 0.5), rgb(255 192 112 / 0.2) 46%, transparent);
    }

    /* What really lands on the wood, with the base in its own shadow. Traced with the lamp: 520 by
       160 of its units, from 105 left of its box. */
    .spill {
      --lw: calc(var(--lamp-w) * var(--u) / 240);
      position: absolute;
      left: calc(50% + var(--lamp-x) * var(--across) - 257.6 * var(--lw));
      bottom: calc((var(--lamp-y) - 0.618 * var(--lamp-w)) * var(--u) - 27 * var(--lw) - var(--front));
      width: calc(520 * var(--lw));
      height: calc(160 * var(--lw));
      background: rgb(255 214 146 / 0.85);
      mask: url('/images/desk/lamp-desk.webp') 0 0 / 100% 100%;
      opacity: calc(var(--lamp) * (0.45 + 0.55 * var(--night)));
    }

    .thing {
      position: absolute;
      z-index: 3;
      left: calc(50% + var(--x) * var(--across));
      bottom: calc(var(--b) * var(--u));
      width: calc(var(--w) * var(--u));
      overflow: visible;
      pointer-events: none;
    }

    /* Drawn around its bulb, so the lamp and its light cannot drift apart. */
    .lamp {
      left: calc(50% + var(--lamp-x) * var(--across) - 0.636 * var(--w) * var(--u));
      bottom: calc((var(--lamp-y) - 0.618 * var(--w)) * var(--u));
      --w: var(--lamp-w);
    }
    .clock { --x: -182; --b: 14; --w: 46; }
    .books { display: none; }

    @media (min-width: 700px) {
      :host { --wood-top: 92; --wear: 768; --lamp-w: 150; }

      .clock { --x: 284; --b: 26; --w: 84; }
      .books { display: block; --x: 104; --b: 24; --w: 160; }
    }

    @media (min-aspect-ratio: 11/10) {
      :host { --wood-top: 90; --wear: 800; --lamp-w: 150; }

      .clock { --x: 186; --b: 24; --w: 80; }
      .books { display: block; --x: 292; --b: 26; --w: 184; }
    }

    @media (min-aspect-ratio: 3/2) {
      :host {
        --wood-top: 104;
        --lamp-w: 196;
        --front: calc(17 * var(--u));
      }

      .clock { --x: 338; --b: 32; --w: 102; }
      .books { display: block; --x: 476; --b: 32; --w: 206; }
    }

    /* Contact shadows, leaning away from the light like every other shadow. */
    .cast {
      fill: rgb(var(--shadow) / 0.55);
      transform: translate(calc(var(--shadow-x) * 9px), 0);
      filter: blur(3px);
    }

    /* Right underneath, where no light gets in. */
    .touch {
      fill: rgb(var(--shadow) / 0.8);
      filter: blur(1.2px);
    }

    /* Rendered in a bright room, so they dim with this one. A lit shade does not. */
    .metal { filter: brightness(calc(1 - 0.34 * var(--night))); }
    .lit { opacity: var(--lamp); }

    /* What stands up also throws a softer shape on the wall behind. */
    .clock,
    .lamp svg {
      filter: drop-shadow(
        calc(1em * var(--shadow-x)) calc(0.7em * var(--shadow-y)) calc(0.5em * var(--shadow-blur))
          rgb(var(--shadow) / 0.26)
      );
    }

    .books text {
      text-anchor: middle;
      font: 600 11.5px var(--font-serif);
    }

    .books .sans { font: 700 11px var(--font-print); }
    .gilt { stroke: #b9995a; stroke-width: 0.9; }

    /* ---------- Lamp ---------- */
    .lamp svg {
      display: block;
      overflow: visible;
    }

    .flex { fill: none; stroke: #2a2623; stroke-width: 2.6; stroke-linecap: round; }

    button {
      position: absolute;
      inset: 4% 24% 0 2%;
      cursor: pointer;
      pointer-events: auto;
    }

    button:focus-visible {
      outline: 3px solid var(--marker-blue);
      box-shadow: 0 0 0 5px var(--paper);
    }

    /* ---------- Clock ---------- */
    /* Thin enough for the render's own shading to show through. */
    .face { fill: color-mix(in srgb, #fbf6e9, #cfc6b2 var(--dusk)); opacity: 0.68; }

    .minutes,
    .hours {
      fill: none;
      stroke: #6b6253;
      stroke-width: 1.8;
      stroke-dasharray: 0.09 0.91;
      stroke-dashoffset: 0.045;
    }

    .hours {
      stroke: #2a251f;
      stroke-width: 3.8;
      stroke-dasharray: 0.24 4.76;
      stroke-dashoffset: 0.12;
    }

    .numerals text {
      fill: #2a251f;
      font: 600 10px var(--font-serif);
      text-anchor: middle;
      dominant-baseline: central;
    }

    /* Both angles are set with the light, from the same reading of the visitor's clock. */
    .hand {
      fill: #211d19;
      transform: rotate(calc(var(--clock-minute) * 1deg));
    }
    .hour { transform: rotate(calc(var(--clock-hour) * 1deg)); }
    .shade { opacity: 0.25; transform: translate(1.2px, 1.8px); }
  `,
})
export class Desk {
  protected readonly light = inject(DayNight);
  protected readonly numerals = Array.from({ length: 12 }, (_, i) => {
    const angle = ((i + 1) * Math.PI) / 6;
    return { hour: i + 1, x: +(32.5 * Math.sin(angle)).toFixed(1), y: +(0.5 - 32.5 * Math.cos(angle)).toFixed(1) };
  });
  protected readonly time = computed(() => {
    const now = this.light.now();
    const time = now?.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return time ? `Desk clock: ${time}` : 'Desk clock';
  });
}
