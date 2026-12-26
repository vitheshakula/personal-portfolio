import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { intoPages } from './into-pages';
import { Pager } from './pager';

const LEADS = 'h2, h3, h4, dt, [data-leads]';

/**
 * A long read on sheets that fit the window, so nothing ever scrolls. It lays the projected
 * content out for real and starts a new sheet where the last one is full. A page can break between
 * direct children, list items, and the children of anything marked `data-split`. `data-fresh`
 * always starts a sheet; `data-stays` is on every sheet its parent is on. With `cover`, the piece
 * itself ([cover]) hangs above the first sheet, or alone when there is no room under it.
 */
@Component({
  selector: 'app-pages',
  imports: [Pager],
  host: { class: 'gap' },
  template: `
    <i #ruler class="gap ruler" aria-hidden="true"></i>
    @if (cover()) {
      <div #above class="gap cover" [hidden]="at() > 0"><ng-content select="[cover]" /></div>
    }
    <div #paper [class]="bare() ? 'gap' : 'leaf sheet'" [hidden]="cover() && !sheets()[at()]?.items?.length">
      <div #body class="body" [class.gap]="bare()" [class.waiting]="!sheets().length"><ng-content /></div>
    </div>
    <app-pager [(at)]="at" [count]="count()" [live]="open()" [hidden]="count() < 2" />
  `,
  styles: `
    :host {
      display: block;
      --pad: clamp(1rem, 4vw, 2.2rem);
    }

    .ruler {
      display: block;
    }

    .leaf {
      width: var(--leaf, min(100% - 1rem, 44rem));
      margin-bottom: 0;
      padding: var(--pad) var(--side, var(--pad));
    }

    /* The window, less Put it back, the pager, their gaps and the sheet's own edges. */
    .body {
      display: flow-root;
      min-height: var(--tall, 0);
      max-height: var(--room, calc(100dvh - 8.6rem - 2 * var(--pad)));
    }

    /* A direct link shows it a moment before our code can measure it. */
    .waiting {
      overflow: clip;
    }

    .cover {
      display: grid;
      place-items: center;
    }

    .cover[hidden] {
      display: none;
    }

    app-pager {
      margin-top: 10px;
    }
  `,
})
export class Pages {
  readonly open = input(true);
  readonly cover = input(false, { transform: booleanAttribute });
  /** No sheet of its own: the content is already on something. */
  readonly bare = input(false, { transform: booleanAttribute });

  private readonly paper = viewChild.required<ElementRef<HTMLElement>>('paper');
  /** As wide as we are and never any height, so our own changes do not look like a resize. */
  private readonly ruler = viewChild.required<ElementRef<HTMLElement>>('ruler');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly above = viewChild<ElementRef<HTMLElement>>('above');
  /** Empty until measured in a browser; everything is on one page till then. */
  protected readonly sheets = signal<{ items: HTMLElement[]; tall: number }[]>([]);
  protected readonly count = computed(() => Math.max(1, this.sheets().length));

  /** Opened again, it starts at the front; closing, it stays put while it goes back. */
  protected readonly at = linkedSignal<boolean, number>({
    source: this.open,
    computation: (open, before) => (open ? 0 : (before?.value ?? 0)),
  });
  private wasAt = 0;

  constructor() {
    const destroyed = inject(DestroyRef);
    afterNextRender(() => {
      if (!('ResizeObserver' in window)) return; // The unit tests have no layout to measure.
      const measure = () => this.measure();
      const refit = () => ((this.lastSize = ''), measure());
      // Width: also when the dialog first shows it. Height: only the window tells.
      const width = new ResizeObserver(measure);
      width.observe(this.ruler().nativeElement);
      addEventListener('resize', measure);
      document.fonts.addEventListener('loadingdone', refit);
      destroyed.onDestroy(() => {
        width.disconnect();
        removeEventListener('resize', measure);
        document.fonts.removeEventListener('loadingdone', refit);
      });
    });

    afterRenderEffect(() => {
      const at = this.at();
      const sheets = this.sheets();
      if (sheets.length) this.turnTo(sheets, at);
      if (at !== this.wasAt && this.open()) this.swing(at > this.wasAt ? 1 : -1);
      this.wasAt = at;
    });
  }

  private lastSize = '';

  private measure() {
    const paper = this.paper().nativeElement;
    const body = this.body().nativeElement;
    const above = this.above()?.nativeElement;
    const [paperHid, aboveHid] = [paper.hidden, !!above?.hidden];
    paper.hidden = false;
    if (above) above.hidden = false;
    // Nothing to do while the dialog is shut, or when nothing that matters has changed.
    const size = `${paper.offsetWidth} ${innerHeight}`;
    if (paper.offsetWidth && size !== this.lastSize) {
      this.lastSize = size;
      const items: HTMLElement[] = [];
      const fresh = new Set<HTMLElement>();
      const gather = (parent: Element) => {
        for (const child of Array.from(parent.children) as HTMLElement[]) {
          if (child.matches('[data-stays]')) continue;
          const first = items.length;
          if (child.matches('ul, ol, dl, [data-split]')) gather(child);
          else items.push(child);
          if (child.matches('[data-fresh]') && items[first]) fresh.add(items[first]);
        }
      };
      gather(body);

      body.style.removeProperty('--tall');
      above?.style.removeProperty('--alone');
      const room = parseFloat(getComputedStyle(body).maxHeight);
      const height = above?.offsetHeight ?? 0;
      // The piece itself goes first, so what follows is laid under it while there is room.
      const pages = intoPages(
        above ? [above, ...items] : items,
        (page) => {
          this.show(items, page);
          return body.scrollHeight + (page[0] === above ? height : 0) <= room + 1;
        },
        (item) => fresh.has(item),
        (item) => item.matches(LEADS),
      );
      const sheets = pages.map((page) => {
        const own = page.filter((item) => item !== above);
        this.show(items, own);
        return { items: own, tall: own.length ? body.offsetHeight : 0 };
      });
      // Every page as tall as the fullest, so Next stays under the pointer.
      const under = (i: number) => (above && i === 0 ? height : 0);
      const tallest = Math.max(...sheets.map(({ tall }, i) => tall + under(i)));
      sheets.forEach((sheet, i) => (sheet.tall = sheets.length > 1 ? tallest - under(i) : 0));
      this.sheets.set(sheets);
      this.at.update((at) => Math.min(at, this.count() - 1));
      this.turnTo(sheets, this.at());
      return;
    }
    paper.hidden = paperHid;
    if (above) above.hidden = aboveHid;
  }

  /** Straight to the page, before Angular's own next pass, so nothing flashes. */
  private turnTo(sheets: { items: HTMLElement[]; tall: number }[], at: number) {
    this.show(sheets.flatMap(({ items }) => items), sheets[at].items);
    this.body().nativeElement.style.setProperty('--tall', `${sheets[at].tall}px`);
    const above = this.above()?.nativeElement;
    this.paper().nativeElement.hidden = !!above && !sheets[at].items.length;
    if (!above) return;
    above.hidden = at > 0;
    above.style.setProperty('--alone', sheets[0].items.length ? '0' : '1');
  }

  /** Hides every other item, and any list left with nothing in it. */
  private show(items: HTMLElement[], page: HTMLElement[]) {
    const body = this.body().nativeElement;
    const shown = new Set<Element>();
    for (const item of page) for (let el: Element | null = item; el && el !== body; el = el.parentElement) shown.add(el);
    for (const item of items) {
      // No gap above whatever comes first on a sheet.
      item.style.marginTop = item === page[0] ? '0' : '';
      for (let el = item; el !== body; el = el.parentElement!) el.toggleAttribute('hidden', !shown.has(el));
    }
  }

  private swing(way: 1 | -1) {
    const paper = this.paper().nativeElement;
    if (!paper.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    paper.animate(
      [
        { opacity: 0.3, transform: `perspective(90rem) translateX(${way * 1.5}rem) rotateY(${way * 14}deg)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  }
}
