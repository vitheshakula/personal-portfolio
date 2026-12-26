import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import {
  about,
  contact,
  jottings,
  notes,
  nurseryStudy,
  Piece,
  pieces,
  photo,
  portrait,
  quote,
  reading,
  resume,
  rideaze,
  toolbox,
} from '../content';
import { pages } from '../tokyo-nowaru';
import { DayNight } from '../day-night';
import { intoPages } from './into-pages';

// jsdom has no modal dialogs. Escape and the inert background belong to the browser and are
// checked there; these stand-ins only open, close and report it, a tick late as browsers do.
const dialog = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
const real = { showModal: dialog.showModal, close: dialog.close };
beforeAll(() => {
  dialog.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  dialog.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    setTimeout(() => this.dispatchEvent(new Event('close')));
  };
});
afterAll(() => Object.assign(dialog, real));

async function visit(path: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  TestBed.inject(Router).setUpLocationChangeListener();
  const harness = await RouterTestingHarness.create(path);
  const page = harness.routeNativeElement!;
  const view = page.querySelector('dialog')!;
  const get = <T extends HTMLElement = HTMLButtonElement>(selector: string) => page.querySelector<T>(selector)!;
  const settle = async () => {
    await new Promise((done) => setTimeout(done, 20));
    await harness.fixture.whenStable();
  };
  await settle();
  return {
    view,
    get,
    settle,
    url: () => TestBed.inject(Location).path(),
    pickUp: (piece: Piece) => get(`article[aria-label="${piece.name}"] > button`),
    putBack: () => get('dialog button'),
  };
}

describe('opening a piece', () => {
  it('gives Rideaze its own address and returns focus to the board when closed', async () => {
    const wall = await visit('/');
    wall.pickUp(pieces.rideaze).click();
    await wall.settle();

    expect(wall.url()).toBe('/projects/rideaze');
    expect(wall.view.open).toBe(true);
    expect(wall.view.getAttribute('aria-label')).toBe('Rideaze case study');
    expect(wall.view.textContent).toContain(rideaze.status);

    wall.putBack().click();
    await wall.settle();

    expect(wall.url()).toBe('');
    expect(wall.view.open).toBe(false);
    expect(document.activeElement).toBe(wall.pickUp(pieces.rideaze));
  });

  it('opens the nursery papers as four documents at their own address', async () => {
    const wall = await visit('/');
    wall.pickUp(pieces.nursery).click();
    await wall.settle();

    expect(wall.url()).toBe('/projects/shiv-raj-nursery');
    expect(wall.view.getAttribute('aria-label')).toBe('Shiv Raj Nursery case study');
    expect([...wall.view.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(nurseryStudy.map((paper) => paper.title));
    expect(wall.view.textContent).not.toContain(rideaze.status);

    wall.putBack().click();
    await wall.settle();

    expect(wall.url()).toBe('');
    expect(wall.view.open).toBe(false);
    expect(document.activeElement).toBe(wall.pickUp(pieces.nursery));
  });

  it.each(['/projects/shiv-raj-nursery', '/resume'])(
    'says at %s that the nursery is live, in use and whose work it is',
    async (path) => {
      const text = (await visit(path)).view.textContent;

      expect(text).toContain('live and in real-world business usage');
      expect(text).toContain('Creator & Developer');
      expect(text).not.toMatch(/none of it is deployed|prepared for release|not yet live/i);
    },
  );

  it('opens the nursery from a direct link', async () => {
    const wall = await visit('/projects/shiv-raj-nursery');

    expect(wall.view.open).toBe(true);
    expect(wall.view.querySelector('app-nursery-study')).not.toBeNull();
    expect(wall.view.querySelector('app-rideaze-study')).toBeNull();
  });

  it.each(['/projects/rideaze', '/projects/shiv-raj-nursery', '/resume', '/experience', '/about', '/manuscript'])(
    'shows %s whole, with no pages to turn',
    async (path) => {
      const { view } = await visit(path);

      expect(view.querySelector('app-pages, app-pager')).toBeNull();
      expect(view.querySelector('.study [hidden]')).toBeNull();
      expect(view.textContent).not.toMatch(/Previous|Next\b(?!\.js)|\d of \d/);
    },
  );

  it('follows Back and Forward', async () => {
    const wall = await visit('/');
    wall.pickUp(pieces.rideaze).click();
    await wall.settle();

    TestBed.inject(Location).back();
    await wall.settle();
    expect(wall.view.open).toBe(false);

    TestBed.inject(Location).forward();
    await wall.settle();
    expect(wall.view.open).toBe(true);
  });

  it('opens from a direct link and closes to the wall without going back', async () => {
    const wall = await visit('/projects/rideaze');
    expect(wall.view.open).toBe(true);

    const back = vi.spyOn(TestBed.inject(Location), 'back');
    wall.putBack().click();
    await wall.settle();

    expect(back).not.toHaveBeenCalled();
    expect(wall.url()).toBe('');
    expect(wall.view.open).toBe(false);
  });

  it('closes on the dimmed wall but not on the page inside', async () => {
    const wall = await visit('/projects/rideaze');
    const press = (on: Element) => {
      on.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      on.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    };

    press(wall.get('dialog .lede'));
    await wall.settle();
    expect(wall.view.open).toBe(true);

    press(wall.view);
    await wall.settle();
    expect(wall.view.open).toBe(false);
  });

  it('picks up nothing else until the last piece is back', async () => {
    const wall = await visit('/');
    wall.pickUp(pieces.quote).click();
    await wall.settle();
    wall.view.close();
    wall.pickUp(pieces.rideaze).click();
    await wall.settle();

    expect(wall.url()).toBe('');
    expect(wall.view.open).toBe(false);
  });

  it('closes on the clear space round the papers, but not when the press began on them', async () => {
    const wall = await visit('/resume');
    const point = (type: string, on: Element) => on.dispatchEvent(new MouseEvent(type, { bubbles: true }));

    point('pointerdown', wall.get('dialog .leaf'));
    point('click', wall.get('dialog .study'));
    await wall.settle();
    expect(wall.view.open).toBe(true);

    point('pointerdown', wall.get('dialog app-resume-view'));
    point('click', wall.get('dialog app-resume-view'));
    await wall.settle();
    expect(wall.view.open).toBe(false);
  });

  it('keeps Tab inside', async () => {
    const wall = await visit('/projects/rideaze');
    const last = wall.putBack(); // The only stop here: the read itself is plain text.
    last.focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    last.dispatchEvent(tab);

    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(wall.putBack());
  });
});

describe('the professional pieces', () => {
  it.each([
    [pieces.resume, '/resume', 'Résumé'],
    [pieces.badge, '/experience', 'Experience'],
    [pieces.card, '/contact', 'Contact'],
    [pieces.notebook, '/about', 'About me'],
    [pieces.quote, '/quote', 'Journal entry'],
    [pieces.manuscript, '/manuscript', 'Tokyo Nowaru'],
    ...notes.map((note): [Piece, string, string] => [note, note.path, note.title]),
  ])('opens $name at $1 and gives focus back', async (piece, path, label) => {
    const wall = await visit('/');
    wall.pickUp(piece).click();
    await wall.settle();

    expect(wall.url()).toBe(path);
    expect(wall.view.getAttribute('aria-label')).toBe(label);

    wall.putBack().click();
    await wall.settle();

    expect(wall.url()).toBe('');
    expect(document.activeElement).toBe(wall.pickUp(piece));
  });

  it.each(['/resume', '/experience', '/contact'])('leaves no draft stamp or placeholder at %s', async (path) => {
    const { view } = await visit(path);
    expect(view.querySelector('.stamp-draft')).toBeNull();
    expect(view.textContent).not.toMatch(/draft|to be added|not yet checked|not a company document/i);
  });

  it('lists the education as given, with no years', async () => {
    const { view } = await visit('/resume');
    expect(view.textContent).toContain('B.Tech, Computer Science and Engineering, GITAM University · 8.2 CGPA');
    expect(view.textContent).toContain('Intermediate (MPC), Sri Aakash Jr. College · 84%');
    expect(view.textContent).toContain('SSC, Slate The School · 10.0 GPA');
  });

  it('opens the whole skills list from its address, and leaves focus on the notes', async () => {
    const wall = await visit('/skills');
    expect(wall.view.getAttribute('aria-label')).toBe('Skills');

    wall.putBack().click();
    await wall.settle();
    expect(document.activeElement).toBe(wall.pickUp(notes[0]));
  });

  it('gives the approved contact links and the approved PDF', async () => {
    const wall = await visit('/resume');
    const links = () => [...wall.view.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    const { email, github, linkedin } = contact;
    expect(links()).toEqual(['/vithesh-akula-resume.pdf', `mailto:${email}`, github, linkedin]);
    expect(resume.approved).toBe(true);
    expect(wall.get('dialog a.download[download]').textContent).toBe('Download PDF');

    wall.putBack().click();
    await wall.settle();
    wall.pickUp(pieces.card).click();
    await wall.settle();

    expect(links()).toEqual([github, linkedin, `mailto:${email}`, '/resume']);
    wall.view.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]').forEach((a) => expect(a.rel).toContain('noopener'));
    expect(wall.view.querySelector('app-visiting-card')!.textContent).toContain('Vithesh Akula');
    expect(wall.view.querySelectorAll('app-visiting-card')[1].textContent).toContain(email);

    // The paper turns the card. A link does not, even when the press slides off it.
    const back = wall.view.querySelectorAll<HTMLElement>('app-visiting-card')[1];
    const turned = () => wall.get('dialog app-two-sides > button').getAttribute('aria-pressed');
    const link = back.querySelector<HTMLElement>('a[target]')!;
    back.click();
    await wall.settle();
    expect(turned()).toBe('true');
    // Left to the browser, which is what opens it; jsdom cannot, so it is stopped at the very end.
    const cancelled: boolean[] = [];
    const last = (event: Event) => {
      cancelled.push(event.defaultPrevented);
      event.preventDefault();
    };
    addEventListener('click', last);
    back.querySelectorAll<HTMLElement>('a:not([href="/resume"])').forEach((a) => a.click());
    removeEventListener('click', last);
    expect(cancelled).toEqual([false, false, false]);
    link.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    back.click();
    await wall.settle();
    expect(turned()).toBe('true');
    back.click();
    await wall.settle();
    expect(turned()).toBe('false');

    wall.get('dialog a[href="/resume"]').click();
    await wall.settle();
    expect(wall.url()).toBe('/resume');
    expect(wall.view.open).toBe(true);
    expect(document.activeElement).toBe(wall.putBack());
  });

  it('files every role while the badge keeps one per employer', async () => {
    const wall = await visit('/experience');
    const roles = [...wall.view.querySelectorAll('app-experience-dossier .leaf h3')].map((h) => h.textContent);

    expect(roles).toEqual(resume.experience.map((job) => job.role));
    expect(wall.view.querySelectorAll('app-id-badge p')).toHaveLength(2);
  });

  it('names a project under every skill, and only skills a project shows', async () => {
    const wall = await visit('/skills');
    const skills = toolbox.flatMap((pile) => pile.skills);

    expect(skills.every((skill) => skill.used.length > 0 && !skill.used.includes('undefined'))).toBe(true);
    expect(wall.view.textContent).toContain('React Native');
    expect(wall.view.textContent).not.toMatch(/Python|DynamoDB|Vue|years|expert/i);
  });
});

describe('the personal pieces', () => {
  it('opens the jottings as they hang, with the journal on the back, in four parts', async () => {
    const wall = await visit('/about');
    const [front, back] = wall.view.querySelectorAll('app-notebook-page');

    expect([...front.querySelectorAll('li')].map((li) => li.textContent)).toEqual(jottings);
    expect(back.closest('[inert]')).not.toBeNull();
    back.querySelector('p')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await wall.settle();
    expect(back.closest('[inert]')).toBeNull();
    expect(front.closest('[inert]')).not.toBeNull();

    expect([...wall.view.querySelectorAll('h3')].map((h) => h.textContent)).toEqual([
      'Who I am',
      'How I approach problems',
      'Why I build',
      "What I'm working toward",
    ]);
    expect([...wall.view.querySelectorAll('ol li')].map((li) => li.textContent?.trim())).toEqual(about.approach);
    expect(wall.view.textContent).not.toMatch(/my clients|clients include|delivered|years of/i);
  });

  it('shows the quote line by line, signed, from a direct link', async () => {
    const wall = await visit('/quote');

    expect([...wall.view.querySelectorAll('blockquote p')].map((p) => p.textContent)).toEqual([
      'Passion is the drive,',
      'Purpose is the direction,',
      'Discipline is the fuel.',
    ]);
    expect(quote).toHaveLength(3);
    expect(wall.view.querySelector('.signed')?.textContent).toBe('— Vithesh Akula');
  });
});

describe('the photograph', () => {
  it('comes closer whole, with nothing added, and goes back to the wall', async () => {
    const wall = await visit('/');
    const print = wall.pickUp(portrait);
    expect(print.getAttribute('aria-label')).toBe('View portrait of Vithesh Akula');

    print.click();
    await wall.settle();
    expect(wall.view.open).toBe(true);
    expect(wall.view.getAttribute('aria-label')).toBe('Portrait of Vithesh Akula');
    expect(wall.view.querySelector('app-portrait-view img')?.getAttribute('src')).toBe(photo.whole);
    expect(wall.view.querySelectorAll('button')).toHaveLength(1);

    wall.putBack().click();
    await wall.settle();
    expect(wall.view.open).toBe(false);
    expect(wall.url()).toBe('');
    expect(document.activeElement).toBe(print);
  });

  it('has no page of its own', () => {
    expect(routes[0].children?.some((route) => route.path?.includes('portrait'))).toBe(false);
  });
});

describe('the sticky notes', () => {
  it('are six, one per category, with the backs Vithesh asked for', () => {
    expect(notes.map((note) => [note.title, note.back])).toEqual([
      ['Technical skills', { words: 'Claude handles it.' }],
      ['AWS services', { words: 'Remember the pricing.' }],
      ['Cloudflare services', null],
      ['Neon, Render and Vercel', { words: 'Demo free tier.' }],
      ['Git', null],
      ['Reading checklist', null],
    ]);
  });

  it('come off one at a time, turn over, and go back face up', async () => {
    const wall = await visit('/');
    const [skills, aws] = notes;
    const turn = () => wall.get('app-note-view app-two-sides > button');

    wall.pickUp(skills).click();
    await wall.settle();
    expect(wall.view.querySelectorAll('app-note-view')).toHaveLength(1);
    expect(turn().getAttribute('aria-pressed')).toBe('false');
    expect(turn().textContent).toBe('');
    expect(wall.get('.back').hasAttribute('inert')).toBe(true);

    turn().click();
    await wall.settle();
    expect(turn().getAttribute('aria-pressed')).toBe('true');
    expect(wall.get('.back').hasAttribute('inert')).toBe(false);
    expect(wall.get('.back').textContent).toContain('Claude handles it.');

    wall.putBack().click();
    await wall.settle();
    wall.pickUp(aws).click();
    await wall.settle();
    expect(wall.view.querySelectorAll('app-note-view')).toHaveLength(1);
    expect(turn().getAttribute('aria-pressed')).toBe('false');
    expect(wall.view.querySelector('.face .stamp-draft')).not.toBeNull();
  });

  it.each(['/notes/git', '/notes/reading'])('turns %s over to bare paper, and back', async (path) => {
    const wall = await visit(path);
    const front = wall.get('dialog .face');
    const back = wall.get('dialog .reverse');

    front.click();
    await wall.settle();
    expect(back.closest('[inert]')).toBeNull();
    expect(back.textContent?.trim()).toBe('');
    expect(back.children).toHaveLength(0);

    back.click();
    await wall.settle();
    expect(front.closest('[inert]')).toBeNull();
  });

  it('shows the reading checklist on the front, ticking no book until its status is set', async () => {
    const wall = await visit('/notes/reading');
    const books = [...wall.view.querySelectorAll('.face li')];

    expect(books).toHaveLength(reading.length);
    books.forEach((book, i) => {
      expect(!!book.querySelector('.mark')).toBe(reading[i].status !== 'unknown');
    });
  });
});

describe('the manuscript', () => {
  it('is five sheets: the excerpt word for word, then two bare', async () => {
    const { view } = await visit('/manuscript');
    const sheets = [...view.querySelectorAll('.page')];

    expect(sheets.map((sheet) => [...sheet.querySelectorAll('p:not(.sr-only)')].map((p) => p.textContent))).toEqual(
      pages.map((page) => page.map(([, text]) => text)),
    );
    expect(pages.map((page) => page.length > 0)).toEqual([true, true, true, false, false]);
  });
});

describe('the nursery screens', () => {
  it('are the two public pages, captioned as what they show', async () => {
    const { view } = await visit('/projects/shiv-raj-nursery');
    const shots = [...view.querySelectorAll('app-nursery-study .paper figure')];

    expect(shots.map((shot) => shot.querySelector('figcaption')?.textContent)).toEqual([
      'Website homepage',
      'Plant catalogue',
    ]);
    shots.forEach((shot) => expect(shot.querySelector('img')?.getAttribute('src')).toMatch(/^\/images\/portfolio\/nursery-/));
  });
});

describe('the Rideaze screens', () => {
  it('are three real pictures, each with its caption', async () => {
    const { view } = await visit('/projects/rideaze');
    const shots = [...view.querySelectorAll('.shots figure')];

    expect(shots.map((shot) => shot.querySelector('figcaption')?.textContent)).toEqual([
      'Map and group voice',
      'Rider profile',
      'Home screen',
    ]);
    shots.forEach((shot) => expect(shot.querySelector('img')?.getAttribute('src')).toMatch(/^\/images\/portfolio\/.+\.webp$/));
    expect(view.textContent).not.toContain('screenshot to come');
  });
});

describe('a long read', () => {
  // Heights stand in for paragraphs; a page holds 10.
  const pages = (items: (number | string)[]) =>
    intoPages(
      items,
      (page) => page.reduce<number>((sum, item) => sum + (typeof item === 'number' ? item : 1), 0) <= 10,
      (item) => item === 'new',
      (item) => item === 'heading',
    );

  it('starts a sheet when one is full, or when told to, and loses nothing', () => {
    expect(pages([4, 4, 4, 'new', 2])).toEqual([[4, 4], [4], ['new', 2]]);
    expect(pages([30, 1])).toEqual([[30], [1]]);
  });

  it('never leaves a heading behind at the foot', () => {
    expect(pages([8, 'heading', 'heading', 5])).toEqual([[8], ['heading', 'heading', 5]]);
  });
});

describe('the wall', () => {
  it('hangs no tags and gives no instructions', async () => {
    const text = (await visit('/')).view.parentElement!.parentElement!.textContent;
    expect(text).not.toMatch(/turn it over|flip|case study|all skills, by project|switch o(n|ff)/i);
  });
});

describe('the desk lamp', () => {
  it('is switched by hand without touching the room', async () => {
    const wall = await visit('/');
    const light = TestBed.inject(DayNight);
    const style = document.documentElement.style;
    const lamp = () => wall.get('app-desk button');
    const [night, on] = [style.getPropertyValue('--night'), light.lampOn()];

    lamp().click();
    await wall.settle();
    expect(lamp().getAttribute('aria-pressed')).toBe(String(!on));
    expect(style.getPropertyValue('--lamp')).toBe(on ? '0' : '1');
    expect(style.getPropertyValue('--night')).toBe(night);
  });
});
