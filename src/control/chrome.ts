// The Settings dialog of the main window (Settings can be popped out into its own window). The windows' minimise,
// maximise and close buttons are the system's own (see ownTitleBar in @neriftafu/app-core).
import { h, icon } from './kit';
import { api } from './store';
import { mountSettings, type SettingsHost } from './settings/host';

// ---------------------------------------------------------------- Settings dialog
let dialog: HTMLDialogElement | null = null;
let host: SettingsHost | null = null;

/** Open Settings in the main window (at `arg`, e.g. 'logs', 'account', 'remote:commands'). */
export function openSettingsDialog(arg = ''): void {
  if (!dialog || !host) {
    host = mountSettings(arg);
    const popOut = h('button.btn.btn-plain.icon-only', { type: 'button', title: 'Open in its own window', 'aria-label': 'Open in its own window' }, icon('popOut')) as HTMLButtonElement;
    const close = h('button.btn.btn-plain.icon-only', { type: 'button', title: 'Close (Esc)', 'aria-label': 'Close' }, icon('x')) as HTMLButtonElement;
    dialog = h(
      'dialog.modal.settings-modal',
      { 'aria-label': 'Settings' },
      h('div.modal-card', h('header.modal-head', h('h2', 'Settings'), h('div.modal-actions', popOut, close)), host.el),
    ) as HTMLDialogElement;
    popOut.addEventListener('click', () => {
      const at = host!.current();
      dialog!.close();
      void api.popOutSettings?.(at);
    });
    close.addEventListener('click', () => dialog!.close());
    // Click on the backdrop closes it, like Presentation Player's dialogs.
    dialog.addEventListener('mousedown', (e) => e.target === dialog && dialog!.close());
    document.body.append(dialog);
  } else if (arg) host.select(arg);
  if (!dialog.open) {
    dialog.showModal();
    // Don't start with a focus ring on the first header button.
    (document.activeElement as HTMLElement | null)?.blur();
  }
}
