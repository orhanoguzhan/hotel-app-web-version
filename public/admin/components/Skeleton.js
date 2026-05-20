// components/Skeleton.js
export const Skeleton = {
  statCard() {
    return `
      <div class="stat-card skeleton">
        <div class="skeleton-icon"></div>
        <div class="skeleton-line" style="width: 60%; margin-top: 10px;"></div>
        <div class="skeleton-line" style="width: 80%; margin-top: 10px;"></div>
      </div>
    `;
  },

  tableRow(columns = 5) {
    let html = '<tr class="skeleton-row">';
    for (let i = 0; i < columns; i++) {
      html += '<td><div class="skeleton-line"></div></td>';
    }
    html += '</tr>';
    return html;
  },

  card() {
    return `
      <div class="card skeleton">
        <div class="skeleton-line" style="width: 60%; height: 20px;"></div>
        <div class="skeleton-line" style="width: 100%; margin-top: 15px; height: 200px;"></div>
      </div>
    `;
  },
};
