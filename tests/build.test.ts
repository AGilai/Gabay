import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../scripts/build.ts';

function jsFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.js')).map((e) => join(e.parentPath, e.name));
}

const out = mkdtempSync(join(tmpdir(), 'gabay-build-'));
const built = build(out);

test('the build strips types and rewrites .ts imports', async () => {
  await built;
  const day = readFileSync(join(out, 'core/day.js'), 'utf8');
  assert.ok(!day.includes(': ISODate'));
  for (const f of jsFiles(out)) {
    if (f.includes('vendor')) continue;
    assert.ok(!/['"][^'"]+\.ts['"]/.test(readFileSync(f, 'utf8')), f);
  }
  assert.ok(existsSync(join(out, 'index.html')));
  assert.ok(existsSync(join(out, 'vendor/hebcal.min.js')));
});

test('the service worker is stamped with a version', async () => {
  await built;
  assert.ok(!readFileSync(join(out, 'sw.js'), 'utf8').includes('__VERSION__'));
});

test('the service worker precaches the app, the core and the calendar', async () => {
  await built;
  const sw = readFileSync(join(out, 'sw.js'), 'utf8');
  for (const f of ['core/day.js', 'vendor/hebcal.min.js', 'index.html', 'main.js', 'manifest.webmanifest']) assert.ok(sw.includes(`"${f}"`), f);
  assert.ok(!sw.includes('__PRECACHE__'));
});

test('every relative import resolves to a file inside the build (the app is served from a subfolder)', async () => {
  await built;
  for (const f of jsFiles(out)) {
    if (f.includes('vendor')) continue;
    const code = readFileSync(f, 'utf8');
    for (const m of code.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
      const target = join(f, '..', m[1]);
      assert.ok(target.startsWith(out + '/') && existsSync(target), `${f.slice(out.length)} imports ${m[1]}`);
    }
  }
});

test('a new version precaches from the network, not from the browser cache (GitHub Pages: max-age=600)', async () => {
  const { readFileSync } = await import('node:fs');
  const sw = readFileSync(new URL('../web/sw.js', import.meta.url), 'utf8');
  const install = sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('activate'"));
  assert.match(install, /cache: 'reload'/);
});

test('the build stamps a running number (commit count) and the date of the last commit, Israel time', async () => {
  const { execSync } = await import('node:child_process');
  await built;
  const js = readFileSync(join(out, 'screens/settings.js'), 'utf8');
  assert.ok(!js.includes('__BUILD_NO__') && !js.includes('__BUILT_AT__'));
  const n = execSync('git rev-list --count HEAD').toString().trim();
  assert.ok(js.includes(`'גרסה ${n}'`), 'running number ' + n);
  assert.match(js, /עודכנה \d\d\.\d\d\.\d{4} \d\d:\d\d/);
});
