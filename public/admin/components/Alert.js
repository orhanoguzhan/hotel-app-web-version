// components/Alert.js
export const Alert = {
  create(message, type = 'info', icon = true) {
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };

    const iconHtml = icon ? `<span class="alert-icon">${icons[type]}</span>` : '';

    return `
      <div class="alert alert-${type}">
        ${iconHtml}
        <span class="alert-message">${message}</span>
      </div>
    `;
  },
};
