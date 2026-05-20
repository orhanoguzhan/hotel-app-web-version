// core/Modal.js - Modal dialog service
export class Modal {
  static create(content, options = {}) {
    const {
      size = 'md',
      title = '',
      onClose = null,
      showClose = true,
      confirmText = 'Onayla',
      cancelText = 'İptal',
      onConfirm = null,
      onCancel = null,
      isForm = false,
    } = options;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop modal-active';

    const modal = document.createElement('div');
    const id = `modal-${Date.now()}`;
    modal.id = id;
    modal.className = `modal modal-${size} modal-active`;

    let html = '';
    if (title) {
      html += `
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          ${showClose ? '<button class="modal-close-btn">×</button>' : ''}
        </div>
      `;
    }

    html += `<div class="modal-body">${content}</div>`;

    if (onConfirm || onCancel) {
      html += `
        <div class="modal-footer">
          ${onCancel ? `<button class="btn btn-secondary modal-cancel-btn">${cancelText}</button>` : ''}
          ${onConfirm ? `<button class="btn btn-primary modal-confirm-btn">${confirmText}</button>` : ''}
        </div>
      `;
    }

    modal.innerHTML = html;
    document.body.appendChild(backdrop);
    document.body.appendChild(modal);

    const close = () => {
      backdrop.classList.remove('modal-active');
      modal.classList.remove('modal-active');
      setTimeout(() => {
        backdrop.remove();
        modal.remove();
        if (onClose) onClose();
      }, 300);
    };

    if (showClose) {
      modal.querySelector('.modal-close-btn')?.addEventListener('click', close);
    }

    backdrop.addEventListener('click', close);
    modal.addEventListener('click', (e) => e.stopPropagation());

    if (onCancel) {
      modal.querySelector('.modal-cancel-btn').addEventListener('click', () => {
        if (onCancel() !== false) close();
      });
    }

    if (onConfirm) {
      modal.querySelector('.modal-confirm-btn').addEventListener('click', () => {
        if (onConfirm() !== false) close();
      });
    }

    return { id, close, modal, backdrop };
  }

  static confirm(message, onConfirm, onCancel) {
    return this.create(message, {
      title: 'Onay',
      onConfirm,
      onCancel,
      confirmText: 'Evet',
      cancelText: 'Hayır',
    });
  }

  static alert(message, title = 'Bilgi') {
    return this.create(message, {
      title,
      confirmText: 'Tamam',
      onConfirm: () => true,
    });
  }

  static form(content, title, onSubmit, onCancel) {
    return this.create(content, {
      title,
      isForm: true,
      confirmText: 'Kaydet',
      cancelText: 'İptal',
      onConfirm: onSubmit,
      onCancel,
    });
  }
}

export const modal = Modal;
