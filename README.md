# Starter plugin

A SimpliGen plugin to copy. It uses every part of the toolkit, one part of the page per file in `src/`:

- `preset.ts`: a Store preset, JANKU (`anime-pack:anime-janku`, a small anime picture preset), named in `storePresets` instead of copied into a pack of your own. SimpliGen's install button installs it; the page lists the presets the plugin reaches, says what this PC still needs and how long a run usually takes.
- `run.ts`: the run button for that preset, on this PC or in the cloud. A cloud run waits for the user's yes on SimpliGen's own card, with the price. When the cloud is blocked for a reason the user can clear (not signed in, too few credits), the button keeps the This PC and Cloud switch, shows SimpliGen's reason with Run disabled, and offers Sign in or Buy tokens, which open SimpliGen's own screens. The page follows the job (progress, status, cancel, copy its id) and shows the picture. The prompt is kept in the plugin's storage.
- `clip.ts`: a video the user picks, or one sent from the Gallery with "Open in Starter plugin". It reads the clip, finds its scene cuts, draws a filmstrip, keeps the first 2 seconds, saves that to the Gallery and can take it back.
- `cutout.ts`: background removal, with the model installed from a click.
- `cast.ts`: the user's characters, SimpliGen's character picker and a character's reference sheet.
- `notes.ts`: a text file in the plugin's own folder.
- `main.ts`: the SimpliGen version, the plugin guide opened in the browser, the language and theme, and `app.ready`.

It asks for the `files`, `gallery`, `presets`, `run`, `media`, `characters` and `cloud` permissions. Keep only the ones your plugin uses: the user sees each one when installing.

## Make your own

1. Copy this folder and rename it.
2. Edit `simpligen-plugin.json`: a new `id` (lowercase letters, digits and dashes), `name`, `author`, `description`. A name may not contain "SimpliGen".
3. Edit `index.html` and the files in `src/`, and drop the parts you do not need (and their permissions). A preset is named `<pack id>:<preset id>`. Name Store presets rather than copy them: list them in `storePresets` and use the same name on the install and run buttons. Without the `cloud` permission the run button offers this PC only. See "Using Store presets" in the toolkit README.
4. Build the zip:

```sh
npm install
npm run build
```

This bundles `src/main.ts` into `main.js` and writes `dist/simpligen-plugin.zip` with `simpligen-plugin.json` at the root.

## Try it

In SimpliGen open Settings, Plugins, Load from folder, and pick this folder after building (`main.js` must exist).

## Publish it

Put the code on GitHub, make a release, and attach `dist/simpligen-plugin.zip` to it as an asset named `simpligen-plugin.zip`. Users install it from the repository link.

## Notes

- A plugin page may not run inline scripts or reach the network. Load your script as a file.
- Pickers, installs, Sign in and copying to the clipboard need a click, so those calls are made inside the click handler before any `await`. See "The click rule" in the toolkit README.
- The manifest asks for toolkit `^1.4.0`, the first with a blocked cloud side and its Sign in.

License: MIT.
