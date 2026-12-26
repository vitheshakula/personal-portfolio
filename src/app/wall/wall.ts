import { Location } from '@angular/common';
import { Component, ElementRef, afterNextRender, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { Piece, allPieces, person, pieces, portrait } from '../content';
import { CloseUp } from './close-up';
import { Desk } from './objects/desk';
import { IdBadge } from './objects/id-badge';
import { ManuscriptPile } from './objects/manuscript-pile';
import { NotebookPage } from './objects/notebook-page';
import { NurseryPapers } from './objects/nursery-papers';
import { PinnedPhoto } from './objects/pinned-photo';
import { QuoteNote } from './objects/quote-note';
import { ResumeSheet } from './objects/resume-sheet';
import { StickyNotes } from './objects/sticky-notes';
import { VisitingCard } from './objects/visiting-card';
import { Whiteboard } from './objects/whiteboard';
import { WallPiece } from './wall-piece';
import { WallWriting } from './wall-writing';

@Component({
  selector: 'app-wall',
  imports: [
    CloseUp,
    Desk,
    IdBadge,
    ManuscriptPile,
    NotebookPage,
    NurseryPapers,
    PinnedPhoto,
    QuoteNote,
    ResumeSheet,
    StickyNotes,
    VisitingCard,
    WallPiece,
    WallWriting,
    Whiteboard,
  ],
  templateUrl: './wall.html',
  styleUrls: ['./wall.css', './wall-decor.css'],
})
export class Wall {
  protected readonly person = person;
  protected readonly pieces = pieces;
  protected readonly portrait = portrait;

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** What is open: whatever the address names. */
  protected readonly held = computed(() => {
    if (this.url() === portrait.path) return portrait;
    const path = this.url().split(/[?#]/)[0];
    return allPieces.find((piece) => piece.path === path) ?? null;
  });

  constructor() {
    const wall: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => {
      for (const type of ['mousedown', 'click'])
        wall.addEventListener(type, (event) => {
          // The second half of a double click. Keys (detail 0) still work.
          if (!this.settling || !(event as MouseEvent).detail) return;
          event.preventDefault();
          event.stopPropagation();
        }, true);
    });
  }

  protected pick(piece: Piece) {
    // A second click can land between the dialog shutting and the address changing.
    if (this.held()) return;
    this.router.navigateByUrl(piece.path, { state: { fromWall: true } });
  }

  /** True for a moment after closing, so a double click neither picks up what is underneath nor
      takes the focus from the piece just put back. */
  private settling = false;

  protected putBack() {
    this.settling = true;
    setTimeout(() => (this.settling = false), 400);
    // Opened from the wall: step back, so Back does not reopen it. Opened by a link: there is
    // nothing of ours behind it, so change the address in place.
    if ((this.location.getState() as { fromWall?: boolean } | null)?.fromWall) this.location.back();
    else this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
