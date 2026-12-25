// Cutting the background out of a picture. The model is installed once, from a click; its state arrives as
// media.backgroundModel events, sent to a plugin that asked about the model this session.
import { simpligen } from '@simpligen/plugin-toolkit';
import type { BackgroundModelState, HeldFile } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError } from './page';

const modelLine = byId<HTMLParagraphElement>('model');
const installModel = byId<HTMLButtonElement>('install-model');
const cut = byId<HTMLButtonElement>('cut');
const before = byId<HTMLImageElement>('picture');
const after = byId<HTMLImageElement>('cutout');
let picture: HeldFile | null = null;
let installed = false;

function showModel(state: BackgroundModelState): void {
  installed = state.installed;
  const size = `${Math.round(state.bytes / 1e6)} MB`;
  if (state.installed) say(modelLine, 'The background removal model is installed.');
  else if (state.downloading) say(modelLine, `Downloading the model: ${Math.round((state.progress ?? 0) * 100)}%`);
  else say(modelLine, `The background removal model is not installed (${size}).`);
  installModel.hidden = state.installed || state.downloading;
  cut.disabled = !state.installed || picture === null;
}

export function startCutout(): void {
  simpligen.on('media.backgroundModel', showModel);
  simpligen.media.removeBackgroundModel().then(showModel).catch(showError);

  // Installing needs a click; it answers at once and the download runs on its own.
  installModel.addEventListener('click', () => {
    clearError();
    simpligen.media.installRemoveBackgroundModel().catch(showError);
  });

  byId('pick-picture').addEventListener('click', () => {
    clearError();
    simpligen.files
      .pick({ from: ['computer', 'gallery'], kinds: ['image'] })
      .then((file) => {
        if (!file) return;
        picture = file;
        before.src = file.url;
        before.hidden = false;
        after.hidden = true;
        cut.disabled = !installed;
      })
      .catch(showError);
  });

  cut.addEventListener('click', () => {
    if (!picture) return;
    clearError();
    cut.disabled = true;
    simpligen.media
      .removeBackground({ handle: picture.handle })
      .then((file) => {
        after.src = file.url;
        after.hidden = false;
      })
      .catch(showError)
      .finally(() => { cut.disabled = !installed; });
  });
}
