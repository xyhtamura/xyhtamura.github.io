/**
 * Checks that the vendored copies are unedited.
 *
 * Usage: node scripts/check-vendor.mjs
 *
 * - vendor/threejs/three.module.min.js and vendor/threejs/exporters/GLTFExporter.js
 *   must be the third-party shelf files under two-line stamps; their bodies are
 *   compared with the shelf manifest hashes.
 * - vendor/framecast/webm-muxer.js must be framecast's muxer under a one-line
 *   stamp; its body is compared with the stamped hash prefix, which study.js
 *   also holds as CANON_SHA. If framecast itself has moved on, this prints a
 *   notice and does not fail: re-vendoring is a review step, not an automatic one.
 *
 * Exit status 1 names the copy that differs.
 */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = join(dirname(fileURLToPath(import.meta.url)), '..');
const workspace = join(project, '..');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const afterLines = (bytes, n) => { let at = 0; for (let i = 0; i < n; i++) at = bytes.indexOf(10, at) + 1; return bytes.subarray(at); };
let failed = false;

const shelf = JSON.parse(readFileSync(join(workspace, 'third-party/manifest.json'), 'utf8')).threejs.files['three.module.min.js'];
const three = sha(afterLines(readFileSync(join(project, 'vendor/threejs/three.module.min.js')), 2));
if (three !== shelf) { console.error('vendor/threejs/three.module.min.js differs from third-party/threejs.'); failed = true; }
else console.log('three.js r170 copy matches the third-party shelf.');

const exporterShelf = JSON.parse(readFileSync(join(workspace, 'third-party/manifest.json'), 'utf8')).threejs.files['GLTFExporter.js'];
const exporter = sha(afterLines(readFileSync(join(project, 'vendor/threejs/exporters/GLTFExporter.js')), 2));
if (exporter !== exporterShelf) { console.error('vendor/threejs/exporters/GLTFExporter.js differs from third-party/threejs.'); failed = true; }
else console.log('GLTFExporter r170 copy matches the third-party shelf.');

const muxer = readFileSync(join(project, 'vendor/framecast/webm-muxer.js'));
const stamp = /SHA-256 ([0-9a-f]{16})/.exec(muxer.subarray(0, 200).toString())?.[1];
const canon = /CANON_SHA = '([0-9a-f]{16})'/.exec(readFileSync(join(project, 'study.js'), 'utf8'))?.[1];
const body = sha(afterLines(muxer, 1)).slice(0, 16);
if (!stamp || body !== stamp || canon !== stamp) { console.error(`vendor/framecast/webm-muxer.js: body ${body}, stamp ${stamp}, CANON_SHA ${canon}; these must agree.`); failed = true; }
else console.log(`framecast muxer copy matches its stamp (${stamp}).`);
const upstream = join(workspace, 'framecast/webm-muxer.js');
if (existsSync(upstream) && sha(readFileSync(upstream)).slice(0, 16) !== stamp) console.log('Notice: framecast/webm-muxer.js has changed since this copy was taken; review before re-vendoring.');

process.exit(failed ? 1 : 0);
