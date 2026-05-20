// views/housekeeping.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const HousekeepingView = {
  data: {
    tasks: [],
  },

  async render() {
    let html = `
      <div class="view-container housekeeping-view">
        <div class="view-header">
          <h2>Temizlik Görevleri</h2>
          <button class="btn btn-primary" onclick="handleCreateTask()">+ Görev Ekle</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Durum:</label>
            <select onchange="handleTaskStatusFilter(this.value)">
              <option value="">Tümü</option>
              <option value="pending">Beklemede</option>
              <option value="in-progress">İşlemde</option>
              <option value="completed">Tamamlandı</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Kat:</label>
            <select onchange="handleTaskFloorFilter(this.value)">
              <option value="">Tümü</option>
              <option value="1">1. Kat</option>
              <option value="2">2. Kat</option>
              <option value="3">3. Kat</option>
              <option value="4">4. Kat</option>
            </select>
          </div>
        </div>

        <div class="kanban-board">
          <div class="kanban-column">
            <h3>Beklemede</h3>
            <div class="task-list">
              <!-- Tasks will be populated -->
            </div>
          </div>
          <div class="kanban-column">
            <h3>İşlemde</h3>
            <div class="task-list">
              <!-- Tasks will be populated -->
            </div>
          </div>
          <div class="kanban-column">
            <h3>Tamamlandı</h3>
            <div class="task-list">
              <!-- Tasks will be populated -->
            </div>
          </div>
        </div>

        <h3>Tüm Görevler</h3>
        ${DataTable.create(
          this.data.tasks,
          [
            { key: 'roomNumber', label: 'Oda' },
            { key: 'type', label: 'Tür' },
            { key: 'assignedTo', label: 'Atanan Kişi' },
            { key: 'status', label: 'Durum' },
            { key: 'scheduledDate', label: 'Planlanmış Tarih' },
          ],
          { onEdit: true, onDelete: true }
        )}
      </div>
    `;

    return html;
  },

  async init() {
    try {
      this.data.tasks = await api.get('/housekeeping');
    } catch (error) {
      toast.error('Temizlik görevleri yüklenemedi');
      this.data.tasks = [];
    }
  },

  destroy() {},
};

window.handleCreateTask = () => {
  window.location.hash = '#/housekeeping?action=create';
};

window.handleTaskStatusFilter = (status) => {
  // Filter implementation
};

window.handleTaskFloorFilter = (floor) => {
  // Filter implementation
};
