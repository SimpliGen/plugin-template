# Starter plugin

A small SimpliGen plugin to copy. It asks for the `files`, `presets` and `run` permissions, accepts a video through Send to, shows the file it was given, draws an install button for a preset, and has a button that reads the SimpliGen version and shows it as a toast.

## Make your own

1. Click **Use this template** on GitHub (or copy this folder) and rename it.
2. Edit `simpligen-plugin.json`: a new `id` (lowercase letters, digits and dashes), `name`, `author`, `description`. A name may not contain "SimpliGen".
3. Edit `index.html` and `src/main.ts`. Set the `preset` of the install button to one of your own presets, named `<pack id>:<preset id>` (for example `your-pack:your-preset`).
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
- `files.pick` and `presets.install` need a click, so they are called inside the click handler before any `await`. See the [toolkit README](https://www.npmjs.com/package/@simpligen/plugin-toolkit).

The full guide: https://www.simpligen.io/docs/plugins

License: MIT.
