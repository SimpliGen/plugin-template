// The starter plugin: one part of the page per kind of thing a plugin can do, each in its own file.
// Calls that open a picker or start an install need a click: each is made inside its click handler,
// before any await (see "The click rule" in the toolkit README).
import { simpligen } from '@simpligen/plugin-toolkit';
import { startCast } from './cast';
import { startClip } from './clip';
import { startCutout } from './cutout';
import { startNotes } from './notes';
import { byId, clearError, say, showError, toast } from './page';
import { startPresets } from './preset';
import { startRun } from './run';

const DOCS_URL = 'https://www.simpligen.io/docs/plugins';

startPresets();
startRun();
startClip();
startCutout();
startCast();
startNotes();

const language = byId<HTMLParagraphElement>('language');

byId('version').addEventListener('click', () => {
  clearError();
  simpligen.app
    .info()
    .then((info) => toast(`SimpliGen ${info.simpligenVersion}, toolkit ${info.toolkitVersion}`))
    .catch(showError);
});

// A link opens in the user's browser, never inside the plugin page.
byId('docs').addEventListener('click', () => {
  clearError();
  simpligen.ui.openExternal({ url: DOCS_URL }).catch(showError);
});

// app.info also carries SimpliGen's language and theme; languageChanged says when the language changes.
simpligen.app
  .info()
  .then((info) => {
    say(language, `SimpliGen speaks ${info.language}.`);
    for (const [name, value] of Object.entries(info.theme)) document.documentElement.style.setProperty(name, value);
  })
  .catch(() => {});
simpligen.on('languageChanged', ({ language: now }) => say(language, `SimpliGen speaks ${now}.`));

// The page has drawn: SimpliGen drops its loading veil.
simpligen.app.ready().catch(() => {});
