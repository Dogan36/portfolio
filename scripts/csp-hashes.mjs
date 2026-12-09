// Post-build step (npm run build, after defer-bundle.mjs): Content-Security-Policy hashes for the inline scripts.
//
// The policy in src/.htaccess allows scripts from this site and from the statistics server only; each inline <script>
// (portal classes and portfolioUtmOnly from index.html, the bundle loader from defer-bundle.mjs, the stylesheet switch
// below) is allowed by the sha256 hash of its exact text. The hashes are read from the built pages, never kept by hand:
// this step replaces the placeholder in the built .htaccess and stops the build if it is missing.
//
// The stylesheet switch: the build inlines the critical CSS and loads the full stylesheet with
// media="print" onload="this.media='all'". An inline event attribute is blocked by the policy (it would need
// 'unsafe-inline' or 'unsafe-hashes'), so the attribute is replaced by an inline script with the same effect.
// Without JavaScript the <noscript> stylesheet stays as built.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist/portfolio/browser';
const PLACEHOLDER = '__CSP_SCRIPT_HASHES__';

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'assets' || name === 'media' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

const ASYNC_CSS = /<link rel="stylesheet" href="([^"]+\.css)" media="print" onload="this\.media='all'">/g;
const SWITCH = `<script>(function(l){function a(){l.media='all'}l.sheet?a():l.addEventListener('load',a)})(document.currentScript.previousElementSibling)</script>`;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;

const hashes = new Set();
const files = htmlFiles(root);
for (const file of files) {
  const html = readFileSync(file, 'utf8').replace(ASYNC_CSS, (_, href) => `<link rel="stylesheet" href="${href}" media="print">${SWITCH}`);

  // Anything the policy would block without telling anyone stops the build here instead.
  const handler = /<[a-z][^>]*\son[a-z]+\s*=/i.exec(html);
  if (handler) throw new Error(`${file}: inline event attribute left (${handler[0].slice(0, 80)}), blocked by the CSP`);
  if (/(?:href|src|action)\s*=\s*["']?\s*javascript:/i.test(html)) throw new Error(`${file}: javascript: URL, blocked by the CSP`);

  for (const [, attrs, body] of html.matchAll(SCRIPT)) {
    if (/\ssrc\s*=/.test(attrs)) continue; // external: allowed by its origin
    const type = /\stype\s*=\s*"([^"]*)"/.exec(attrs)?.[1];
    if (type && type !== 'module' && type !== 'text/javascript') continue; // data, e.g. ng-state (application/json)
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  writeFileSync(file, html);
}

const htaccess = join(root, '.htaccess');
const config = readFileSync(htaccess, 'utf8');
if (!config.includes(PLACEHOLDER)) throw new Error(`${htaccess}: placeholder ${PLACEHOLDER} not found, the CSP would have no script hashes`);
if (hashes.size === 0) throw new Error(`${root}: no inline scripts found, the build output changed`);
writeFileSync(htaccess, config.replaceAll(PLACEHOLDER, [...hashes].sort().join(' ')));
console.log(`csp-hashes: ${hashes.size} inline script hash(es) from ${files.length} page(s) in ${htaccess}`);
