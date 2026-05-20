// views/events.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const EventsView = {
  data: {
    events: [],
  },

  async render() {
    let html = `
      <div class="view-container events-view">
        <div class="view-header">
          <h2>Etkinlikler</h2>
          <button class="btn btn-primary" onclick="handleCreateEvent()">+ Etkinlik Ekle</button>
        </div>

        <div class="calendar-view">
          <div class="calendar" id="event-calendar"></div>
        </div>

        <h3>Etkinlik Listesi</h3>
        ${DataTable.create(
          this.data.events,
          [
            { key: 'name', label: 'Etkinlik Adı' },
            { key: 'category', label: 'Kategori' },
            { key: 'date', label: 'Tarih' },
            { key: 'location', label: 'Konum' },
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
      this.data.events = await api.get('/events');
    } catch (error) {
      toast.error('Etkinlikler yüklenemedi');
      this.data.events = [];
    }
  },

  destroy() {},
};

window.handleCreateEvent = () => {
  window.location.hash = '#/events?action=create';
};
