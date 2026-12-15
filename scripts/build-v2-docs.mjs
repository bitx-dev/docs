// Splits MERCHANT_API_V2.md into the VitePress pages under docs/v2.
//
//   node scripts/build-v2-docs.mjs          write the pages
//   node scripts/build-v2-docs.mjs --check  fail if the pages differ from the source
//
// MERCHANT_API_V2.md is the source of truth: edit it, then run this script.
// A new section in the source needs a line in the page maps below and an entry
// in the '/v2/' sidebar of docs/.vitepress/config.ts.
//
// These pages are the documentation of the site. The API v1 pages are separate
// and hand-written: see docs/.vitepress/config/api-versions.ts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceFile = path.join(root, 'MERCHANT_API_V2.md');
const outDir = path.join(root, 'docs', 'v2');
const check = process.argv.includes('--check');

// Top-level sections of the source, and the page each one becomes.
const GUIDE_PAGES = {
  'Quickstart': 'quickstart',
  'Authentication': 'authentication',
  'Making requests': 'making-requests',
  'Errors': 'errors',
  'Accept payments with payment links': 'payment-links',
  'Sell subscriptions': 'subscriptions',
  'Webhooks': 'webhooks',
  'Testing': 'testing',
  'Go-live checklist': 'go-live-checklist',
  'Migrate from API v1': 'migrate-from-v1',
};

// Sections of "API reference" that stay on its first page.
const REFERENCE_INDEX_SECTIONS = ['All endpoints', 'Common errors'];

// The other sections of "API reference" get a page each.
const REFERENCE_PAGES = {
  'Account': 'reference/account',
  'Currencies': 'reference/currencies',
  'Networks': 'reference/networks',
  'Customers': 'reference/customers',
  'Payment links': 'reference/payment-links',
  'Payments': 'reference/payments',
  'Plans': 'reference/plans',
  'Subscriptions': 'reference/subscriptions',
  'Charges': 'reference/charges',
  'Events': 'reference/events',
  'Webhook endpoints': 'reference/webhook-endpoints',
  'Test helpers': 'reference/test-helpers',
};

// Pages whose first paragraph does not work as a description.
const DESCRIPTIONS = {
  'making-requests': 'Request and response format, idempotent requests, pagination, expanding related objects, metadata, rate limits and versioning in the BITXpay Merchant API v2.',
  'errors': 'How the BITXpay Merchant API v2 reports errors, what each error code means, and when to send a request again.',
  'testing': 'How to test a BITXpay integration: test mode, the sandbox and the API console.',
  'go-live-checklist': 'What to check before you accept real payments with the BITXpay Merchant API v2.',
  'reference/index': 'Every endpoint of the BITXpay Merchant API v2 with its scope, and the errors that all endpoints share.',
};

// Tabs of an example, in the order they show.
const EXAMPLE_TABS = { js: 'Node.js', python: 'Python', php: 'PHP', json: 'JSON body' };

function fail(message) {
  console.error(`build-v2-docs: ${message}`);
  process.exit(1);
}

// True for every line that is part of a fenced code block.
function codeMask(lines) {
  let open = false;
  return lines.map((line) => {
    if (/^\s*```/.test(line)) {
      open = !open;
      return true;
    }
    return open;
  });
}

const headingOf = (line) => /^(#{1,6}) +(.+?)\s*$/.exec(line);

// The anchor GitHub gives a heading. The links in the source use it.
const sourceSlug = (title) => title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');

// The anchor VitePress gives a heading.
const pageSlug = (title) => title
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[\u0000-\u001f]/g, '')
  .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
  .replace(/-{2,}/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/^(\d)/, '_$1')
  .toLowerCase();

const pageUrl = (file) => `/v2/${file.replace(/(^|\/)index$/, '$1')}`;

// Cuts lines into the text before the first heading of a level, and one section for each heading.
function splitAt(lines, level) {
  const mask = codeMask(lines);
  const intro = [];
  const sections = [];
  lines.forEach((line, i) => {
    const heading = mask[i] ? null : headingOf(line);
    if (heading && heading[1].length === level) {
      sections.push({ title: heading[2], body: [] });
    } else {
      (sections.length ? sections.at(-1).body : intro).push(line);
    }
  });
  return { intro, sections };
}

function trimBlankLines(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  return lines.slice(start, end);
}

// Adds lines to a page, with their headings moved up by `shift` levels.
const pages = new Map();
function add(file, lines, shift) {
  const mask = codeMask(lines);
  const shifted = lines.map((line, i) => {
    const heading = mask[i] ? null : headingOf(line);
    if (!heading) return line;
    const level = heading[1].length - shift;
    if (level < 1) fail(`"${heading[2]}" cannot move up ${shift} levels.`);
    return `${'#'.repeat(level)} ${heading[2]}`;
  });
  if (!pages.has(file)) pages.set(file, []);
  const page = pages.get(file);
  if (page.length) page.push('');
  page.push(...trimBlankLines(shifted));
}

// 1. Cut the source into pages.

const source = fs.readFileSync(sourceFile, 'utf8').replace(/\r\n/g, '\n');
const top = splitAt(source.split('\n'), 2);
const anchors = new Map(); // anchor in the source -> { file, anchor on the page }

add('index', top.intro, 0);
for (const { title, body } of top.sections) {
  if (title === 'Contents') {
    continue; // the sidebar replaces it
  } else if (title === 'Overview') {
    add('index', body, 1);
    anchors.set('overview', { file: 'index', anchor: '' });
  } else if (title === 'Support') {
    add('index', [`## ${title}`, ...body], 0);
  } else if (title === 'API reference') {
    const reference = splitAt(body, 3);
    add('reference/index', [`## ${title}`, ...reference.intro], 1);
    for (const section of reference.sections) {
      if (REFERENCE_INDEX_SECTIONS.includes(section.title)) {
        add('reference/index', [`### ${section.title}`, ...section.body], 1);
      } else if (REFERENCE_PAGES[section.title]) {
        add(REFERENCE_PAGES[section.title], [`### ${section.title}`, ...section.body], 2);
      } else {
        fail(`The API reference has a new section, "${section.title}". Add it to REFERENCE_PAGES and to the sidebar.`);
      }
    }
  } else if (GUIDE_PAGES[title]) {
    add(GUIDE_PAGES[title], [`## ${title}`, ...body], 1);
  } else {
    fail(`The source has a new section, "${title}". Add it to GUIDE_PAGES and to the sidebar.`);
  }
}

const expected = [...Object.values(GUIDE_PAGES), ...Object.values(REFERENCE_PAGES), 'index', 'reference/index'];
for (const file of expected) {
  if (!pages.has(file)) fail(`The source no longer has the section of ${file}.md. Remove it from the page maps and the sidebar.`);
}

// 2. Find where every heading went, so links between sections still work.

for (const [file, lines] of pages) {
  const mask = codeMask(lines);
  const onPage = new Set();
  lines.forEach((line, i) => {
    const heading = mask[i] ? null : headingOf(line);
    if (!heading) return;
    const anchor = heading[1].length === 1 ? '' : pageSlug(heading[2]);
    if (onPage.has(anchor)) fail(`${file}.md has two headings named "${heading[2]}".`);
    onPage.add(anchor);
    const from = sourceSlug(heading[2]);
    if (anchors.has(from)) fail(`The source has two headings with the anchor #${from}.`);
    anchors.set(from, { file, anchor });
  });
}

function rewriteLinks(line, file) {
  return line.replace(/\]\(#([^)\s]+)\)/g, (_, from) => {
    const target = anchors.get(from);
    if (!target) fail(`${file}.md links to #${from}, which is not a heading in the source.`);
    if (target.file === file) return `](${target.anchor ? `#${target.anchor}` : pageUrl(file)})`;
    return `](${pageUrl(target.file)}${target.anchor ? `#${target.anchor}` : ''})`;
  });
}

// 3. Turn GitHub markdown into what the site uses.

// "> **Warning:** text" becomes a warning box, and "> **Note:** text" an info box.
function callout(line) {
  const match = /^> \*\*(Warning|Note):\*\* (.+)$/.exec(line);
  return match ? [`::: ${match[1] === 'Warning' ? 'warning' : 'info'}`, match[2], ':::'] : [line];
}

// Reads lines that hold only fenced code blocks. Returns null if they hold anything else.
function fencedBlocks(lines) {
  const blocks = [];
  let block = null;
  for (const line of lines) {
    if (block) {
      if (line === '```') {
        blocks.push(block);
        block = null;
      } else {
        block.lines.push(line);
      }
    } else if (/^```\w+$/.test(line)) {
      block = { lang: line.slice(3), lines: [] };
    } else if (line.trim() !== '') {
      return null;
    }
  }
  return block ? null : blocks;
}

// An example followed by a <details> block with the other languages becomes one group of tabs.
function groupExamples(lines, file) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] !== '<details>') {
      out.push(lines[i]);
      continue;
    }
    const end = lines.indexOf('</details>', i);
    if (end < 0) fail(`${file}.md has a <details> block that does not end.`);
    const others = fencedBlocks(lines.slice(i + 1, end).filter((line) => !/^<summary>.*<\/summary>$/.test(line)));

    while (out.length && out.at(-1) === '') out.pop();
    let start = out.length - 2;
    while (start >= 0 && !out[start].startsWith('```')) start--;
    const first = out.at(-1) === '```' && start >= 0 ? fencedBlocks(out.slice(start)) : null;
    if (!others || !first) fail(`${file}.md has a <details> block that is not a list of examples after an example.`);
    out.length = start;

    const order = Object.keys(EXAMPLE_TABS);
    const blocks = [...first, ...others];
    for (const block of blocks) {
      if (!EXAMPLE_TABS[block.lang]) fail(`${file}.md has an example in "${block.lang}". Add it to EXAMPLE_TABS.`);
    }
    blocks.sort((a, b) => order.indexOf(a.lang) - order.indexOf(b.lang));

    out.push('::: code-group', '');
    for (const block of blocks) {
      out.push(`\`\`\`${block.lang} [${EXAMPLE_TABS[block.lang]}]`, ...block.lines, '```', '');
    }
    out.push(':::');
    i = end;
  }
  return out;
}

// The first sentences of the page, as plain text.
function describe(lines, file) {
  if (DESCRIPTIONS[file]) return DESCRIPTIONS[file];
  const mask = codeMask(lines);
  const paragraph = lines.find((line, i) => !mask[i] && /^[A-Z]/.test(line));
  if (!paragraph) fail(`${file}.md has no paragraph to use as its description. Add one to DESCRIPTIONS.`);
  const text = paragraph.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '');
  let description = '';
  for (const sentence of text.split(/(?<=\.)\s+/)) {
    if (description && description.length + sentence.length > 160) break;
    description += (description ? ' ' : '') + sentence;
  }
  return description;
}

const NOTICE = '<!-- Generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs. Edit the source, then run `npm run docs:v2`. -->';

function render(file, lines) {
  const mask = codeMask(lines);
  let body = lines.flatMap((line, i) => {
    if (mask[i]) return [line];
    const text = rewriteLinks(line, file)
      .replace(/\bThis document\b/g, 'This documentation')
      .replace(/\bin this document\b/g, 'in this documentation');
    return callout(text);
  });
  body = groupExamples(body, file);

  const heading = headingOf(body[0]);
  if (!heading || heading[1].length !== 1) fail(`${file}.md does not start with its title.`);
  const title = file === 'index' ? 'Merchant API v2' : heading[2];

  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(describe(body.slice(1), file))}`,
    '---',
    '',
    NOTICE,
    '',
    ...body,
    '',
  ].join('\n');
}

// 4. Write the pages, or compare them with the ones on disk.

const outputs = new Map([...pages].map(([file, lines]) => [`${file}.md`, render(file, lines)]));

function existingPages(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return existingPages(path.join(dir, entry.name), `${prefix}${entry.name}/`);
    return entry.name.endsWith('.md') ? [`${prefix}${entry.name}`] : [];
  });
}

const stale = existingPages(outDir).filter((name) => !outputs.has(name));

if (check) {
  const different = [...outputs].filter(([name, content]) => {
    const target = path.join(outDir, name);
    return !fs.existsSync(target) || fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== content;
  }).map(([name]) => name);
  if (different.length || stale.length) {
    for (const name of different) console.error(`docs/v2/${name} differs from MERCHANT_API_V2.md`);
    for (const name of stale) console.error(`docs/v2/${name} has no section in MERCHANT_API_V2.md`);
    fail('Run `npm run docs:v2`.');
  }
  console.log(`docs/v2 matches MERCHANT_API_V2.md (${outputs.size} pages).`);
} else {
  for (const [name, content] of outputs) {
    const target = path.join(outDir, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  for (const name of stale) fs.rmSync(path.join(outDir, name));
  console.log(`Wrote ${outputs.size} pages to docs/v2${stale.length ? `, removed ${stale.length} old ones` : ''}.`);
}
