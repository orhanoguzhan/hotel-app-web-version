// components/StatCard.js
export const StatCard = {
  create(icon, label, value, trend = null, onClick = null) {
    const trendHtml = trend
      ? `<div class="stat-trend ${trend.direction === 'up' ? 'trend-up' : 'trend-down'}">
          ${trend.direction === 'up' ? '↑' : '↓'} ${trend.value}%
        </div>`
      : '';

    const onClick_attr = onClick ? `onclick="${onClick}"` : '';
    
    return `
      <div class="stat-card" style="${onClick ? 'cursor: pointer;' : ''}">
        <div class="stat-header">
          <span class="stat-icon">${icon}</span>
          <span class="stat-label">${label}</span>
        </div>
        <div class="stat-value">${value}</div>
        ${trendHtml}
      </div>
    `;
  },
};
