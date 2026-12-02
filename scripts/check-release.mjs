import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { stripScriptBodies } from './strip-script-bodies.mjs';

const root = resolve('dist');
const origin = 'https://debsuvra.github.io';
const site = new URL(origin);
const required = [
  'index.html', '404.html', 'feed.xml', 'rss.xml', 'robots.txt',
  'sitemap-index.xml', 'search/index.html', 'pagefind/pagefind.js', 'social/lab-and-forge.png',
  'science/experiments/nematic-defects/index.html', 'engineering/projects/tensorflow-windows-gpu/index.html',
  'figures/optics-plate.png', 'figures/optics-crossed.png',
  'fonts/stix-two-text-OFL.txt', 'fonts/b612-OFL.txt',
];

for (const file of required) assert((await stat(join(root, file))).isFile(), file);

const paths = await readdir(root, { recursive: true });
assert(!paths.some((path) => /(?:^|\/)(?:concepts|testing-mathjax|Gemfile|_posts)(?:\/|\.|$)/.test(path)));
const files = new Set(paths);
for (const path of paths.filter((file) => file.endsWith('.html'))) {
  const html = await readFile(join(root, path), 'utf8');
  assert(!/polyfill\.io|mathjax@3|jekyllrb\.com|\/concepts\//i.test(html), path);
  const directory = dirname(path);
  const base = new URL(`/${directory === '.' ? '' : directory + '/'}`, site);
  const markup = stripScriptBodies(html);
  for (const [, double, single, bare] of markup.matchAll(/\b(?:href|src)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    const href = double ?? single ?? bare;
    if (!href || href.startsWith('#')) continue;
    const url = new URL(href.replaceAll('&amp;', '&'), base);
    if (url.origin !== site.origin) continue;
    const target = decodeURIComponent(url.pathname).slice(1);
    assert(files.has(target) || files.has(target.replace(/\/$/, '') + '/index.html') ||
      target === '' || files.has(target + 'index.html'), `${path} -> ${href}`);
  }
}
for (const path of paths.filter((file) => file.endsWith('.css'))) {
  // Browsers reject a timeline inside the animation shorthand, so minification must leave it as a longhand.
  const css = await readFile(join(root, path), 'utf8');
  assert.doesNotMatch(css, /animation:[^;{}]*\b(?:scroll|view)\(/, `${path}: animation-timeline folded into the shorthand`);
  // Fonts and figure stills are referenced from CSS, which the HTML link check above doesn't see.
  for (const [, target] of css.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)) {
    assert(files.has(decodeURIComponent(target).slice(1)), `${path} -> ${target}`);
  }
}
console.log('Release routes, internal links, search assets, metadata files, stylesheet and retirement checks passed.');
