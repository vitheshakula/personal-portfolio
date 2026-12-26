import {
  Component,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { Piece } from '../content';
import { HeldView } from './held-view';

/**
 * The one place anything on the wall is opened. The piece comes forward from where it hangs,
 * the wall behind dims and cannot be used, and closing puts it back. The wall decides what is
 * open; this only shows it and asks to be closed.
 */
@Component({
  selector: 'app-close-up',
  imports: [HeldView],
  template: `
    <dialog
      #view
      [attr.aria-label]="label(shown())"
      (close)="closed()"
      (pointerdown)="pressed($event)"
      (click)="clicked($event)"
      (keydown)="keepFocus($event)"
    >
      @if (shown(); as piece) {
        <div class="study" [attr.data-piece]="piece.path">
          <button type="button" class="put-back" autofocus (click)="view.close()">Put it back</button>
          @defer (on immediate; hydrate on immediate) {
            <app-held-view [piece]="piece" [open]="open()" />
          } @error {
            <p class="leaf sheet">This would not come off the wall. Reload the page and try again.</p>
          }
        </div>
      }
    </dialog>
  `,
  styles: `
    /*
     * Closed, it sits where the piece hangs (--from-*), so opening reads as stepping up to it
     * and closing as putting it back. Only transform and opacity move.
     */
    dialog {
      max-width: none;
      max-height: 100dvh;
      margin: auto;
      padding: 0;
      overflow: visible;
      background: none;
      /* The browser's own colour for a dialog turns white after dark. */
      color: var(--ink);
      font-size: clamp(16px, 2.2vw, 20px);
      opacity: 0;
      transform: translate(var(--from-x, 0), var(--from-y, 0)) scale(var(--from-s, 0.96));
      transition:
        transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
        opacity 0.25s ease-out,
        overlay 0.4s allow-discrete,
        display 0.4s allow-discrete;
    }

    dialog[open] {
      display: grid;
      justify-items: center;
      gap: 0.75em;
      opacity: 1;
      transform: none;
    }

    dialog::backdrop {
      background: rgb(18 15 11 / 0);
      transition:
        background-color 0.4s,
        overlay 0.4s allow-discrete,
        display 0.4s allow-discrete;
    }

    dialog[open]::backdrop {
      background: rgb(18 15 11 / 0.8);
    }

    @starting-style {
      dialog[open] {
        opacity: 0;
        transform: translate(var(--from-x, 0), var(--from-y, 0)) scale(var(--from-s, 0.96));
      }

      dialog[open]::backdrop {
        background: rgb(18 15 11 / 0);
      }
    }

    .study {
      width: min(58rem, 100vw - 16px);
    }

    /* These long reads scroll inside themselves; the wall never does. */
    .study:is(
      [data-piece='/projects/rideaze'],
      [data-piece='/projects/shiv-raj-nursery'],
      [data-piece='/resume'],
      [data-piece='/experience'],
      [data-piece='/manuscript']
    ) {
      max-height: calc(100dvh - 16px);
      overflow: hidden auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: rgb(251 246 234 / 0.45) transparent;
    }

    /* Narrower sheets, so the dimmed wall beside them still closes the view. */
    .study[data-piece='/resume'] {
      width: min(46rem, 100vw - 16px);
    }

    .study[data-piece^='/notes/'],
    .study[data-piece='/quote'] {
      width: min(32rem, 100vw - 16px);
    }

    .study[data-piece='/#portrait'] {
      width: min(38rem, 100vw - 16px);
    }

    button {
      min-height: 44px;
      padding: 0 1.4em;
      background: var(--tape);
      color: var(--ink);
      font: 1.4em/1 var(--font-pen);
      cursor: pointer;
    }

    /* In reach however far down a long read is. */
    .put-back {
      position: sticky;
      z-index: 5;
      top: 0;
      display: block;
      margin: 0 0 8px auto;
      box-shadow: 0 2px 8px rgb(0 0 0 / 0.4);
    }

    button:focus-visible {
      outline: 3px solid #fbf6ea;
      outline-offset: 3px;
    }

    .put-back:focus-visible {
      outline-color: var(--marker-blue);
      outline-offset: -6px;
    }
  `,
})
export class CloseUp {
  readonly piece = input<Piece | null>(null);
  /** The visitor closed it: by the button, Escape or the dimmed wall. */
  readonly dismissed = output<void>();

  /** Stays on the last piece after closing, so it can be seen going back. */
  protected readonly shown = linkedSignal<Piece | null, Piece | null>({
    source: this.piece,
    computation: (piece, before) => piece ?? before?.value ?? null,
  });
  protected readonly open = computed(() => !!this.piece());
  /** Where the press began, so selecting text and letting go outside does not close it. Nor does the
      second click of a double click on the wall. */
  private pressedOutside = false;
  private readonly view = viewChild.required<ElementRef<HTMLDialogElement>>('view');

  constructor() {
    // The views come after the wall is up, ready before anyone has chosen a piece.
    afterNextRender(() => void import('./held-view').catch(() => {}));
    afterRenderEffect(() => {
      const piece = this.piece();
      const dialog = this.view().nativeElement;
      // One scrolling box serves every long view: start each at its top.
      const toTop = () => {
        const study = dialog.querySelector('.study');
        if (study) study.scrollTop = 0;
      };
      if (piece && dialog.open) {
        // A link on one piece led to another, and took the focus away with it.
        dialog.querySelector<HTMLElement>('.put-back')?.focus();
        toTop();
      }
      if (piece && !dialog.open) {
        this.comeFrom(dialog, this.onWall(piece));
        dialog.showModal();
        toTop();
      } else if (!piece && dialog.open) {
        dialog.close();
        this.onWall(this.shown())?.focus();
      }
    });
  }

  protected closed() {
    // The event arrives late: ignore it if the view has been opened again since.
    if (this.view().nativeElement.open) return;
    this.onWall(this.shown())?.focus();
    if (this.piece()) this.dismissed.emit();
  }

  // Methods, not template expressions: Angular cancels an event whose handler returns false, and with
  // it every link in here.
  protected pressed(event: MouseEvent) {
    this.pressedOutside = this.isOutside(event);
  }

  protected clicked(event: MouseEvent) {
    if (this.pressedOutside && event.detail < 2 && this.isOutside(event)) this.view().nativeElement.close();
  }

  /** Outside is the dimmed wall and the clear space round the papers. Anything drawn, and the scrollbar, is inside. */
  private isOutside(event: MouseEvent) {
    const at = event.target as HTMLElement;
    const onScrollbar = at.clientWidth > 0 && event.offsetX >= at.clientWidth && at.matches('.study');
    return at.matches('dialog, .study, app-held-view > *, .study .gap') && !onScrollbar;
  }

  protected label(piece: Piece | null) {
    return piece?.opens === 'Case study' ? `${piece.title} case study` : piece?.title;
  }

  /** A modal dialog still lets Tab out to the browser's own controls; keep it in here. */
  protected keepFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const stops = [...this.view().nativeElement.querySelectorAll<HTMLElement>('button:enabled, a[href], [tabindex="0"]')].filter(
      (stop) => !stop.closest('[hidden], [inert]'),
    );
    const [from, to] = event.shiftKey ? [stops[0], stops.at(-1)] : [stops.at(-1), stops[0]];
    if (document.activeElement === from || !stops.includes(document.activeElement as HTMLElement)) {
      event.preventDefault();
      to?.focus();
    }
  }

  /** The button that picks this piece up, found by name. /skills has none, so the first note stands in. */
  private onWall(piece: Piece | null) {
    return (
      document.querySelector<HTMLElement>(`article[aria-label="${piece?.name}"] > button`) ??
      document.querySelector<HTMLElement>('app-sticky-notes button')
    );
  }

  private comeFrom(dialog: HTMLDialogElement, origin: HTMLElement | null) {
    const from = origin?.getBoundingClientRect();
    if (!from) return;
    const scale = Math.min(0.94, Math.max(0.6, from.width / Math.min(innerWidth, 928)));
    dialog.style.setProperty('--from-x', `${from.x + from.width / 2 - innerWidth / 2}px`);
    dialog.style.setProperty('--from-y', `${from.y + from.height / 2 - innerHeight / 2}px`);
    dialog.style.setProperty('--from-s', `${scale}`);
  }
}
