import { Component, input, linkedSignal } from '@angular/core';

/**
 * Something with a [front] and a [back], held in the hand. A click on it turns it over; so does the
 * button, which only the keyboard and assistive technology meet. Only the side facing you is live.
 */
@Component({
  selector: 'app-two-sides',
  template: `
    <div class="scene" (pointerdown)="pressed = $event.target" (click)="turnByHand($event)">
      <div class="object" [class.turned]="turned()">
        <div class="side" [attr.inert]="turned() ? '' : null"><ng-content select="[front]" /></div>
        <div class="side back" [attr.inert]="turned() ? null : ''"><ng-content select="[back]" /></div>
      </div>
    </div>
    <button type="button" [attr.aria-label]="'Turn over: ' + name()" [attr.aria-pressed]="turned()" (click)="turned.set(!turned())"></button>
    <p class="sr-only" role="status">{{ turned() ? (blank() ? 'The back is blank.' : 'Showing the back.') : '' }}</p>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      position: relative;
    }

    .scene {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      perspective: 90rem;
      cursor: pointer;
    }

    /* Both sides share one cell, so the thing is as big as its fuller side needs. */
    .object {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      transform: rotate(-1deg);
      transform-style: preserve-3d;
      transition: transform 0.6s cubic-bezier(0.3, 0.7, 0.2, 1);
    }

    .object.turned {
      transform: rotateY(180deg) rotate(1.2deg);
    }

    /* Under the pointer an edge comes up, as if a finger were behind it. Not with links on that side:
       they would slide away between the press and the release, and the click would miss them. */
    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
      .scene:hover .object:not(.turned) {
        transform: rotateY(-11deg) rotate(-1deg);
      }

      .scene:hover .object.turned:not(:has(.back a)) {
        transform: rotateY(169deg) rotate(1.2deg);
      }
    }

    .side {
      grid-area: 1 / 1;
      display: grid;
      min-width: 0;
      backface-visibility: hidden;
    }

    .back {
      transform: rotateY(180deg);
    }

    button {
      position: absolute;
      inset: 0;
      width: 100%;
      pointer-events: none;
    }

    button:focus-visible {
      outline: 3px solid #fbf6ea;
      outline-offset: 5px;
    }
  `,
})
export class TwoSides {
  readonly name = input.required<string>();
  readonly open = input(true);
  readonly blank = input(false);

  /** It comes off the wall face up, and goes back that way. */
  readonly turned = linkedSignal({ source: this.open, computation: () => false });

  /** Where the press began: let go off a link, and the click lands on the paper instead. */
  protected pressed: EventTarget | null = null;

  /** Not when following a link or a button on it, nor at the end of selecting some words. */
  protected turnByHand(event: Event) {
    const onLink = [event.target, this.pressed].some((at) => (at as Element | null)?.closest('a, button'));
    this.pressed = null;
    if (onLink || getSelection()?.toString()) return;
    this.turned.set(!this.turned());
  }
}
