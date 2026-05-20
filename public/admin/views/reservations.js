// views/reservations.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const ReservationsView = {
  data: {
    reservations: [],
    allReservations: [],
    currentPage: 1,
    itemsPerPage: 10,
    statusFilter: '',
    startDate: '',
    endDate: '',
  },

  mapRow(r) {
    const guest =
      r.guest_display ||
      [r.first_name, r.last_name].filter(Boolean).join(' ') ||
      'Misafir';
    return {
      id: r.id,
      guestName: guest,
      roomNumber: r.room_code || r.room_number_joined || '',
      checkIn: r.check_in_date,
      checkOut: r.check_out_date,
      status: r.status,
      totalPrice: r.total_amount != null ? Number(r.total_amount).toFixed(2) : '',
    };
  },

  applyClientFilters() {
    let list = [...this.data.allReservations];
    if (this.data.statusFilter) {
      list = list.filter((x) => x.status === this.data.statusFilter);
    }
    if (this.data.startDate) {
      list = list.filter((x) => x.check_in_date >= this.data.startDate);
    }
    if (this.data.endDate) {
      list = list.filter((x) => x.check_out_date <= this.data.endDate);
    }
    this.data.reservations = list.map((r) => this.mapRow(r));
  },

  async render() {
    const paginatedData = this.data.reservations.slice(
      (this.data.currentPage - 1) * this.data.itemsPerPage,
      this.data.currentPage * this.data.itemsPerPage
    );

    return `
      <div class="view-container reservations-view">
        <div class="view-header">
          <h2>Rezervasyonlar</h2>
          <button class="btn btn-primary" onclick="handleCreateReservation()">+ Yeni Rezervasyon</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Durum:</label>
            <select id="res-status-filter" onchange="handleReservationStatusFilter(this.value)">
              <option value="">Tümü</option>
              <option value="confirmed">Onaylandı</option>
              <option value="checked_in">Check-in</option>
              <option value="checked_out">Check-out</option>
              <option value="cancelled">İptal</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Tarih Aralığı:</label>
            <input type="date" id="res-start-date" onchange="handleReservationDateFilter()" />
            <input type="date" id="res-end-date" onchange="handleReservationDateFilter()" />
          </div>
        </div>

        ${DataTable.create(
          paginatedData,
          [
            { key: 'guestName', label: 'Misafir Adı' },
            { key: 'roomNumber', label: 'Oda' },
            { key: 'checkIn', label: 'Giriş' },
            { key: 'checkOut', label: 'Çıkış' },
            { key: 'status', label: 'Durum' },
            { key: 'totalPrice', label: 'Tutar' },
          ],
          { onEdit: true, onDelete: true }
        )}

        <div class="pagination-section">
          <button class="btn btn-secondary" type="button" onclick="handleReservationsPage(-1)">Önceki</button>
          <span class="page-info">Sayfa ${this.data.currentPage}</span>
          <button class="btn btn-secondary" type="button" onclick="handleReservationsPage(1)">Sonraki</button>
        </div>
      </div>
    `;
  },

  async reloadFromApi() {
    const params = new URLSearchParams();
    if (this.data.statusFilter) params.set('status', this.data.statusFilter);
    if (this.data.startDate) params.set('start_date', this.data.startDate);
    if (this.data.endDate) params.set('end_date', this.data.endDate);
    const q = params.toString();
    const rows = await api.get('/reservations' + (q ? `?${q}` : ''));
    this.data.allReservations = Array.isArray(rows) ? rows : [];
    this.data.reservations = this.data.allReservations.map((r) => this.mapRow(r));
    this.data.currentPage = 1;
  },

  async init() {
    try {
      await this.reloadFromApi();
    } catch (error) {
      toast.error('Rezervasyonlar yüklenemedi');
      this.data.reservations = [];
      this.data.allReservations = [];
    }
  },

  destroy() {},
};

window.handleCreateReservation = () => {
  window.location.hash = '#/reservations?action=create';
};

window.handleReservationStatusFilter = async (status) => {
  if (window.currentView?.data) {
    window.currentView.data.statusFilter = status || '';
    try {
      await window.currentView.reloadFromApi();
      const main = document.getElementById('main-content');
      if (main) main.innerHTML = await window.currentView.render();
    } catch (e) {
      toast.error('Filtre uygulanamadı');
    }
  }
};

window.handleReservationDateFilter = async () => {
  const v = window.currentView;
  if (!v?.data) return;
  v.data.startDate = document.getElementById('res-start-date')?.value || '';
  v.data.endDate = document.getElementById('res-end-date')?.value || '';
  try {
    await v.reloadFromApi();
    const main = document.getElementById('main-content');
    if (main) main.innerHTML = await v.render();
  } catch (e) {
    toast.error('Filtre uygulanamadı');
  }
};

window.handleReservationsPage = async (delta) => {
  const v = window.currentView;
  if (!v?.data) return;
  const maxPage = Math.max(1, Math.ceil(v.data.reservations.length / v.data.itemsPerPage));
  v.data.currentPage = Math.min(maxPage, Math.max(1, v.data.currentPage + delta));
  const main = document.getElementById('main-content');
  if (main) main.innerHTML = await v.render();
};
