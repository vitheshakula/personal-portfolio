// Every fact on the wall lives here. Leave out what is unknown; never invent it.
// `null` or an empty list means "not supplied yet". The types reject malformed links and paths.

export interface Job {
  role: string;
  /** Short enough for the wall. */
  company: string;
  /** The registered name, for the dossier and the résumé. */
  employer: string;
  current: boolean;
  /** As it should read, for example "Jan 2025 to now". */
  dates?: string;
  highlights?: string[];
}

export interface Education {
  qualification: string;
  institution: string;
  /** As the college or board gives it. */
  score: string;
}

export interface Skill {
  name: string;
  /** Puts a tick on the note. Set it only when real use is confirmed. */
  practised: boolean;
}

export interface Resume {
  name: string;
  title: string;
  /** Two or three sentences, in Vithesh's own words. */
  summary: string | null;
  experience: Job[];
  education: Education[];
  skills: Skill[];
  /** `role` titles the entry on the unfolded résumé and the PDF, ahead of the name. */
  projects: { name: string; role?: string; line: string; tools: string; honour?: string }[];
  /**
   * Set once Vithesh has checked the dates, areas of work and project lines for the PDF. Until
   * then Download PDF is disabled and `npm run resume:pdf` refuses to write the public copy.
   */
  approved: boolean;
  /** The PDF's path once it is in public/, for example "/vithesh-akula-resume.pdf". */
  pdf: `/${string}.pdf` | null;
}

export interface Contact {
  github: `https://github.com/${string}`;
  linkedin: `https://www.linkedin.com/in/${string}`;
  /** The professional address, which will be public. */
  email: `${string}@${string}.${string}`;
}

export const person = {
  name: 'Vithesh Akula',
  title: 'Software Engineer',
  cardTitle: 'Software Engineer ',
};

/** The pinned photograph: cropped close for the small print, and whole (400 by 400) up close. */
export const photo: Record<'src' | 'whole', `/images/portfolio/${string}`> & { alt: string } = {
  src: '/images/portfolio/vithesh-akula.webp',
  whole: '/images/portfolio/vithesh-akula-whole.webp',
  alt: 'Vithesh Akula, speaking into a microphone',
};

export const quote = [
  'Passion is the drive,',
  'Purpose is the direction,',
  'Discipline is the fuel.',
];

/** One wording for the case study and the résumé. Vithesh corrected it on 26 December 2026. */
const nurseryStatus =
  'The website and Flutter application are live and in real-world business usage. The ecosystem remains under active development, with improvements informed by operational use.';

/** Vithesh's own account of the Linkfields work, for the résumé and the AWS note. Not yet checked. */
const awsServices = ['AWS Lex V2', 'AWS Lambda with Python', 'API Gateway', 'DynamoDB'];

export const resume: Resume = {
  name: person.name,
  title: person.title,
  // Drafted from the facts below. Vithesh approved it on 26 December 2026.
  summary:
    'Software engineer at Linkfields, after internships in software development and user interface design. Project work covers a React Native app for motorcycle group rides, built with a team, and a website, staff app and backend for my family\'s plant nursery.',
  // Newest first. Brand Nexus is checked against its certificate and experience letter. The two
  // Linkfields roles are Vithesh's own account, not yet checked against documents.
  // An employer's work: keep it general, no client names, systems or figures.
  experience: [
    {
      role: 'Associate Software Engineer',
      company: 'Linkfields',
      employer: 'Linkfields Innovations Pvt Ltd',
      current: true,
      dates: 'June 2026 to present',
      highlights: [
        'Enterprise self-service chatbot',
        `${awsServices.slice(0, -1).join(', ')} and ${awsServices.at(-1)}`,
        'Session management, authentication and OTP workflows',
        'Integration and testing',
      ],
    },
    {
      role: 'Software Developer Intern',
      company: 'Linkfields',
      employer: 'Linkfields Innovations Pvt Ltd',
      current: false,
      dates: 'January 2026 to May 2026',
      highlights: ['Enterprise mobile interfaces in Flutter and Dart', 'REST API integration and UI implementation'],
    },
    {
      role: 'UI/UX Design Intern',
      company: 'Brand Nexus',
      employer: 'Brand Nexus Pvt Ltd',
      current: false,
      dates: '16 May to 30 June 2025',
      highlights: [
        'Website design from scratch and mobile app interfaces',
        'Wireframing, prototyping and UI design',
      ],
    },
  ],
  // As Vithesh gave it from the original résumé, not checked against certificates. No years were given.
  education: [
    { qualification: 'B.Tech, Computer Science and Engineering', institution: 'GITAM University', score: '8.2 CGPA' },
    { qualification: 'Intermediate (MPC)', institution: 'Sri Aakash Jr. College', score: '84%' },
    { qualification: 'SSC', institution: 'Slate The School', score: '10.0 GPA' },
  ],
  skills: [
    { name: 'TypeScript', practised: true },
    { name: 'Angular', practised: true },
    { name: 'React Native', practised: true },
    { name: 'AWS', practised: false },
    { name: 'Git', practised: true },
    { name: 'API integration', practised: true },
  ],
  projects: [
    {
      name: 'Rideaze',
      line: 'Android-first app for motorcycle group rides: live group voice, a shared rider map and hazard alerts passed between nearby phones. A team project, still a prototype.',
      tools: 'React Native, TypeScript, Kotlin, LiveKit, WebRTC, MapLibre',
      honour: 'Winner, iQOO Mobile Hackathon 2026, Hyderabad City Battle, Working Professionals',
    },
    {
      name: 'Shiv Raj Nursery',
      role: 'Creator & Developer',
      line: `Website, staff app and shared backend, independently developed for my family's nursery business. ${nurseryStatus}`,
      tools: 'Next.js, React, Flutter, NestJS, Prisma, PostgreSQL',
    },
  ],
  approved: true,
  pdf: '/vithesh-akula-resume.pdf',
};

/** One entry per employer, newest role: what fits on the badge and the pinned sheet. */
export const headlineJobs = resume.experience.filter(
  (job, i, all) => all.findIndex((other) => other.company === job.company) === i,
);

/**
 * Skills under the projects that show them: each project's code holds it and Vithesh's commits
 * reach it (fact sheets in docs/private/). Work done only for an employer is not listed here.
 */
export const toolbox: { group: string; skills: { name: string; used: string }[] }[] = (
  [
    ['Languages', { TypeScript: 'RNP', JavaScript: 'N' }],
    ['Frontend and web', { Angular: 'P', React: 'N', 'Next.js': 'N', 'Tailwind CSS': 'NP' }],
    ['Mobile development', { 'React Native': 'R', Flutter: 'N' }],
    ['Backend and cloud', { 'Node.js': 'RN', NestJS: 'N', Prisma: 'RN', 'Cloudflare R2': 'N', 'REST API integration': 'RN' }],
    ['Databases', { PostgreSQL: 'RN', SQLite: 'N' }],
    ['Connectivity and real-time', { LiveKit: 'R', WebRTC: 'R', 'Google Nearby Connections': 'R', MapLibre: 'R' }],
    ['Development tools', { Git: 'RN' }],
  ] as [string, Record<string, string>][]
).map(([group, skills]) => ({
  group,
  skills: Object.entries(skills).map(([name, where]) => ({
    name,
    used: [...where].map((key) => ({ R: 'Rideaze', N: 'Shiv Raj Nursery', P: 'This site' })[key]).join(', '),
  })),
}));

/** Approved by Vithesh for the public site. */
export const contact: Contact = {
  github: 'https://github.com/vitheshakula',
  linkedin: 'https://www.linkedin.com/in/vithesh-akula',
  email: 'vithesh9104@gmail.com',
};

/**
 * The passage handwritten over and over across the wall, one entry per written line. Supplied by
 * Vithesh and kept exactly as supplied, spelling included.
 */
export const wallWriting = [
  'And blood-black nothingness began to spin.',
  'A system of cells interlinked, within cells interlinked,',
  'Within cells interlinked, within one stem.',
  'And dreadfully distinct against the dark,',
  'A tall white fountain played.',
];

/** Jotted on the notebook page. Names Vithesh likes, nothing more: imply no link with any of them. */
export const jottings = [
  'Martin Scorsese',
  'Tame Impala',
  'Ryan Gosling',
];

/**
 * The reading checklist, on the front of its note. Change a status here. 'unknown' leaves the box
 * empty and says nothing about whether the book has been read: use it until Vithesh confirms.
 */
export const reading: { title: string; status: 'finished' | 'to read' | 'unknown' }[] = [
  { title: 'Crime and Punishment', status: 'unknown' },
  { title: 'Project Hail Mary', status: 'unknown' },
  { title: ' Drive', status: 'unknown' },
];

/** The manuscript on the desk. Its pages are in tokyo-nowaru.ts. */
export const manuscript = { title: 'TOKYO NOWARU' };

/**
 * The notebook, opened: a journal in the first person. DRAFT until Vithesh approves it. Claim no
 * outcomes, users, or client work that has not happened.
 */
export const about = {
  who: "I'm Vithesh, a software engineer. I like building practical things, experimenting with technology, and turning a problem I've noticed into software that deals with it.",
  approachNote: 'This is how I tend to work, not a formal method.',
  approach: ['Observation', 'Investigation', 'Design', 'Implementation', 'Testing', 'Improvement'],
  approachAfter: 'Using a thing shows what I missed, so it goes round again.',
  why: [
    {
      heading: 'At work',
      text: 'At Linkfields I build and integrate enterprise software.',
    },
    {
      heading: 'For a real problem',
      text: "Shiv Raj Nursery is my family's business. I set out to understand where the day-to-day work was difficult, and built a website, a staff app and a backend to address it, on my own.",
    },
    {
      heading: 'Because I want to',
      text: "Rideaze is a passion project: a group-riding app, built with a team, where I get to follow my interest in mobile engineering.",
    },
    {
      heading: 'To keep learning',
      text: "A real project keeps asking for things I don't know yet, and I like finding them out.",
    },
  ],
  towards: [
    "A body of work that's useful and that I can show working.",
    'Offering software development as an independent developer.',
  ],
};

export interface CaseStudy {
  intro: string;
  problem: string;
  features: string[];
  /** A sentence on how the parts work together. */
  approach: string;
  /** Each technology under what it is for. */
  stack: { part: string; with: string[] }[];
  achievement: string;
  status: string;
  /** Real screens, with account details and the rider's whereabouts taken out. All 800 by 1667. */
  shots: { shows: string; src: `/images/portfolio/${string}` }[];
}

/**
 * The Rideaze case study. DRAFT until Vithesh confirms it. Every line is backed by the fact sheet
 * in docs/private/ (not committed): change a claim there first. It is a team project and a
 * prototype: claim no release, users or numbers, no offline voice, and nothing about agreements,
 * credentials, infrastructure or the other contributors.
 */
export const rideaze: CaseStudy = {
  intro:
    'Rideaze is an Android-first app for motorcycle group rides: live group voice and riders on a shared map, with a short-range phone-to-phone link for hazard alerts and positions when mobile data drops.',
  problem:
    'On a group ride it is hard to talk, to know where everyone is, and to stay connected where mobile coverage is unreliable. Dedicated intercom hardware is expensive.',
  features: [
    'Live group voice over the internet',
    'Private ride rooms, joined with a code',
    'Rider presence and connection indicators',
    'Live rider locations on a map',
    'A destination set by the ride host and shared with the group',
    'Nearby riders found over Bluetooth and Wi-Fi',
    'Hazard alerts and positions passed between nearby phones without mobile data',
    'Switching between internet and nearby-phone modes as coverage changes',
  ],
  approach:
    'Voice needs an internet connection. Without one, the nearby-phone link carries hazard alerts and positions, not calls, and only to riders within short range.',
  stack: [
    { part: 'The app', with: ['React Native', 'TypeScript', 'Kotlin'] },
    { part: 'Group voice', with: ['LiveKit', 'WebRTC'] },
    { part: 'Riders nearby', with: ['Google Nearby Connections'] },
    { part: 'Maps', with: ['MapLibre'] },
  ],
  achievement:
    'Winner — iQOO Mobile Hackathon 2026, Hyderabad City Battle, Working Professionals category.',
  status:
    'A team project in active development. It is a prototype: not production-ready and not publicly released. Shared navigation is still being built.',
  shots: [
    { shows: 'Map and group voice', src: '/images/portfolio/rideaze-map-voice.webp' },
    { shows: 'Rider profile', src: '/images/portfolio/rideaze-profile.webp' },
    { shows: 'Home screen', src: '/images/portfolio/rideaze-home.webp' },
  ],
};

/** One document of a case study that reads as a bundle of papers. */
export interface Paper {
  title: string;
  note: string;
  lists: { heading: string; items: string[] }[];
  /** Real screens, 987 by 583, of public pages only. */
  shots?: { shows: string; src: `/images/portfolio/${string}` }[];
}

/**
 * The Shiv Raj Nursery case study. DRAFT until Vithesh confirms it. Every line is backed by the
 * fact sheet in docs/private/ (not committed): change a claim there first. It is Vithesh's
 * family business, not employer or client work. The website and app are live: claim no completed
 * issue-to-payment acceptance, no latest build deployed, no production hardening, no customers or
 * numbers, and nothing about vendors, prices, money, accounts, infrastructure or weak points.
 */
export const nurseryStudy: Paper[] = [
  {
    title: 'Overview',
    note: "Shiv Raj Nursery is my family's plant nursery business. This project gives it a website for customers and an app for keeping track of stock and vendors, both on one shared backend.",
    lists: [
      {
        heading: 'What it is for',
        items: [
          'Showing plants, products and gardening services, and taking bulk-order enquiries',
          'Following plants handed to vendors: what goes out, what comes back and what is owed',
        ],
      },
      { heading: 'My part', items: ['Creator & Developer of all three: the website, the staff app and the backend'] },
    ],
  },
  {
    title: 'System',
    note: 'Neither the website nor the staff app touches the database. Both go through one backend, which holds the rules, the sign-ins and the data.',
    lists: [
      {
        heading: 'Built with',
        items: [
          'Website and content editor: Next.js, React, TypeScript and Tailwind CSS, built for Cloudflare Workers',
          'Staff app: Flutter for Android, with Riverpod and SQLite',
          'Backend: NestJS, Prisma and PostgreSQL, with photographs stored in Cloudflare R2',
        ],
      },
      {
        heading: 'In the code',
        items: [
          'Public pages for plants, soil and fertilisers, gardening services, bulk orders and contact',
          'Enquiry forms that arrive in the content editor',
          'An editor for the catalogue, gallery, homepage photos and site settings',
          'Sign-in with admin, manager and staff roles',
        ],
      },
    ],
    shots: [
      { shows: 'Website homepage', src: '/images/portfolio/nursery-homepage.webp' },
      { shows: 'Plant catalogue', src: '/images/portfolio/nursery-catalogue.webp' },
    ],
  },
  {
    title: 'Operations',
    note: 'A vendor takes plants out and brings the unsold ones back. The app follows that from issue to payment.',
    lists: [
      {
        heading: 'Vendors',
        items: [
          'Open a session and record the plants issued',
          'Record returns, then close the session to bill what was sold',
          'Record cash or UPI payments against the balance',
          'Correct a mistake with a new ledger entry, leaving the old one in place',
          'Record issues, returns, closes and payments without a signal, and send them later',
        ],
      },
      {
        heading: 'Catalogue and stock',
        items: [
          'One plant list shared by the app and the website',
          'Stock counts and adjustments',
          'A plant is public only once someone publishes it',
          'Public pages never receive stock counts or vendor prices',
        ],
      },
    ],
  },
  {
    title: 'Status',
    note: nurseryStatus,
    lists: [
      {
        heading: 'So far',
        items: [
          'The website and the staff app are live',
          'Vendor management and sessions are operational',
          'Testing with vendors began on 22 December 2026, including issuing plants to a vendor',
          'Automated tests for the website, the app and the backend, run locally',
        ],
      },
      {
        heading: 'Still to do',
        items: [
          'Confirm the whole cycle, from issue through returns to payment, in business use',
          'Improve the website and the app from what operational use shows',
        ],
      },
      { heading: 'Not built yet', items: ['Prices that change from a set date', 'Plant photographs inside the staff app'] },
    ],
  },
];

export interface Piece {
  name: string;
  /** What picking it up is for. */
  opens: string;
  /** What its button is called, if not name and opens. */
  action?: string;
  /** Its own address, and the name of that page. */
  path: `/${string}`;
  title: string;
}

// Every interactive piece on the wall and the desk, but for the sticky notes below.
export const pieces: Record<
  'rideaze' | 'notebook' | 'quote' | 'nursery' | 'skills' | 'resume' | 'badge' | 'card' | 'manuscript',
  Piece
> = {
  rideaze: { name: 'Rideaze whiteboard', opens: 'Case study', path: '/projects/rideaze', title: 'Rideaze' },
  notebook: { name: 'Notebook page', opens: 'About me', path: '/about', title: 'About me' },
  quote: { name: 'Quote note', opens: 'Journal entry', path: '/quote', title: 'Journal entry' },
  nursery: {
    name: 'Shiv Raj Nursery papers',
    opens: 'Case study',
    path: '/projects/shiv-raj-nursery',
    title: 'Shiv Raj Nursery',
  },
  skills: { name: 'Skill notes', opens: 'Skills in detail', path: '/skills', title: 'Skills' },
  resume: { name: 'Résumé', opens: 'Résumé preview', path: '/resume', title: 'Résumé' },
  badge: { name: 'Work badge', opens: 'Experience', path: '/experience', title: 'Experience' },
  card: { name: 'Visiting card', opens: 'Contact', path: '/contact', title: 'Contact' },
  manuscript: { name: 'Tokyo Nowaru', opens: 'Manuscript', path: '/manuscript', title: 'Tokyo Nowaru' },
};

/** The pinned photograph. Only a mark on the wall's own address, so Back closes it but it has no page. */
export const portrait: Piece = {
  name: 'Photograph',
  opens: 'Portrait',
  action: `View portrait of ${person.name}`,
  path: '/#portrait',
  title: `Portrait of ${person.name}`,
};

/** A sticky note, one per category. It is a piece too, with its own address. */
export interface Note extends Piece {
  /** What it says on the wall. */
  short: string;
  /** The front. Only what a project, a document or Vithesh's own account shows. */
  front: { label: string; text?: string }[] | 'reading';
  /** Carries the red stamp, whether or not the résumé is approved. */
  unchecked?: boolean;
  /** The back: his own words, or null for bare paper. */
  back: { words: string } | null;
}

const note = (slug: string, title: string) => ({
  name: `${title} note`,
  opens: 'Both sides',
  path: `/notes/${slug}` as const,
  title,
});
const skill = (name: string) => toolbox.flatMap((pile) => pile.skills).find((s) => s.name === name)!;
const onAnotherNote = [skill('Cloudflare R2'), skill('Git')];

// Skills come from the toolbox and the résumé, so there is one list to keep right.
export const notes: Note[] = [
  {
    ...note('technical-skills', 'Technical skills'),
    short: 'Technical skills',
    front: toolbox
      .map((pile) => ({ label: pile.group, skills: pile.skills.filter((s) => !onAnotherNote.includes(s)) }))
      .filter((pile) => pile.skills.length)
      .map((pile) => ({ label: pile.label, text: pile.skills.map((s) => s.name).join(', ') })),
    back: { words: 'Claude handles it.' },
  },
  {
    ...note('aws', 'AWS services'),
    short: 'AWS',
    front: [...awsServices.map((label) => ({ label })), ],
    unchecked: true,
    back: { words: 'Remember the pricing.' },
  },
  {
    ...note('cloudflare', 'Cloudflare services'),
    short: 'Cloudflare',
    // Both are in the nursery's code: see nurseryStudy, System.
    front: [
      { label: 'R2', },
      { label: 'Workers', },
      { label: 'Registrer', },
    ],
    back: null,
  },
  {
    ...note('hosting', 'Neon, Render and Vercel'),
    short: 'Neon, Render, Vercel',
    // Named by Vithesh. Only Vercel has evidence here (vercel.json), so only it says more.
    front: [{ label: 'Neon' }, { label: 'Render' }, { label: 'Vercel' }],
    back: { words: 'Demo free tier.' },
  },
  {
    ...note('git', 'Git'),
    short: 'Git',
    front: [{ label: 'Used in', text: skill('Git').used }],
    back: null,
  },
  {
    ...note('reading', 'Reading checklist'),
    short: 'Reading',
    front: 'reading',
    back: null,
  },
];

/** Everything that opens. */
export const allPieces: Piece[] = [...Object.values(pieces), ...notes];
