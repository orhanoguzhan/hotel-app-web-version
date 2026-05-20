// views/faults.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const FaultsView = {
  data: {
    faults: [],
    kanbanData: {
      pending: [],
      inProgress: [],
      resolved: [],
    },
  },

  async render() {
    let html = `
      <div class="view-container faults-view">
        <div class="view-header">
          <h2>Arızalar</h2>
          <button class="btn btn-primary" onclick="handleCreateFault()">+ Arıza Bildir</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Durum:</label>
            <select onchange="handleFaultStatusFilter(this.value)">
              <option value="">Tümü</option>
              <option value="pending">Beklemede</option>
              <option value="in-progress">İşlemde</option>
              <option value="resolved">Çözüldü</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Öncelik:</label>
            <select>
              <option value="">Tümü</option>
              <option value="critical">Kritik</option>
              <option value="high">Yüksek</option>
              <option value="medium">Orta</option>
              <option value="low">Düşük</option>
            </select>
          </div>
        </div>

        <div class="kanban-board">
          <div class="kanban-column">
            <h3>Beklemede</h3>
            <div class="kanban-items" id="kanban-pending">
              <!-- Items will be populated here -->
            </div>
          </div>
          <div class="kanban-column">
            <h3>İşlemde</h3>
            <div class="kanban-items" id="kanban-in-progress">
              <!-- Items will be populated here -->
            </div>
          </div>
          <div class="kanban-column">
            <h3>Çözüldü</h3>
            <div class="kanban-items" id="kanban-resolved">
              <!-- Items will be populated here -->
            </div>
          </div>
        </div>

        <h3>Arıza Listesi</h3>
        ${DataTable.create(
          this.data.faults,
          [
            { key: 'room', label: 'Oda' },
            { key: 'category', label: 'Kategori' },
            { key: 'description', label: 'Açıklama' },
            { key: 'priority', label: 'Öncelik' },
            { key: 'status', label: 'Durum' },
          ],
          { onEdit: true, onDelete: true }
        )}
      </div>
    `;

    return html;
  },

  async init() {
    try {
      this.data.faults = await api.get('/faults');
      this.organizeKanban();
    } catch (error) {
      toast.error('Arızalar yüklenemedi');
      this.data.faults = [];
    }
  },

  organizeKanban() {
    this.data.kanbanData = {
      pending: this.data.faults.filter((f) => f.status === 'pending'),
      inProgress: this.data.faults.filter((f) => f.status === 'in-progress'),
      resolved: this.data.faults.filter((f) => f.status === 'resolved'),
    };
  },

  destroy() {},
};

window.handleCreateFault = () => {
  window.location.hash = '#/faults?action=create';
};

window.handleFaultStatusFilter = (status) => {
  // Filter implementation
};
