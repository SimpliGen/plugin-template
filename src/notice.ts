// The notice a failed call is shown in: the sentence, a Details toggle, and the details with a
// Copy button. What it says comes from src/errorNotice.mjs.
import { simpligen } from '@simpligen/plugin-toolkit';
import { copyText, detailsText, noticeOf } from './errorNotice.mjs';

/** Hides the notice: call it as a new call starts, so an old error never sits beside a success. */
export function hideNotice(box: HTMLElement): void {
  box.hidden = true;
  box.replaceChildren();
}

/** Fills `box` with a failed call's notice and shows it. */
export function showError(box: HTMLElement, err: unknown): void {
  const notice = noticeOf(err);
  const doc = box.ownerDocument;
  const text = doc.createElement('p');
  text.textContent = notice.text;

  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.className = 'link';
  toggle.textContent = 'Details';
  toggle.setAttribute('aria-expanded', 'false');

  const details = doc.createElement('div');
  details.hidden = true;
  const pre = doc.createElement('pre');
  pre.textContent = detailsText(notice);
  const copy = doc.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Copy';
  details.append(pre, copy);

  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded', String(!details.hidden));
  });
  // A plugin page cannot write the clipboard itself: SimpliGen copies it (from this click), an
  // older SimpliGen leaves the browser's own clipboard, and where neither works the text is selected.
  copy.addEventListener('click', () => {
    const value = pre.textContent ?? '';
    copyText(
      value,
      [(t) => simpligen.app.copyText({ text: t }), navigator.clipboard ? (t) => navigator.clipboard.writeText(t) : null],
      () => doc.getSelection()?.selectAllChildren(pre),
    ).then((how) => {
      copy.textContent = how === 'copied' ? 'Copied' : 'Selected: press Ctrl+C';
    });
  });

  box.replaceChildren(text, toggle, details);
  box.hidden = false;
}
