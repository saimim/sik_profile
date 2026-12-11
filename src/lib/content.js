// One place that reads every content file in src/data and prepares it for the pages.
// The admin (Pages CMS) edits those files; nothing here needs to change when content changes.
import { marked } from 'marked';
import siteData from '../data/site.json';
import aboutData from '../data/about.json';
import skillsData from '../data/skills.json';
import awardsData from '../data/awards.json';
import publicationsData from '../data/publications.json';
import labelsData from '../data/labels.json';
import homeData from '../data/home.json';

/* ---------- small helpers ---------- */

const list = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : []);
export const text = (v) => (v == null ? '' : String(v).trim());

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Prefix internal paths with the site's base path; leave full URLs and anchors alone. */
export const href = (p = '/') => {
  const s = text(p);
  if (!s) return `${base}/`;
  if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(s)) return s;
  return `${base}${s.startsWith('/') ? s : `/${s}`}`;
};

export const md = (s) => marked.parse(text(s));

export const slugify = (s) =>
  text(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'section';

/* ---------- headings and labels ---------- */

// Every heading, button and small label on the site. The admin form "Headings and labels"
// edits src/data/labels.json; anything left empty there falls back to the wording below.
const labelDefaults = {
  general: {
    onThisPage: 'On this page',
    skipToContent: 'Skip to content',
    lastUpdated: 'Last updated',
    present: 'Present',
    since: 'since',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAuto: 'Auto',
  },
  about: {
    biography: 'Biography',
    interests: 'Research interests',
    facts: 'At a glance',
    gallery: 'Gallery',
  },
  experience: {
    academicShort: 'Academic',
    academic: 'Academic experience',
    otherShort: 'Non-academic',
    other: 'Non-academic experience',
    skills: 'Skills',
    moreSkills: 'More skills',
    levelAdvanced: 'Advanced',
    levelProficient: 'Proficient',
    levelLearning: 'Learning',
  },
  education: {
    universityShort: 'University',
    university: 'University degrees',
    school: 'School and college',
    certifications: 'Certifications and courses',
    awards: 'Honours and awards',
    result: 'Result',
    thesis: 'Thesis',
    supervisor: 'Supervisor',
  },
  research: {
    areas: 'Research areas',
    projects: 'Research projects',
    publications: 'Publications',
    otherProjects: 'Other projects',
    typeJournal: 'Journal article',
    typeConference: 'Conference paper',
    typePreprint: 'Preprint',
    typeThesis: 'Thesis',
    typeChapter: 'Book chapter',
    typeOther: 'Other',
  },
  blog: {
    articles: 'Articles',
    notes: 'Notes',
    article: 'Article',
    note: 'Note',
    back: 'Back to all posts',
  },
  contact: {
    touch: 'Get in touch',
    profiles: 'Profiles',
    cv: 'CV',
    cvIntro: 'The full record of my education, experience and publications, as a PDF.',
    affiliation: 'Affiliation',
    basedIn: 'Based in',
    status: 'Status',
  },
  notFound: {
    title: 'Page not found',
    text: 'This address does not match any page on the site. It may have been moved or renamed.',
    home: 'Home',
  },
};

export const L = Object.fromEntries(
  Object.entries(labelDefaults).map(([group, items]) => [
    group,
    Object.fromEntries(Object.entries(items).map(([key, fallback]) => [key, text(labelsData?.[group]?.[key]) || fallback])),
  ]),
);

/* ---------- dates ---------- */

export const toDate = (v) => {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dayFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const monthYear = (v) => (toDate(v) ? monthFmt.format(toDate(v)) : '');
export const longDate = (v) => (toDate(v) ? dayFmt.format(toDate(v)) : '');
export const isoDate = (v) => (toDate(v) ? toDate(v).toISOString().slice(0, 10) : '');
export const yearOf = (v) => (toDate(v) ? toDate(v).getUTCFullYear() : null);

/** "Jan 2025 – Present" */
export const period = (start, end) => {
  const a = monthYear(start);
  const b = toDate(end) ? monthYear(end) : L.general.present;
  return a ? `${a} – ${b}` : b;
};
/** "2021 – 2025" */
export const yearRange = (start, end) => {
  const a = yearOf(start);
  const b = toDate(end) ? yearOf(end) : L.general.present;
  if (!a) return String(b);
  return a === b ? String(a) : `${a} – ${b}`;
};

const time = (v) => (toDate(v) ? toDate(v).getTime() : 0);
const newestFirst = (a, b) => {
  // Current positions (no end date) first, then by start date.
  const aNow = toDate(a.end) ? 0 : 1;
  const bNow = toDate(b.end) ? 0 : 1;
  return bNow - aNow || time(b.start) - time(a.start);
};

/* ---------- site settings ---------- */

export const site = {
  name: 'Your Name',
  shortName: '',
  role: '',
  affiliation: '',
  location: '',
  tagline: '',
  intro: '',
  status: '',
  photo: '',
  cv: '',
  email: '',
  description: '',
  footer: '',
  ...siteData,
};
site.socials = list(siteData.socials).filter((s) => text(s.label) && text(s.url));

const themeSettings = siteData.theme || {};
export const defaultTheme = ['light', 'dark', 'system'].includes(themeSettings.default) ? themeSettings.default : 'system';
export const accent = /^#[0-9a-f]{6}$/i.test(text(themeSettings.accent)) ? text(themeSettings.accent) : '#A4243B';

/** Name used in the header; falls back to the full name. */
export const headerName = text(site.shortName) || text(site.name);

// First letter of the first and last word of the name, for the photo placeholder and the tab icon.
const nameWords = text(site.name).split(/\s+/).filter(Boolean);
export const initials = [nameWords[0], nameWords.length > 1 ? nameWords[nameWords.length - 1] : '']
  .map((w) => (w ? w[0] : ''))
  .join('')
  .toUpperCase();

const sameName = (a, b) => {
  const norm = (s) => text(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return norm(a) !== '' && norm(a) === norm(b);
};

const pagePaths = {
  about: '/about/',
  experience: '/experience/',
  education: '/education/',
  research: '/research/',
  blog: '/blog/',
  contact: '/contact/',
};
const defaultLabels = {
  about: 'About',
  experience: 'Experience',
  education: 'Education',
  research: 'Research',
  blog: 'Blog',
  contact: 'Contact',
};
const navSettings = list(siteData.navigation).filter((i) => pagePaths[i.page]);

const builtInNav = (navSettings.length ? navSettings : Object.keys(pagePaths).map((page) => ({ page })))
  .filter((i) => i.show !== false)
  .map((i) => ({ page: i.page, label: text(i.label) || defaultLabels[i.page], href: href(pagePaths[i.page]) }));

/** Title and introduction for a page, as set in the admin. */
export const pageInfo = (page) => {
  const item = navSettings.find((i) => i.page === page) || {};
  return { title: text(item.label) || defaultLabels[page], intro: text(item.intro) };
};

/* ---------- home page ---------- */

const blockDefaults = {
  publications: { title: 'Publications', link: 'See all research', count: 3 },
  projects: { title: 'Projects', link: 'See all projects', count: 4 },
  posts: { title: 'Recent writing', link: 'See all posts', count: 3 },
};
const homeButtons = homeData.buttons || {};
const homeBlocks = list(homeData.blocks).filter((b) => blockDefaults[b.type]);

export const home = {
  buttons: {
    cv: text(homeButtons.cv) || 'Download CV',
    contact: text(homeButtons.contact) || 'Contact me',
    about: text(homeButtons.about) || 'About me',
    showContact: homeButtons.showContact !== false,
    showAbout: homeButtons.showAbout !== false,
  },
  /** Blocks under the introduction, in the order set in the admin. */
  blocks: (homeBlocks.length ? homeBlocks : Object.keys(blockDefaults).map((type) => ({ type })))
    .filter((b) => b.show !== false)
    .map((b) => ({
      type: b.type,
      title: text(b.title) || blockDefaults[b.type].title,
      link: text(b.link) || blockDefaults[b.type].link,
      count: Math.max(1, Math.min(Number(b.count) || blockDefaults[b.type].count, 12)),
    })),
};

/* ---------- about ---------- */

export const about = {
  lede: text(aboutData.lede),
  bio: text(aboutData.bio),
  interests: list(aboutData.interests).filter((i) => text(i.title)),
  facts: list(aboutData.facts).filter((f) => text(f.label) && text(f.value)),
  sections: list(aboutData.sections).filter((s) => text(s.title)),
  gallery: list(aboutData.gallery).filter((g) => text(g.image)),
};

/* ---------- collections (one Markdown file per entry) ---------- */

const fileSlug = (path) => path.split('/').pop().replace(/\.(md|markdown)$/i, '');
const collect = (modules) =>
  Object.entries(modules).map(([path, mod]) => ({
    ...(mod.frontmatter || {}),
    slug: fileSlug(path),
    Content: mod.Content,
    hasBody: typeof mod.rawContent === 'function' ? mod.rawContent().trim().length > 0 : true,
    headings: typeof mod.getHeadings === 'function' ? mod.getHeadings() : [],
  }));

export const experience = collect(import.meta.glob('../data/experience/*.md', { eager: true })).sort(newestFirst);
export const academicExperience = experience.filter((e) => e.type !== 'non-academic');
export const otherExperience = experience.filter((e) => e.type === 'non-academic');

export const education = collect(import.meta.glob('../data/education/*.md', { eager: true })).sort(newestFirst);
export const degrees = education.filter((e) => e.kind !== 'certification' && e.kind !== 'school');
export const schools = education.filter((e) => e.kind === 'school');
export const certifications = education.filter((e) => e.kind === 'certification');

export const projects = collect(import.meta.glob('../data/projects/*.md', { eager: true }))
  .filter((p) => p.draft !== true)
  .map((p) => ({ ...p, tags: list(p.tags), links: list(p.links).filter((l) => text(l.label) && text(l.url)) }))
  .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || text(a.title).localeCompare(text(b.title)));
export const researchProjects = projects.filter((p) => p.kind !== 'project');
export const otherProjects = projects.filter((p) => p.kind === 'project');
export const featuredProjects = projects.filter((p) => p.featured === true);

export const posts = collect(import.meta.glob('../data/blog/*.md', { eager: true }))
  .filter((p) => p.draft !== true)
  .map((p) => ({ ...p, slug: p.slug.replace(/^\d{4}-\d{2}-\d{2}-/, ''), tags: list(p.tags) }))
  .sort((a, b) => time(b.date) - time(a.date));
export const articles = posts.filter((p) => p.kind !== 'note');
export const notes = posts.filter((p) => p.kind === 'note');

/* ---------- lists kept in single files ---------- */

export const awards = list(awardsData)
  .filter((a) => text(a.title))
  .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));

export const publicationTypes = {
  journal: L.research.typeJournal,
  conference: L.research.typeConference,
  preprint: L.research.typePreprint,
  thesis: L.research.typeThesis,
  chapter: L.research.typeChapter,
  other: L.research.typeOther,
};
export const publications = list(publicationsData)
  .filter((p) => text(p.title))
  .map((p) => ({
    ...p,
    // The site owner's name is marked so it can be shown in bold in author lists.
    authorList: text(p.authors)
      .split(/\s*,\s*/)
      .filter(Boolean)
      .map((name) => ({ name, me: sameName(name, site.name) })),
  }))
  .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));

/* ---------- skills timeline ---------- */

const thisYear = new Date().getFullYear();
const skillLevels = ['advanced', 'proficient', 'learning'];
export const skillLevelLabels = {
  advanced: L.experience.levelAdvanced,
  proficient: L.experience.levelProficient,
  learning: L.experience.levelLearning,
};

const cleanSkills = list(skillsData.skills)
  .filter((s) => text(s.name))
  .map((s) => {
    // A skill with a start year is drawn on the timeline; one without is shown in a plain list.
    const startYear = Number(s.start);
    const start = startYear > 1900 ? Math.min(startYear, thisYear) : null;
    const end = start && Number(s.end) ? Math.max(Math.min(Number(s.end), thisYear), start) : null;
    return {
      name: text(s.name),
      category: text(s.category) || L.experience.skills,
      start,
      end,
      level: skillLevels.includes(s.level) ? s.level : '',
    };
  });

const dated = cleanSkills.filter((s) => s.start);
const undated = cleanSkills.filter((s) => !s.start);
const byCategory = (items) =>
  [...new Set(items.map((s) => s.category))].map((category) => ({
    category,
    skills: items.filter((s) => s.category === category),
  }));
const firstYear = dated.length ? Math.min(...dated.map((s) => s.start)) : thisYear;

export const skills = {
  intro: text(skillsData.intro),
  count: cleanSkills.length,
  timelineCount: dated.length,
  hasLevels: dated.some((s) => s.level),
  firstYear,
  lastYear: thisYear,
  years: Array.from({ length: thisYear - firstYear + 1 }, (_, i) => firstYear + i),
  /** Skills with a start year, grouped, earliest first. */
  groups: byCategory(dated).map((g) => ({
    ...g,
    skills: [...g.skills].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name)),
  })),
  /** Skills without a start year, grouped, in the order entered. */
  listed: byCategory(undated),
};

/* ---------- owner sign-in page ---------- */

// Addresses already used by the site; an extra page or the sign-in page cannot take one of these.
const reserved = ['about', 'experience', 'education', 'research', 'blog', 'contact', '404', 'uploads', 'favicon-svg'];
const adminSettings = siteData.admin || {};
const adminPath = slugify(adminSettings.path || 'admin');
const passwordCode = text(adminSettings.passwordCode);

export const admin = {
  /** Address of the hidden sign-in page, set in the admin. */
  path: reserved.includes(adminPath) ? 'admin' : adminPath,
  /**
   * The owner panel, encrypted with the owner's password (see scripts/set-password.mjs).
   * Format: v1.<rounds>.<salt>.<iv>.<encrypted data>. The password is never stored.
   */
  passwordCode: /^v1\.\d{6,7}\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{24,}$/.test(passwordCode) ? passwordCode : '',
  /** Whether the © sign in the footer links to the sign-in page. */
  footerDoor: adminSettings.footerDoor !== false,
};

/* ---------- extra pages created in the admin ---------- */

export const customPages = collect(import.meta.glob('../data/pages/*.md', { eager: true }))
  .filter((p) => p.draft !== true && text(p.title))
  .filter((p) => !reserved.includes(p.slug) && p.slug !== admin.path)
  .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || text(a.title).localeCompare(text(b.title)));

/* ---------- top menu ---------- */

const extraNav = customPages
  .filter((p) => p.menu !== false)
  .map((p) => ({ page: `custom:${p.slug}`, label: text(p.title), href: href(`/${p.slug}/`) }));
const contactAt = builtInNav.findIndex((i) => i.page === 'contact');

/** Links shown in the top menu: built-in pages in the order set in the admin, extra pages just before Contact. */
export const nav =
  contactAt === -1 ? [...builtInNav, ...extraNav] : [...builtInNav.slice(0, contactAt), ...extraNav, ...builtInNav.slice(contactAt)];
