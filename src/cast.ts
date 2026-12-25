// The user's cast: the characters made in SimpliGen. A plugin reads who is there, lets the user pick one in
// SimpliGen's own picker, and gets that character's reference sheet as a picture it holds.
import { simpligen } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError } from './page';

const castLine = byId<HTMLParagraphElement>('cast');
const sheet = byId<HTMLImageElement>('sheet');
let chosen: string | null = null;

function showSheet(url: string | null): void {
  sheet.hidden = url === null;
  if (url) sheet.src = url;
}

export function startCast(): void {
  simpligen.characters
    .list()
    .then((cast) => say(castLine, cast.length === 0 ? 'No characters yet.' : `${cast.length} characters: ${cast.map((c) => c.name).join(', ')}`))
    .catch(showError);

  // The picker needs a click.
  byId('pick-character').addEventListener('click', () => {
    clearError();
    simpligen.characters
      .pick()
      .then((picked) => {
        if (!picked) return;
        chosen = picked.id;
        say(castLine, `Picked ${picked.name}.`);
        showSheet(picked.sheet?.url ?? null);
      })
      .catch(showError);
  });

  // The sheet again, for a look changed in SimpliGen since it was picked.
  byId('refresh-sheet').addEventListener('click', () => {
    if (!chosen) return;
    clearError();
    simpligen.characters.sheet({ id: chosen }).then((file) => showSheet(file?.url ?? null)).catch(showError);
  });
}
