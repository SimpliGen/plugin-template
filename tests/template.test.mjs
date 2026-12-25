// The starter plugin must pass what SimpliGen checks at install time. It reads the host's
// manifest parser and zip reader by relative path, so it runs inside the SimpliGen repo only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildZip } from '../scripts/build-zip.mjs';

const require = createRequire(import.meta.url);
const host = (name) => fileURLToPath(new URL(`../../../App/electron/services/plugins/${name}`, import.meta.url));
const here = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));

test('the template manifest passes the host parseManifest', () => {
  const { parseManifest } = require(host('manifest.js'));
  const result = parseManifest(JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8')));
  assert.deepEqual(result.problems, undefined);
  assert.equal(result.ok, true);
});

test('the built zip is accepted by the host zip reader and holds the manifest at the root', async () => {
  const { readZipEntries } = require(host('zipDirectory.js'));
  const zip = await buildZip();
  const entries = await readZipEntries(zip);
  const names = entries.map((e) => e.name).sort();
  assert.deepEqual(names, ['icon.png', 'index.html', 'main.js', 'simpligen-plugin.json', 'style.css']);
});

test('the page loads its script as a file (the plugin CSP forbids inline scripts)', () => {
  const html = readFileSync(here('index.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\son[a-z]+=/i);
});

test('every Store preset the page draws a run button for is declared in the manifest', () => {
  const manifest = JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8'));
  const html = readFileSync(here('index.html'), 'utf8');
  const drawn = [...html.matchAll(/<simpligen-run-button[^>]*\bpreset="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  assert.ok(drawn.length > 0, 'the page has a run button');
  for (const id of drawn) assert.ok((manifest.storePresets || []).includes(id), `${id} is in storePresets`);
});

// The template shows every call and event of the toolkit, so a plugin author finds each one at work. The two
// elements make some calls themselves: the install button follows and installs, the run button watches the run,
// submits it and opens SimpliGen's sign in or top up for a cloud side the user can clear.
const ELEMENT_CALLS = {
  'simpligen-install-button': ['presets.watch', 'presets.unwatch', 'presets.install', 'presets.pause', 'presets.resume'],
  'simpligen-run-button': ['presets.watchRun', 'presets.unwatchRun', 'queue.submit', 'cloud.openAccount'],
};
// And the events each element draws from.
const ELEMENT_EVENTS = { 'simpligen-install-button': ['presets.view'], 'simpligen-run-button': ['presets.runView'] };
const sources = () => {
  const { readdirSync } = require('node:fs');
  return readdirSync(here('src')).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(here(`src/${f}`), 'utf8')).join('\n');
};
const drawnElements = () => {
  const html = readFileSync(here('index.html'), 'utf8');
  return Object.keys(ELEMENT_CALLS).filter((tag) => html.includes(`<${tag}`));
};
const calledMethods = () => {
  const called = new Set([...sources().matchAll(/simpligen\.([a-z]+)\s*\.\s*([A-Za-z]+)\s*(?:<[^>()]*>)?\(/g)].map((m) => `${m[1]}.${m[2]}`));
  for (const tag of drawnElements()) ELEMENT_CALLS[tag].forEach((m) => called.add(m));
  return called;
};

test('the template uses every toolkit call and listens for every event', async () => {
  const { TOOLKIT_METHODS, TOOLKIT_EVENTS } = await import('@simpligen/plugin-toolkit');
  const called = calledMethods();
  assert.deepEqual(TOOLKIT_METHODS.filter((m) => !called.has(m)), []);
  const heard = new Set([...sources().matchAll(/simpligen\.on\(\s*'([A-Za-z.]+)'/g)].map((m) => m[1]));
  for (const tag of drawnElements()) ELEMENT_EVENTS[tag].forEach((e) => heard.add(e));
  assert.deepEqual(TOOLKIT_EVENTS.filter((e) => !heard.has(e)), []);
});

test('the manifest asks for exactly the permissions the template\'s calls need, cloud included', () => {
  const { CALL_PERMISSION } = require(host('permissions.js'));
  const manifest = JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8'));
  const needed = new Set([...calledMethods()].map((m) => CALL_PERMISSION[m]).filter(Boolean));
  // A cloud run is queue.submit with backend 'cloud', which the run button offers.
  needed.add('cloud');
  assert.deepEqual([...manifest.permissions].sort(), [...needed].sort());
});

test('every preset the page draws a button for is a real Store preset the manifest declares', () => {
  const manifest = JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8'));
  const html = readFileSync(here('index.html'), 'utf8');
  const drawn = [...html.matchAll(/<simpligen-(?:install|run)-button[^>]*\bpreset="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  assert.ok(drawn.length >= 2, 'an install button and a run button');
  for (const id of drawn) {
    assert.ok((manifest.storePresets || []).includes(id), `${id} is in storePresets`);
    const [packId, presetId] = id.split(':');
    const pack = JSON.parse(readFileSync(fileURLToPath(new URL(`../../../Backend/public/presets/packs/${packId}.json`, import.meta.url)), 'utf8'));
    assert.ok(pack.presets.some((p) => p.id === presetId), `${id} is a preset in the Store's ${packId}`);
  }
  assert.match(html, /<simpligen-run-button[^>]*preset="anime-pack:anime-janku"/);
});

test('the manifest asks for the toolkit the template is built against', async () => {
  const { TOOLKIT_VERSION } = await import('@simpligen/plugin-toolkit');
  const manifest = JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8'));
  const { toolkitSupported, TOOLKIT_VERSION: hostVersion } = require(host('manifest.js'));
  assert.equal(manifest.toolkit, `^${TOOLKIT_VERSION.split('.').slice(0, 2).join('.')}.0`);
  assert.equal(toolkitSupported(manifest.toolkit, hostVersion), true);
});
