import { escapeHTML } from './utils.js';

let dialogSeq = 0;

/**
 * Util level-app ala `Alert.alert()` React Native: satu panggilan imperatif,
 * dirender native oleh platform (di web: elemen `<dialog>` browser), developer
 * tidak perlu menulis markup apa pun untuk memakainya.
 *
 * Markupnya satu template HTML (bukan dirakit node demi node lewat
 * createElement/append). Tidak ada kelas CSS yang dipaksakan — tag
 * `dialog`/`button`/`input` dan atribut `data-sekat-dialog-*` di bawah cuma
 * hook internal, tampilannya ikut default native kalau tidak kamu beri CSS
 * sama sekali, dan 100% bisa distyle lewat CSS-mu kalau mau.
 */
export function createDialog() {
  function mount({ title = '', message = '', buttons = [], input = null }) {
    return new Promise((resolve) => {
      const id = `sekat-dialog-${++dialogSeq}`;

      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-modal', 'true');
      if (title) dialog.setAttribute('aria-labelledby', `${id}-title`);
      dialog.setAttribute('aria-describedby', `${id}-body`);
      dialog.innerHTML = `
        <form method="dialog">
          ${title ? `<h2 id="${id}-title">${escapeHTML(title)}</h2>` : ''}
          <p id="${id}-body">${escapeHTML(message)}</p>
          ${input ? `<input data-sekat-dialog-input type="${escapeHTML(input.type ?? 'text')}" placeholder="${escapeHTML(input.placeholder ?? '')}" value="${escapeHTML(input.value ?? '')}" />` : ''}
          <div data-sekat-dialog-actions>
            ${buttons.map((button, index) => `<button type="button" data-value="${escapeHTML(String(button.value ?? index))}"${button.variant ? ` data-variant="${escapeHTML(button.variant)}"` : ''}>${escapeHTML(button.label ?? 'OK')}</button>`).join('')}
          </div>
        </form>`;

      document.body.append(dialog);

      const field = dialog.querySelector('[data-sekat-dialog-input]');
      for (const element of dialog.querySelectorAll('[data-sekat-dialog-actions] button')) {
        element.addEventListener('click', () => dialog.close(element.dataset.value));
      }

      dialog.addEventListener('close', () => {
        const value = dialog.returnValue;
        dialog.remove();
        resolve(field ? (buttons.find((b, i) => String(b.value ?? i) === value)?.value === false ? null : field.value) : buttons.find((button, index) => String(button.value ?? index) === value)?.value);
      }, { once: true });
      dialog.showModal();
      field?.focus();
    });
  }

  return {
    alert: (message, title = 'Informasi') => mount({ title, message, buttons: [{ label: 'OK', value: true, variant: 'primary' }] }).then(() => undefined),
    confirm: (message, title = 'Konfirmasi') => mount({
      title,
      message,
      buttons: [{ label: 'Batal', value: false }, { label: 'Lanjutkan', value: true, variant: 'primary' }]
    }).then((value) => value === true),
    prompt: (message, { title = 'Input', placeholder = '', value = '' } = {}) => mount({
      title,
      message,
      input: { placeholder, value },
      buttons: [{ label: 'Batal', value: false }, { label: 'Simpan', value: true, variant: 'primary' }]
    }),
    mount
  };
}
