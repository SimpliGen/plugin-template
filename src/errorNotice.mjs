// @ts-check
// A failed call, shown the recommended way: what it means for a code the toolkit knows (or your
// own sentence per code, in your own language), a general sentence for any other code, and
// details (the code and SimpliGen's message) that the user can copy into a report.
// SimpliGen's messages are English and name no paths and no engine output, so they are safe to show.
// Plain JavaScript, so its tests run on any Node; the page draws it with src/notice.ts.
import { errorMeaning, isToolkitError } from '@simpligen/plugin-toolkit';

/** @typedef {{ text: string, code: string | null, message: string }} ErrorNotice */

export const GENERAL_SENTENCE = 'That did not work. Open Details to see what SimpliGen answered.';

/**
 * @param {unknown} err
 * @returns {ErrorNotice} `code` is null for an error of the plugin itself.
 */
export function noticeOf(err) {
  if (isToolkitError(err)) return { text: errorMeaning(err.code) ?? GENERAL_SENTENCE, code: err.code, message: err.message };
  return { text: GENERAL_SENTENCE, code: null, message: err instanceof Error ? err.message : String(err) };
}

/** @param {ErrorNotice} notice */
export function detailsText(notice) {
  return notice.code === null ? `message: ${notice.message}` : `code: ${notice.code}\nmessage: ${notice.message}`;
}

/**
 * Tries each writer in turn until one works; where none does, selects the text so the user
 * can copy it. Call it inside the click handler: the first writer runs before any await.
 * @param {string} text
 * @param {Array<((text: string) => Promise<unknown>) | null | undefined>} writers
 * @param {() => void} selectText
 * @returns {Promise<'copied' | 'selected'>}
 */
export async function copyText(text, writers, selectText) {
  for (const write of writers) {
    if (!write) continue;
    try {
      await write(text);
      return 'copied';
    } catch {
      // Not allowed here: try the next way.
    }
  }
  selectText();
  return 'selected';
}
