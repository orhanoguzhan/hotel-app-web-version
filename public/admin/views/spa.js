// views/spa.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const SpaView = {
  data: {
    packages: [],
    bookings: [],
    therapists: [],
  },

  async render() {
    let html = `
      <div class="view-container spa-view">
        <div class="view-header">
          <h2>Spa & Wellness</h2>
          <button class="btn btn-primary" onclick="handleAddPackage()">+ Paket Ekle</button>
        </div>

        <h3>Paketler</h3>
        ${DataTable.create(
          this.data.packages,
          [
            { key: 'name', label: 'Paket Adı' },
            { key: 'duration', label: 'Süre' },
            { key: 'price', label: 'Fiyat' },
            { key: 'description', label: 'Açıklama' },
          ],
          { onEdit: true, onDelete: true }
        )}

        <h3>Rezervasyonlar</h3>
        ${DataTable.create(
          this.data.bookings,
          [
            { key: 'guestName', label: 'Misafir' },
            { key: 'package', label: 'Paket' },
            { key: 'date', label: 'Tarih' },
            { key: 'time', label: 'Saat' },
            { key: 'status', label: 'Durum' },
          ],
          { onEdit: true }
        )}
      </div>
    `;

    return html;
  },

  async init() {
    try {
      this.data.packages = await api.get('/spa/packages');
      this.data.bookings = await api.get('/spa/bookings');
      this.data.therapists = await api.get('/spa/therapists');
    } catch (error) {
      toast.error('Spa verileri yüklenemedi');
    }
  },

  destroy() {},
};

window.handleAddPackage = () => {
  window.location.hash = '#/spa?action=add-package';
};
