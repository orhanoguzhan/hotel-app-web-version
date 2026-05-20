// views/fitness.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const FitnessView = {
  data: {
    classes: [],
    bookings: [],
    instructors: [],
  },

  async render() {
    let html = `
      <div class="view-container fitness-view">
        <div class="view-header">
          <h2>Fitness & Aktiviteler</h2>
          <button class="btn btn-primary" onclick="handleAddClass()">+ Sınıf Ekle</button>
        </div>

        <h3>Sınıflar</h3>
        ${DataTable.create(
          this.data.classes,
          [
            { key: 'name', label: 'Sınıf Adı' },
            { key: 'instructor', label: 'Eğitmeni' },
            { key: 'schedule', label: 'Saati' },
            { key: 'capacity', label: 'Kapasite' },
            { key: 'status', label: 'Durum' },
          ],
          { onEdit: true, onDelete: true }
        )}

        <h3>Katılımcılar</h3>
        ${DataTable.create(
          this.data.bookings,
          [
            { key: 'guestName', label: 'Misafir' },
            { key: 'class', label: 'Sınıf' },
            { key: 'date', label: 'Tarih' },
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
      this.data.classes = await api.get('/fitness/classes');
      this.data.bookings = await api.get('/fitness/bookings');
      this.data.instructors = await api.get('/fitness/instructors');
    } catch (error) {
      toast.error('Fitness verileri yüklenemedi');
    }
  },

  destroy() {},
};

window.handleAddClass = () => {
  window.location.hash = '#/fitness?action=add-class';
};
