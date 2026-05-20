// core/Toast.js - Toast notifications
export class Toast {
  static create(message, type = 'info', options = {}) {
    const {
      duration = 5000,
      icon = true,
      action = null,
    } = options;

    const container = document.getElementById('toast-container') || this.createContainer();
    const toast = document.createElement('div');
    const id = `toast-${Date.now()}`;
    toast.id = id;
    toast.className = `toast toast-${type}`;

    const iconMap = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };

    let html = `<div class="toast-content">`;
    if (icon) {
      html += `<span class="toast-icon">${iconMap[type]}</span>`;
    }
    html += `<span class="toast-message">${message}</span>`;
    if (action) {
      html += `<button class="toast-action">${action.label}</button>`;
    }
    html += `</div>`;
    html += `<div class="toast-progress"></div>`;

    toast.innerHTML = html;
    container.appendChild(toast);

    if (action) {
      toast.querySelector('.toast-action').onclick = action.onClick;
    }

    toast.onclick = () => this.dismiss(id);

    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }

    // Animate in
    setTimeout(() => toast.classList.add('toast-active'), 10);

    return id;
  }

  static dismiss(id) {
    const toast = document.getElementById(id);
    if (toast) {
      toast.classList.remove('toast-active');
      setTimeout(() => toast.remove(), 300);
    }
  }

  static createContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
  }

  static success(message, options = {}) {
    return this.create(message, 'success', options);
  }

  static error(message, options = {}) {
    return this.create(message, 'error', options);
  }

  static warning(message, options = {}) {
    return this.create(message, 'warning', options);
  }

  static info(message, options = {}) {
    return this.create(message, 'info', options);
  }
}

export const toast = Toast;
