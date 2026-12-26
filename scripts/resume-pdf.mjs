// Prints the résumé PDF from content.ts with the installed Chrome: one column of real text, no
// pictures, which is what résumé parsers read best. Set CHROME_PATH if Chrome is elsewhere.
//
// Needs Node 23.6 or later, which reads the TypeScript file as it is.
//
//   npm run resume:pdf -- --draft   private copy in docs/private/, to check: the same page
//   npm run resume:pdf              public copy in public/, only once resume.approved is true
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contact, resume, toolbox } from '../src/app/content.ts';

const draft = process.argv.includes('--draft');
if (!draft && !resume.approved) {
  console.error('resume.approved is false in src/app/content.ts. Check the résumé, or use --draft.');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, draft ? 'docs/private/resume-draft.pdf' : 'public/vithesh-akula-resume.pdf');

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const list = (items = []) => `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;

const links = [
  contact.email && link(`mailto:${contact.email}`, contact.email),
  contact.github && link(contact.github, contact.github.replace('https://', '')),
  contact.linkedin && link(contact.linkedin, contact.linkedin.replace('https://www.', '')),
].filter(Boolean);

const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<title>${esc(resume.name)} - ${esc(resume.title)}</title>
<style>
  @page { size: A4; margin: 12mm 16mm; }
  body { margin: 0; font: 10pt/1.32 Arial, Helvetica, sans-serif; color: #111; font-variant-ligatures: none; font-kerning: none; text-rendering: geometricPrecision; }
  h1 { margin: 0; font-size: 21pt; }
  h2 { margin: 10pt 0 3pt; border-bottom: 1pt solid #111; font-size: 12pt; text-transform: uppercase; }
  /* At 10.5pt, text extractors read "Rideaze" as two words. */
  h3 { margin: 6pt 0 0; font-size: 11pt; }
  p, ul { margin: 0; }
  ul { padding-left: 14pt; }
  a { color: inherit; }
  h3 { break-after: avoid; }
</style>
<body>
<h1>${esc(resume.name)}</h1>
<p>${esc(resume.title)}</p>
${links.length ? `<p>${links.join(' | ')}</p>` : ''}
${resume.summary ? `<h2>Professional summary</h2><p>${esc(resume.summary)}</p>` : ''}
<h2>Experience</h2>
${resume.experience
  .map((job) => `<h3>${esc(job.role)}, ${esc(job.employer)}</h3><p>${esc(job.dates ?? '')}</p>${list(job.highlights)}`)
  .join('')}
<h2>Personal projects</h2>
${resume.projects
  .map((p) => `<h3>${esc(p.role ? `${p.role} — ${p.name}` : p.name)}</h3><p>${esc(p.line)}</p>${p.honour ? `<p>${esc(p.honour)}</p>` : ''}<p>${esc(p.tools)}</p>`)
  .join('')}
<h2>Technical skills</h2>
<p>Used in projects, including those above and this portfolio.</p>
${toolbox.map((g) => `<p><strong>${esc(g.group)}:</strong> ${esc(g.skills.map((s) => s.name).join(', '))}</p>`).join('')}
${resume.education.length ? `<h2>Education</h2>${resume.education.map((e) => `<p><strong>${esc(e.qualification)}</strong>, ${esc(e.institution)} · ${esc(e.score)}</p>`).join('')}` : ''}
</body></html>`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'));
const page = path.join(work, 'resume.html');
fs.writeFileSync(page, html);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
execFileSync(
  process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${path.join(work, 'profile')}`,
    '--no-pdf-header-footer',
    `--print-to-pdf=${out}`,
    pathToFileURL(page).href,
  ],
  { stdio: 'ignore', timeout: 60_000 },
);
if (!fs.existsSync(out)) throw new Error('Chrome wrote no PDF.');
console.log(`Wrote ${path.relative(root, out)}`);
if (!draft) console.log('Now set resume.pdf to "/vithesh-akula-resume.pdf" in src/app/content.ts.');
