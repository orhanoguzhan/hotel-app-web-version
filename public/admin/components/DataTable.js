// components/DataTable.js
import { escapeHtml } from '../core/Utils.js';

export const DataTable = {
  create(data, columns, options = {}) {
    const {
      onEdit = null,
      onDelete = null,
      selectable = false,
      pagination = true,
      itemsPerPage = 10,
    } = options;

    if (!data || data.length === 0) {
      return '<div class="empty-state"><p>Veri bulunamadı</p></div>';
    }

    let html = '<div class="data-table-wrapper"><table class="data-table">';

    // Header
    html += '<thead><tr>';
    if (selectable) html += '<th><input type="checkbox" class="select-all" /></th>';
    columns.forEach((col) => {
      html += `<th>${escapeHtml(String(col.label))}</th>`;
    });
    if (onEdit || onDelete) html += '<th>İşlemler</th>';
    html += '</tr></thead>';

    // Body
    html += '<tbody>';
    data.forEach((row, index) => {
      html += '<tr>';
      if (selectable) {
        html += `<td><input type="checkbox" data-id="${escapeHtml(String(row.id))}" /></td>`;
      }
      columns.forEach((col) => {
        const value = row[col.key];
        const display =
          value === null || value === undefined || value === ''
            ? '-'
            : escapeHtml(String(value));
        html += `<td>${display}</td>`;
      });
      if (onEdit || onDelete) {
        html += '<td class="action-cell">';
        if (onEdit) {
          html += `<button class="action-btn edit-btn" data-id="${escapeHtml(String(row.id))}" title="Düzenle">✎</button>`;
        }
        if (onDelete) {
          html += `<button class="action-btn delete-btn" data-id="${escapeHtml(String(row.id))}" title="Sil">🗑</button>`;
        }
        html += '</td>';
      }
      html += '</tr>';
    });
    html += '</tbody></table></div>';

    return html;
  },
};
