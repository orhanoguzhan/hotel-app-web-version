// components/Badge.js
export const Badge = {
  create(text, variant = 'primary', size = 'md', icon = null) {
    const iconHtml = icon ? `<span class="badge-icon">${icon}</span>` : '';
    return `
      <span class="badge badge-${variant} badge-${size}">
        ${iconHtml}
        <span class="badge-text">${text}</span>
      </span>
    `;
  },
};
