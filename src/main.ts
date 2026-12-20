import { simpligen } from '@simpligen/plugin-toolkit';
import type { HeldFile } from '@simpligen/plugin-toolkit';
import { hideNotice, showError as showErrorIn } from './notice';

const byId = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const picked = byId<HTMLParagraphElement>('picked');
const preview = byId<HTMLVideoElement>('preview');
const notice = byId<HTMLDivElement>('notice');

function showFile(file: HeldFile): void {
  picked.textContent = `${file.name} (${file.kind})`;
  preview.src = file.url;
  preview.hidden = false;
}

function toast(text: string): void {
  simpligen.ui.toast({ text, kind: 'success' }).catch(() => {});
}

// A failed call: what it means, with its details one click away (src/notice.ts).
function showError(err: unknown): void {
  showErrorIn(notice, err);
}

// Picking and installing need a click: the call is made inside the handler, before any await.
byId('pick').addEventListener('click', () => {
  hideNotice(notice);
  simpligen.files
    .pick({ from: ['computer', 'gallery'], kinds: ['video'] })
    .then((file) => { if (file) showFile(file); })
    .catch(showError);
});

byId('version').addEventListener('click', () => {
  hideNotice(notice);
  simpligen.app
    .info()
    .then((info) => toast(`SimpliGen ${info.simpligenVersion}, toolkit ${info.toolkitVersion}`))
    .catch(showError);
});

// "Open in Starter plugin" in the Gallery sends the clip here.
simpligen.on('sendTo', ({ file }) => showFile(file));

simpligen.app.ready().catch(() => {});
