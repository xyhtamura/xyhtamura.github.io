/**
 * Copies the study's public files into the website repository, so it is served at
 * https://xyhtamura.github.io/skybox-city/ (locally at
 * http://localhost:8000/xyhtamura.github.io/skybox-city/).
 *
 * Usage:
 *   node scripts/publish-site.mjs           copy, then report what changed
 *   node scripts/publish-site.mjs --check   change nothing; exit 1 if the site copy differs
 *
 * This folder is the source. The site copy is never edited by hand: change the
 * study here, commit, run this, then commit and push the site repository.
 *
 * Copied: the page and its modules, the textures, the vendored libraries, the
 * scripts, the README, and .gitattributes (which keeps vendor/ byte-exact).
 * Never copied: NOTES.md (the local working log), reference.png, and work/.
 * Files in the site folder that are not in that list are reported and, without
 * --check, removed, so a deleted source file does not linger on the site.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(source, '..', 'xyhtamura.github.io', 'skybox-city');
const check = process.argv.includes('--check');

const TOP = ['index.html', 'README.md', '.gitattributes', 'study.js', 'city.js', 'plan.js', 'streets.js', 'sky.js', 'walk.js', 'glide.js', 'water-light.js'];
const DIRS = ['textures', 'vendor', 'scripts'];

const walk = dir => readdirSync(dir).flatMap(name => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const rel = (root, p) => relative(root, p).split(sep).join('/');
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');

const files = [...TOP.map(f => join(source, f)), ...DIRS.flatMap(d => walk(join(source, d)))].map(p => rel(source, p));
for (const f of files) if (!existsSync(join(source, f))) { console.error(`missing in source: ${f}`); process.exit(1); }

const changed = [], extra = [];
for (const f of files) {
  const dst = join(target, f);
  if (existsSync(dst) && sha(dst) === sha(join(source, f))) continue;
  changed.push(f);
  if (!check) { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, readFileSync(join(source, f))); }
}
if (existsSync(target)) {
  const wanted = new Set(files);
  for (const p of walk(target)) {
    const f = rel(target, p);
    if (wanted.has(f)) continue;
    extra.push(f);
    if (!check) rmSync(p);
  }
}

if (check) {
  if (changed.length || extra.length) {
    console.error(`Site copy differs from the source: ${changed.length} changed or missing, ${extra.length} extra.`);
    for (const f of changed) console.error(`  differs: ${f}`);
    for (const f of extra) console.error(`  extra:   ${f}`);
    process.exit(1);
  }
  console.log(`Site copy matches the source (${files.length} files).`);
} else {
  console.log(`Copied ${changed.length} of ${files.length} files to ${target}; removed ${extra.length} stale.`);
  for (const f of changed) console.log(`  ${f}`);
  for (const f of extra) console.log(`  removed ${f}`);
}
