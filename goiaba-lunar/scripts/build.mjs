// Copies the static site into dist/ and fails if any page points at a local file that does not exist.
import { cp, readFile, rm, stat, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'dist');
const entries = ['index.html', 'suporte', 'privacidade', 'en', 'site.css', 'morfeu.css', 'demos.css', 'js', 'assets'];

const pages = [];
for (const entry of ['index.html', 'suporte', 'privacidade', 'en']) {
  const path = resolve(root, entry);
  if ((await stat(path)).isFile()) pages.push(path);
  else for (const f of await readdir(path, { recursive: true })) if (f.endsWith('.html')) pages.push(resolve(path, f));
}
for (const page of pages) {
  const html = await readFile(page, 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    const target = resolve(root, '.' + ref, ref.endsWith('/') ? 'index.html' : '');
    await stat(target).catch(() => { throw new Error(`${relative(root, page)} links to missing ${ref}`); });
  }
}
await rm(out, { recursive: true, force: true });
for (const entry of entries) await cp(resolve(root, entry), resolve(out, entry), { recursive: true, filter: (p) => !p.endsWith('.DS_Store') });
console.log(`Goiaba Lunar built: ${pages.length} pages checked → ${relative(process.cwd(), out) || out}`);
