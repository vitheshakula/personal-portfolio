# The Wall

Vithesh Akula's portfolio, drawn as the wall of a software engineer's workspace. A static
Angular 22 site with Tailwind 4, prerendered and meant for Vercel. No backend.

## Commands

- `npm start` runs it locally, `npm test -- --watch=false` runs the tests, `npm run build` makes `dist/personal-portfolio/browser`.
- Don't use the globally installed `tsc`. It is TypeScript 7; Angular 22 needs the project's 6.0.

## Where things are

- `src/app/content.ts`: every fact shown on the wall, plus the empty slots still waiting for content (the résumé PDF, reading statuses).
- `src/app/lighting.ts`: the 24-hour light. Six phases of plain numbers, blended by the visitor's clock into CSS variables on `<html>`. Tune the light here, not in CSS. `lightWall` is also written into the page as text by `app.config.server.ts`, so the first paint is right; it must not use anything outside itself.
- `src/app/day-night.ts`: one reading of the visitor's clock a minute while the page is visible. The room is always automatic: there is no day/night switch, at Vithesh's request. Also the desk lamp's switch: it overrides `--lamp` only, for this visit.
- `src/app/wall/wall.*`: the composition, background papers and room light.
- `src/app/wall/wall-piece.ts`: wraps anything a visitor can pick up (button, hover, focus, hint label).
- `src/app/wall/close-up.ts`: the one focus view every piece opens in, a modal `<dialog>`. `wall.ts` decides what is open. **Six views scroll inside it, at Vithesh's request, and are never paged:** Rideaze, the nursery, the résumé, experience, the manuscript (the `.study` box scrolls) and About Me (the back of the jottings page scrolls). Nothing else does. A click on anything that is not drawn (the dimmed wall, or the clear space round the papers: `isOutside`) closes it; give a view's own transparent wrappers the class `gap`. Every piece in `content.ts` has its own address (a child route in `app.routes.ts`); that is how Back, Forward and direct links work. `/skills` has an address but nothing on the wall opens it.
- `src/app/wall/pages.ts` (with `into-pages.ts` and `pager.ts`): splits a long view into sheets that fit the window, with Previous, Next and the arrow keys. Only the skills view uses it now. Mark a wrapper `data-split` to let a page break inside it, `data-fresh` to start a page, `data-leads` for a line that must stay with what follows.
- `src/app/wall/two-sides.ts`: anything that turns over: the six sticky notes, the visiting card and the jottings page. A click turns it; the button is for the keyboard and has no visible words.
- `src/app/wall/held-view.ts`: which view each piece opens. Loaded just after the first render, to keep the views out of the initial JS.
- `src/app/wall/note-view.ts`: one sticky note, both sides. The six are `notes` in `content.ts`; their skills come from `toolbox` and the résumé, never a second list. The backs are Vithesh's words, or bare paper (Cloudflare, Git, reading).
- `src/app/wall/manuscript-view.ts`: Tokyo Nowaru, five sheets one below another, set as a screenplay. The words are in `src/app/tokyo-nowaru.ts`, taken exactly from Vithesh's excerpt, slips included: never correct, add or write any. The last two sheets are blank on purpose.
- `src/app/wall/rideaze-study.ts`: the Rideaze case study. Its words are `rideaze` in `content.ts`. Claim nothing beyond them. Its screenshots in `public/images/portfolio/` are cleaned copies: no email, room code, place names, readable map or status bar. Never publish the originals from docs/private/.
- `src/app/wall/nursery-study.ts`: the Shiv Raj Nursery case study, four papers. Its two screenshots are public website pages without the browser round them; the staff app has none yet, so never caption one as that. Its words are `nurseryStudy` in `content.ts`. Vithesh's independent work for a family-owned business, not external client work: claim nothing beyond them.
- `src/app/wall/about-view.ts`: the jottings page off the wall, with the journal (words in `about`) on its back, which scrolls. `quote-view.ts`: the same quote note, only larger. `portrait-view.ts`: the pinned photograph the same way, uncropped; `portrait` in `content.ts` is the one piece without a route, only the mark `/#portrait`. Personal writing, not a profile page.
- `src/app/wall/resume-view.ts`, `experience-dossier.ts`, `skills-view.ts`, `contact-view.ts`: the other focus views, all fed from `content.ts`. Contact is the visiting card's back. Until `resume.approved` is true, Download PDF is disabled. No draft stamps on the résumé or experience, at Vithesh's request.
- `scripts/resume-pdf.mjs` (`npm run resume:pdf`): prints the résumé PDF from `content.ts` with the installed Chrome. `-- --draft` writes a private copy to docs/private/.
- `scripts/render-desk.mjs` (`npm run render:desk`): renders the desk lamp and clock to `public/images/desk/`, in about a minute. Change their shape or material there. `desk.ts` draws the clock's dial and hands between two of the pictures, and cross-fades the lamp's off and on pictures by `--lamp`.
- `src/app/wall/objects/`: one component per piece. `wall-decor.css` has the background papers, which never move.
- `src/styles.css`: colours, fonts, tape and pins. Colours that change after dark are one `color-mix` from day to night.

## Rules

- **Never invent facts:** no achievements, metrics, dates, clients, logos, ID numbers or contact links. Leave out what is unknown.
- Tick a skill in `content.ts` only when real use is confirmed.
- The badge must always read as a prop, not a company ID.
- The handwritten passage (`wallWriting` in `content.ts`) was supplied by Vithesh. Keep its wording, spelling and line breaks exactly. Every other phrase on the wall is original.
- Curated chaos: no card grids, hero banners, glass effects, neon or 3D libraries.
- Ask before adding a dependency. Git and deployment belong to the user.
- Don't read or copy from neighbouring project folders.

## Layout

- **The wall never scrolls.** It and the desk fit the window at every size. So does every close-up but the six long reads named under `close-up.ts`.
- No tags naming the pieces and no words telling visitors what to do ("turn it over"). Names for assistive technology stay.
- The wall is a canvas of `--cw` by `--ch` units. `--u` is one unit, the largest that fits the window both ways. `--across` and `--down` stretch the gaps between pieces, never the pieces.
- Real sizes are set once, at the top of the compositions in `wall.css`: `--s` is a piece's width, where 232 is the 210mm of an A4 sheet. Each composition sets one `--scale` for all of them. Don't enlarge a small piece to make its print readable: hide the detail at rest and show it in the close-up. Exceptions: the title, and the quote's and photo's widths, and on phones the badge and card.
- A piece is placed by `--x --y`, and `--ems` is its width in its own ems. Draw inside it in `em` only, so it scales whole.
- Small print uses `max(var(--least), …)`. `--least` is 12px, 11px in windows under 800px high, and 10px or less only where a close-up is available.
- Cast shadows are a height times `--shadow-x`, `--shadow-y` and `--shadow-blur`, in `--cast-ink`, so they all lean the same way.
- The card and the manuscript lie on the desk: `.on-desk`, placed by `--b` from the bottom instead of `--y`. The desk's books are decoration, with spines of our own design.
- The desk lamp is placed by its bulb at `--lamp-x`, `--lamp-y` in `wall.css`, so moving those moves the lamp and its light together. Its size is `--lamp-w` in `desk.ts`.
- There are four compositions in `wall.css`: phone, upright tablet (from 700px wide), sideways tablet (from 11:10), and desktop (from 3:2). Change a position in each one it affects. `desk.ts` uses the same breakpoints.
- The wall writing (`wall-writing.ts`) is one looping tile that fills the whole wall behind everything. Never place it around the pieces. Its rows need the pen font's letter widths (`WIDTHS`), so change those if the font changes. Keep the tile on whole pixels (`STEP`) and put no masks or filters on it, or the ink goes soft.
- `.light` multiplies over everything. Check text contrast with `--ambient` applied, at every phase, because automated checkers ignore it.

## Limits to keep

- Every route prerenders. Browser-only code goes in `afterNextRender`.
- The initial JS and CSS stay under 400 kB raw (`angular.json` enforces 500 kB).
- No sideways scrolling anywhere, and no scrolling of the wall, from 320x568 up, nothing outside the window, and no overlapping hit areas between pieces.
- Text contrast is at least 4.5:1, or 3:1 for large text, at every hour.
- Everything works by keyboard, and nothing moves under reduced motion.
- Check at 1920x1080, 1440x900, 1366x768, 1366x641, 1280x720, 1024x768, 768x1024, 390x844 and 390x664, at 02, 06, 10, 14, 18 and 22h, before calling visual work done.
