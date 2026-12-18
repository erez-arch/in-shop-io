// Writes en/index.html from index.html: the same page, already in English in the markup,
// so https://in-shop.io/en/ opens in English with no flash of Hebrew and crawlers read English.
// Run after every change to index.html:   node tools/build-en.mjs
// (the GitHub Action "en page" runs it on every push and commits the result when it changed).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let s = readFileSync(join(root, 'index.html'), 'utf8');

function swap(from, to, { all = false } = {}) {
  const n = s.split(from).length - 1;
  if (n === 0 || (!all && n !== 1)) { throw new Error(`build-en: expected ${all ? 'some' : 'one'} "${from}", found ${n}`); }
  s = s.split(from).join(to);
}

const heTitle = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || 'INSHOP';

// the document itself
swap('<html lang="he" dir="rtl">',
  `<html lang="en" dir="ltr" data-lang-fixed="en" data-title-he="${heTitle.replace(/"/g, '&quot;')}">`);
swap(`<title>${heTitle}</title>`, '<title>INSHOP — autonomous retail</title>');
swap('<link rel="canonical" href="https://in-shop.io/">', '<link rel="canonical" href="https://in-shop.io/en/">');
swap('<meta property="og:url" content="https://in-shop.io/">', '<meta property="og:url" content="https://in-shop.io/en/">');
swap('<meta property="og:locale" content="he_IL">', '<meta property="og:locale" content="en_US">');
swap('<meta property="og:locale:alternate" content="en_US">', '<meta property="og:locale:alternate" content="he_IL">');
swap('<div class="page">', '<div class="page" dir="ltr" lang="en">');
swap('aria-label="Switch language">EN</button>', 'aria-label="Switch language">עברית</button>');

// the files next to the page live one folder up
for (const f of ['logo.png', 'clip.mp4']) {
  s = s.replace(new RegExp(`(src|href)="${f.replace('.', '\\.')}"`, 'g'), `$1="../${f}"`);
}

// every translated span already carries its English text
let spans = 0;
s = s.replace(/<span class="([^"]*\bt9n\b[^"]*)"([^>]*)>([^<]*)<\/span>/g, (m, cls, attrs, inner) => {
  const en = attrs.match(/\sdata-en="([^"]*)"/);
  if (!en) { return m; }
  spans++;
  return `<span class="${cls}"${attrs}>${en[1]}</span>`;
});
if (spans < 100) { throw new Error(`build-en: only ${spans} translated spans found, the markup changed`); }

const out = join(root, 'en', 'index.html');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, s);
console.log(`en/index.html written (${spans} spans in English)`);
