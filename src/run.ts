// Running the Store preset. The run button asks SimpliGen how a run with these inputs would go, on this PC
// and in the cloud (presets.watchRun), and draws it: Install, a This PC or Cloud switch, the time and the
// price, and Run (queue.submit). A cloud run waits for the user's yes on SimpliGen's own card. A cloud side
// the user can clear (not signed in, too few credits) stays on the switch with SimpliGen's reason and its
// Sign in or Buy tokens, which open SimpliGen's own screens (cloud.openAccount).
// Once a job is queued this part follows it: queue.watch starts queue.progress events, and the job's
// results arrive as files the plugin holds.
import { simpligen } from '@simpligen/plugin-toolkit';
import type { Job, QueueInputs } from '@simpligen/plugin-toolkit';
import { byId, clearError, say, showError, toast } from './page';

const PROMPT_KEY = 'lastPrompt';

const runButton = byId<HTMLElement & { inputs?: QueueInputs }>('run');
const promptField = byId<HTMLInputElement>('prompt');
const jobLine = byId<HTMLParagraphElement>('job');
const result = byId<HTMLImageElement>('result');
const jobTools = byId<HTMLDivElement>('job-tools');
let jobId: string | null = null;

function setPrompt(prompt: string): void {
  promptField.value = prompt;
  runButton.inputs = { prompt };
}

function showJob(job: Job): void {
  if (job.jobId !== jobId) return;
  const percent = job.progress?.percent;
  const where = job.backend === 'cloud' ? 'in the cloud' : 'on this PC';
  say(jobLine, `Job ${job.status} ${where}${percent == null ? '' : `, ${Math.round(percent)}%`}${job.error ? `: ${job.error.message}` : ''}`);
  const picture = job.results.find((file) => file.kind === 'image');
  if (picture) {
    result.src = picture.url;
    result.hidden = false;
  }
}

function follow(id: string): void {
  jobId = id;
  jobTools.hidden = false;
  result.hidden = true;
  simpligen.queue.watch({ jobId: id }).then(showJob).catch(showError);
}

export function startRun(): void {
  // The plugin's own storage keeps the last prompt between visits.
  simpligen.storage
    .get<string>({ key: PROMPT_KEY })
    .then((saved) => setPrompt(saved ?? 'a girl reading under a cherry tree, soft light'))
    .catch(showError);
  promptField.addEventListener('input', () => {
    runButton.inputs = { prompt: promptField.value };
    simpligen.storage.set({ key: PROMPT_KEY, value: promptField.value }).catch(() => {});
  });
  byId('forget').addEventListener('click', () => {
    clearError();
    simpligen.storage.delete({ key: PROMPT_KEY }).then(() => toast('Prompt forgotten')).catch(showError);
  });

  runButton.addEventListener('simpligen-submitted', (event) => follow((event as CustomEvent<{ jobId: string }>).detail.jobId));
  runButton.addEventListener('simpligen-declined', () => toast('Cloud run not approved, nothing was charged'));
  simpligen.on('queue.progress', showJob);

  byId('status').addEventListener('click', () => {
    if (!jobId) return;
    clearError();
    simpligen.queue.status({ jobId }).then(showJob).catch(showError);
  });
  byId('cancel').addEventListener('click', () => {
    if (!jobId) return;
    clearError();
    simpligen.queue.cancel({ jobId }).then(showJob).catch(showError);
  });
  // A plugin page cannot write the clipboard itself; SimpliGen copies from a click.
  byId('copy-job').addEventListener('click', () => {
    if (!jobId) return;
    clearError();
    simpligen.app.copyText({ text: jobId }).then(() => toast('Job id copied')).catch(showError);
  });
}
