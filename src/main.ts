import { simpligen, ToolkitError } from '@simpligen/plugin-toolkit';
import type { HeldFile } from '@simpligen/plugin-toolkit';

const byId = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const picked = byId<HTMLParagraphElement>('picked');
const preview = byId<HTMLVideoElement>('preview');

function showFile(file: HeldFile): void {
  picked.textContent = `${file.name} (${file.kind})`;
  preview.src = file.url;
  preview.hidden = false;
}

function toast(text: string, kind: 'success' | 'error' = 'success'): void {
  simpligen.ui.toast({ text, kind }).catch(() => {});
}

// Picking and installing need a click: the call is made inside the handler, before any await.
byId('pick').addEventListener('click', () => {
  simpligen.files
    .pick({ from: ['computer', 'gallery'], kinds: ['video'] })
    .then((file) => { if (file) showFile(file); })
    .catch((err: unknown) => toast(err instanceof ToolkitError ? err.message : 'Could not pick a file.', 'error'));
});

byId('version').addEventListener('click', () => {
  simpligen.app
    .info()
    .then((info) => toast(`SimpliGen ${info.simpligenVersion}, toolkit ${info.toolkitVersion}`))
    .catch((err: unknown) => toast(err instanceof ToolkitError ? err.message : 'Could not read the version.', 'error'));
});

// "Open in Starter plugin" in the Gallery sends the clip here.
simpligen.on('sendTo', ({ file }) => showFile(file));

simpligen.app.ready().catch(() => {});
