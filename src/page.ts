// What every part of the page shares: finding its elements, a short toast, and the one notice a failed
// call is shown in (src/notice.ts).
import { simpligen } from '@simpligen/plugin-toolkit';
import { hideNotice, showError as showErrorIn } from './notice';

export const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

const notice = (): HTMLElement => byId('notice');

/** Shows a failed call: what it means, with its details one click away. */
export function showError(err: unknown): void {
  showErrorIn(notice(), err);
}

/** Call as a new call starts, so an old error never sits beside a success. */
export function clearError(): void {
  hideNotice(notice());
}

export function toast(text: string): void {
  simpligen.ui.toast({ text, kind: 'success' }).catch(() => {});
}

/** Sets a line of text, or hides it when there is none. */
export function say(el: HTMLElement, text: string): void {
  el.textContent = text;
  el.hidden = text === '';
}
