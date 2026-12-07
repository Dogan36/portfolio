// Post-build step (npm run build): start the application bundle after the page has loaded instead of with the document.
//
// The prerendered pages are complete without JavaScript, so the page does not need the 350 KB bundle to show its content.
// `<script type="module">` is already non-blocking in the browser, but it still competes with the document, the portrait
// and the fonts for the same connection, and a throttled connection (Lighthouse mobile: 1.6 Mbit/s) makes that visible:
// the first paint waited for roughly 800 KB instead of the 200 KB it needs. The loader below requests polyfills + main
// once the page has loaded: the document, the stylesheet, the fonts and the hero portrait (everything below the first
// screen is loading="lazy") have the connection to themselves until then. Order is kept: polyfills (zone.js) before main.
//
// Without JavaScript nothing changes: the pages never needed the bundle to be readable. With reduced motion the hero is
// the finished state either way (index.html sets the portal classes before the first paint, hero.component.ts opens it).
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist/portfolio/browser';

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'assets' || name === 'media' ? [] : pages(path);
    return name === 'index.html' ? [path] : [];
  });
}

const TAGS = /<script src="(polyfills-[^"]+\.js)" type="module"><\/script><script src="(main-[^"]+\.js)" type="module"><\/script>/;

function loader(polyfills, main) {
  return `<script>addEventListener('load',function(){setTimeout(function(){import('./${polyfills}').then(function(){return import('./${main}')})},0)})</script>`;
}

let changed = 0;
for (const file of pages(root)) {
  const html = readFileSync(file, 'utf8');
  const match = TAGS.exec(html);
  if (!match) throw new Error(`${file}: polyfills/main script tags not found, the build output changed`);
  const next = html
    .replace(match[0], loader(match[1], match[2]))
    // the shared chunk is imported by main anyway; preloading it here would request it with the document again
    .replace(/<link rel="modulepreload" href="chunk-[^"]+\.js">/g, '');
  writeFileSync(file, next);
  changed += 1;
}
console.log(`defer-bundle: ${changed} page(s) in ${root}`);
