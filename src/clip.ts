// A clip the plugin holds: one the user picked, or one sent from the Gallery ("Open in Starter plugin").
// SimpliGen's clip tools read it by handle and hand back new files the plugin holds; they run one at a time.
import { simpligen } from '@simpligen/plugin-toolkit';
import type { HeldFile } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError, toast } from './page';

const picked = byId<HTMLParagraphElement>('picked');
const preview = byId<HTMLVideoElement>('preview');
const shape = byId<HTMLParagraphElement>('shape');
const strip = byId<HTMLImageElement>('strip');
const tools = byId<HTMLDivElement>('clip-tools');
let clip: HeldFile | null = null;
let trimmed: HeldFile | null = null;
let saved: string | null = null;

/** The handle at the end of a held file's url: what media.delete takes for a filmstrip. */
const handleOf = (url: string): string => url.slice(url.lastIndexOf('/') + 1);

function showClip(file: HeldFile): void {
  clip = file;
  preview.src = file.url;
  preview.hidden = false;
  tools.hidden = false;
  say(shape, '');
  simpligen.files
    .info({ handle: file.handle })
    .then((info) => say(picked, `${info.name}, ${(info.bytes / 1e6).toFixed(1)} MB`))
    .catch(showError);
}

export function startClip(): void {
  // Picking needs a click: the call is made inside the handler, before any await.
  byId('pick').addEventListener('click', () => {
    clearError();
    simpligen.files
      .pick({ from: ['computer', 'gallery'], kinds: ['video'] })
      .then((file) => { if (file) showClip(file); })
      .catch(showError);
  });
  simpligen.on('sendTo', ({ file }) => showClip(file));

  byId('probe').addEventListener('click', () => {
    if (!clip) return;
    clearError();
    Promise.all([simpligen.media.probe({ handle: clip.handle }), simpligen.media.cuts({ handle: clip.handle })])
      .then(([info, cuts]) => say(shape, `${info.seconds.toFixed(1)} s, ${info.width} x ${info.height}, ${info.fps} fps, ${info.hasAudio ? 'with' : 'no'} sound, ${cuts.length} scene cuts`))
      .catch(showError);
  });

  byId('filmstrip').addEventListener('click', () => {
    if (!clip) return;
    clearError();
    // The strip before is given back first: it counts in the plugin's 2 GB.
    const before = strip.hidden ? null : handleOf(strip.src);
    (before ? simpligen.media.delete({ handle: before }) : Promise.resolve(true))
      .then(() => simpligen.media.filmstrip({ handle: clip!.handle, count: 12, height: 64 }))
      .then((made) => {
        strip.hidden = made === null;
        if (made) strip.src = made.url;
      })
      .catch(showError);
  });

  byId('trim').addEventListener('click', () => {
    if (!clip) return;
    clearError();
    simpligen.media
      .trim({ handle: clip.handle, start: 0, seconds: 2 })
      .then((file) => {
        trimmed = file;
        preview.src = file.url;
        toast('Trimmed to the first 2 seconds');
      })
      .catch(showError);
  });

  // A file the plugin made goes to SimpliGen's Gallery as a copy; the plugin can take back what it saved.
  byId('save-clip').addEventListener('click', () => {
    if (!trimmed) return;
    clearError();
    simpligen.gallery
      .save({ handle: trimmed.handle, details: { title: 'Trimmed by Starter plugin' } })
      .then(({ generationId }) => {
        saved = generationId;
        toast('Saved to the Gallery');
      })
      .catch(showError);
  });
  byId('unsave-clip').addEventListener('click', () => {
    if (!saved) return;
    clearError();
    simpligen.gallery
      .delete({ id: saved })
      .then(() => {
        saved = null;
        toast('Removed from the Gallery');
      })
      .catch(showError);
  });
}
