// views/service-requests.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const ServiceRequestsView = {
  data: {
    services: [],
  },

  async render() {
    let html = `
      <div class="view-container services-view">
        <div class="view-header">
          <h2>Servis Talepleri</h2>
          <button class="btn btn-primary" onclick="handleCreateService()">+ Servis Talep Et</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Durum:</label>
            <select onchange="handleServiceStatusFilter(this.value)">
              <option value="">Tümü</option>
              <option value="pending">Beklemede</option>
              <option value="in-progress">İşlemde</option>
              <option value="completed">Tamamlandı</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Öncelik:</label>
            <select>
              <option value="">Tümü</option>
              <option value="urgent">Acil</option>
              <option value="high">Yüksek</option>
              <option value="normal">Normal</option>
              <option value="low">Düşük</option>
            </select>
          </div>
        </div>

        ${DataTable.create(
          this.data.services,
          [
            { key: 'title', label: 'Başlık' },
            { key: 'room', label: 'Oda' },
            { key: 'priority', label: 'Öncelik' },
            { key: 'status', label: 'Durum' },
            { key: 'createdAt', label: 'Talep Zamanı' },
          ],
          { onEdit: true, onDelete: true }
        )}
      </div>
    `;

    return html;
  },

  async init() {
    try {
      this.data.services = await api.get('/services');
    } catch (error) {
      toast.error('Servis talepleri yüklenemedi');
      this.data.services = [];
    }
  },

  destroy() {},
};

window.handleCreateService = () => {
  window.location.hash = '#/services?action=create';
};

window.handleServiceStatusFilter = (status) => {
  // Filter implementation
};
