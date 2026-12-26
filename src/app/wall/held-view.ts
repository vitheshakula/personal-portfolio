import { Component, computed, input } from '@angular/core';
import { Piece, notes, pieces, portrait } from '../content';
import { AboutView } from './about-view';
import { ContactView } from './contact-view';
import { ExperienceDossier } from './experience-dossier';
import { ManuscriptView } from './manuscript-view';
import { NoteView } from './note-view';
import { NurseryStudy } from './nursery-study';
import { PortraitView } from './portrait-view';
import { QuoteView } from './quote-view';
import { ResumeView } from './resume-view';
import { RideazeStudy } from './rideaze-study';
import { SkillsView } from './skills-view';

/** What each piece shows up close. Its own file so close-up.ts can load it after the wall. */
@Component({
  selector: 'app-held-view',
  imports: [
    AboutView,
    ContactView,
    ExperienceDossier,
    ManuscriptView,
    NoteView,
    NurseryStudy,
    PortraitView,
    QuoteView,
    ResumeView,
    RideazeStudy,
    SkillsView,
  ],
  template: `
    @switch (piece()) {
      @case (pieces.rideaze) { <app-rideaze-study /> }
      @case (pieces.nursery) { <app-nursery-study /> }
      @case (pieces.resume) { <app-resume-view /> }
      @case (pieces.badge) { <app-experience-dossier /> }
      @case (pieces.skills) { <app-skills-view [open]="open()" /> }
      @case (pieces.card) { <app-contact-view [open]="open()" /> }
      @case (pieces.notebook) { <app-about-view [open]="open()" /> }
      @case (pieces.quote) { <app-quote-view /> }
      @case (portrait) { <app-portrait-view /> }
      @case (pieces.manuscript) { <app-manuscript-view /> }
      @default {
        @if (note(); as note) {
          <app-note-view [note]="note" [open]="open()" />
        }
      }
    }
  `,
  styles: `:host { display: contents; }`,
})
export class HeldView {
  readonly piece = input.required<Piece>();
  readonly open = input.required<boolean>();

  protected readonly pieces = pieces;
  protected readonly portrait = portrait;
  protected readonly note = computed(() => notes.find((note) => note === this.piece()));
}
