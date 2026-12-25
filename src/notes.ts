// The plugin's own files: up to 2 GB in its data folder, written and read as base64. Here a note is kept as
// a text file, and the files are listed with their sizes.
import { simpligen } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError, toast } from './page';

const NOTE_FILE = 'note.txt';

const noteField = byId<HTMLTextAreaElement>('note');
const filesLine = byId<HTMLParagraphElement>('files');

const toBase64 = (text: string): string => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (data: string): string => new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)));

function showFiles(): void {
  simpligen.storage
    .listFiles()
    .then((files) => say(filesLine, files.length === 0 ? 'No files yet.' : files.map((f) => `${f.name} (${f.size} bytes)`).join(', ')))
    .catch(showError);
}

export function startNotes(): void {
  simpligen.storage
    .listFiles()
    .then((files) => (files.some((f) => f.name === NOTE_FILE) ? simpligen.storage.readFile({ name: NOTE_FILE }) : null))
    .then((data) => { if (data !== null) noteField.value = fromBase64(data); })
    .then(showFiles)
    .catch(showError);

  byId('save-note').addEventListener('click', () => {
    clearError();
    simpligen.storage
      .writeFile({ name: NOTE_FILE, data: toBase64(noteField.value) })
      .then(() => { toast('Note saved'); showFiles(); })
      .catch(showError);
  });
  byId('delete-note').addEventListener('click', () => {
    clearError();
    simpligen.storage
      .deleteFile({ name: NOTE_FILE })
      .then(() => { noteField.value = ''; showFiles(); })
      .catch(showError);
  });
}
