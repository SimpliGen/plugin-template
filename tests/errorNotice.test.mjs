// How the starter plugin shows a failed call: the meaning of a known code, a general sentence
// for any other, and details (code and SimpliGen's message) that can be copied.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ToolkitError, ERROR_MEANINGS } from '@simpligen/plugin-toolkit';
import { noticeOf, detailsText, copyText, GENERAL_SENTENCE } from '../src/errorNotice.mjs';

test('a known code shows its meaning and keeps the code and message for the details', () => {
  const notice = noticeOf(new ToolkitError('busy', 'A clip tool is already running for this plugin.'));
  assert.deepEqual(notice, { text: ERROR_MEANINGS.busy, code: 'busy', message: 'A clip tool is already running for this plugin.' });
});

test('a job code shows its meaning too', () => {
  assert.equal(noticeOf(new ToolkitError('cancelled', 'The job was cancelled.')).text.length > 0, true);
  assert.notEqual(noticeOf(new ToolkitError('cancelled', 'The job was cancelled.')).text, GENERAL_SENTENCE);
});

test('an unknown code, from a newer SimpliGen, shows the general sentence and the same details', () => {
  const notice = noticeOf(new ToolkitError('from_a_newer_simpligen', 'Something new.'));
  assert.deepEqual(notice, { text: GENERAL_SENTENCE, code: 'from_a_newer_simpligen', message: 'Something new.' });
});

test('an error of the plugin itself shows the general sentence and its message, with no code', () => {
  assert.deepEqual(noticeOf(new TypeError('x is undefined')), { text: GENERAL_SENTENCE, code: null, message: 'x is undefined' });
  assert.deepEqual(noticeOf('odd'), { text: GENERAL_SENTENCE, code: null, message: 'odd' });
});

test('the details name the code and the message', () => {
  assert.equal(detailsText({ text: 't', code: 'busy', message: 'Busy.' }), 'code: busy\nmessage: Busy.');
  assert.equal(detailsText({ text: 't', code: null, message: 'Oops.' }), 'message: Oops.');
});

test('copy tries each way in turn, and selects the text where none works', async () => {
  const written = [];
  let selected = 0;
  const select = () => { selected += 1; };
  const ok = (name) => async (t) => { written.push([name, t]); };
  const refuses = async () => { throw new Error('denied'); };
  assert.equal(await copyText('abc', [ok('simpligen'), ok('browser')], select), 'copied');
  assert.deepEqual(written, [['simpligen', 'abc']]);
  assert.equal(await copyText('abc', [refuses, ok('browser')], select), 'copied');
  assert.deepEqual(written.at(-1), ['browser', 'abc']);
  assert.equal(await copyText('abc', [refuses, null], select), 'selected');
  assert.equal(await copyText('abc', [], select), 'selected');
  assert.equal(selected, 2);
});

test('the first way is tried before any await, so a click still counts', () => {
  let called = false;
  void copyText('abc', [async () => { called = true; }], () => {});
  assert.equal(called, true);
});
