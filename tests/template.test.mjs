// Checks the starter plugin can run in SimpliGen's sealed view: the page loads its script as a file,
// because the plugin page forbids inline scripts and inline event handlers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));

test('the page loads its script as a file (the plugin CSP forbids inline scripts)', () => {
  const html = readFileSync(here('index.html'), 'utf8');
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\son[a-z]+=/i);
});

test('the manifest names the entry page and asks for toolkit 1', () => {
  const manifest = JSON.parse(readFileSync(here('simpligen-plugin.json'), 'utf8'));
  assert.equal(manifest.entry, 'index.html');
  assert.equal(manifest.toolkit, '^1.0.0');
});
