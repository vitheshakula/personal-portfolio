import { DOCUMENT, Injectable, afterNextRender, computed, inject, signal } from '@angular/core';
import { PHASES, lightWall } from './lighting';

/** Lights the wall from the visitor's clock. */
@Injectable({ providedIn: 'root' })
export class DayNight {
  private readonly document = inject(DOCUMENT);
  private timer?: ReturnType<typeof setTimeout>;
  /** The last reading of the visitor's clock; null in the prerendered page, which has none. */
  readonly now = signal<Date | null>(null);

  /** The desk lamp: how bright the hour makes it, and what a visitor has switched it to, if anything. */
  private readonly lampByHour = signal(0);
  private readonly lampByHand = signal<boolean | null>(null);
  /** The faint glow left on in the small hours counts as off. */
  readonly lampOn = computed(() => this.lampByHand() ?? this.lampByHour() >= 0.3);

  constructor() {
    afterNextRender(() => {
      this.apply();
      this.document.addEventListener('visibilitychange', () => this.apply());
    });
  }

  /** Only the lamp: the room keeps its light. Lasts for this visit. */
  switchLamp() {
    this.lampByHand.set(!this.lampOn());
    this.apply();
  }

  private apply() {
    const now = new Date();
    this.now.set(now);
    const root = this.document.documentElement;
    lightWall(root, PHASES, now);
    this.lampByHour.set(+root.style.getPropertyValue('--lamp'));
    if (this.lampByHand() !== null) root.style.setProperty('--lamp', this.lampOn() ? '1' : '0');
    // One reading a minute, on the minute, and none while nobody is looking.
    clearTimeout(this.timer);
    if (!this.document.hidden) {
      this.timer = setTimeout(() => this.apply(), 60_000 - (now.getTime() % 60_000));
    }
  }
}
