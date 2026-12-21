import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const ignoredDirs = new Set(['.git', 'node_modules', '.github']);
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) walk(path.join(dir, entry.name));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      htmlFiles.push(path.relative(root, path.join(dir, entry.name)).split(path.sep).join('/'));
    }
  }
}

walk(root);
htmlFiles.sort();

const errors = [];
let checkedAssets = 0;
let checkedUiLinks = 0;

for (const htmlPath of htmlFiles) {
  const source = fs.readFileSync(path.join(root, htmlPath), 'utf8');
  const uiMatches = [...source.matchAll(/<link\b(?=[^>]*\brel=["']stylesheet["'])(?=[^>]*\bhref=["']([^"']*ui-polish\.css(?:\?[^"']*)?)["'])[^>]*>/gi)];
  if (uiMatches.length !== 1) {
    errors.push(`${htmlPath}: expected exactly one shared ui-polish.css stylesheet link; found ${uiMatches.length}`);
  } else {
    checkedUiLinks++;
    const expectedPrefix = htmlPath.includes('/') ? '../assets/ui-polish.css' : 'assets/ui-polish.css';
    if (!uiMatches[0][1].startsWith(expectedPrefix)) {
      errors.push(`${htmlPath}: shared stylesheet path should begin with ${expectedPrefix}`);
    }
  }

  const refs = [...source.matchAll(/\b(?:href|src)=["']([^"'#]+)["']/gi)].map(match => match[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(ref)) continue;
    const clean = decodeURIComponent(ref.split(/[?#]/, 1)[0]);
    if (!clean || !/\.(?:html?|css|js|mjs|svg|webmanifest|png|jpe?g|webp|gif|ico|woff2?|ttf|pdf)$/i.test(clean)) continue;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(htmlPath), clean.replace(/^\//, '')));
    if (!fs.existsSync(path.join(root, resolved))) {
      errors.push(`${htmlPath}: missing local asset/page reference "${ref}" (resolved: ${resolved})`);
    } else {
      checkedAssets++;
    }
  }
}

console.log(`Page audit: ${htmlFiles.length} HTML pages, ${checkedUiLinks} shared stylesheet links, ${checkedAssets} local asset/page references checked.`);
if (errors.length) {
  console.error(`Found ${errors.length} page audit issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('Page audit passed.');
}
