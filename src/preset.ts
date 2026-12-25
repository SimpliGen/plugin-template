// A Store preset, named in the manifest (storePresets) instead of copied into the plugin's own pack: it stays
// up to date, installs with SimpliGen's own install button and can run on this PC or in the cloud.
// The install button follows and installs it by itself (presets.watch, install, pause, resume, unwatch); this
// part lists the presets the plugin reaches and tells what this PC still needs and how long a run takes.
import { simpligen } from '@simpligen/plugin-toolkit';
import type { PresetRef } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError } from './page';

export const STORE_PRESET: PresetRef = { presetId: 'anime-pack:anime-janku', mediaType: 'image' };

const list = byId<HTMLUListElement>('presets');
const ready = byId<HTMLParagraphElement>('readiness');

function showList(): void {
  simpligen.presets
    .list()
    .then((rows) => {
      list.replaceChildren(...rows.map((row) => {
        const item = document.createElement('li');
        item.textContent = `${row.name} (${row.owner === 'simpligen' ? 'Store' : 'this plugin'}, ${row.added ? 'added' : 'not added yet'})`;
        return item;
      }));
    })
    .catch(showError);
}

byId('check').addEventListener('click', () => {
  clearError();
  Promise.all([simpligen.presets.readiness(STORE_PRESET), simpligen.presets.estimate(STORE_PRESET)])
    .then(([readiness, estimate]) => {
      const time = estimate.minutes === null ? '' : ` A run usually takes ${estimate.minutes} min here.`;
      if (readiness.ready) say(ready, `Ready on this PC.${time}`);
      else if (!readiness.added) say(ready, 'Not on this PC yet: Install adds it.');
      else say(ready, `Still to download: ${readiness.missing.map((file) => file.name).join(', ')}.${time}`);
    })
    .catch(showError);
});

/**
 * Lists the presets now, and again when the install button's state moves on (presets.view is the event the
 * button itself draws from: a page may read it too, to follow an install elsewhere on the page).
 */
export function startPresets(): void {
  showList();
  let last = '';
  simpligen.on('presets.view', (event) => {
    if (event.id !== STORE_PRESET.presetId) return;
    const state = `${event.view.label} ${event.view.busy}`;
    if (state === last) return;
    last = state;
    if (!event.view.busy) showList();
  });
}
