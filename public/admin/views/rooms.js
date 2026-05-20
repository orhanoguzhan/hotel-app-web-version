// views/rooms.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';
import { RoomGrid } from '../components/RoomGrid.js';
import { SearchBar } from '../components/SearchBar.js';
import { debounce } from '../core/Utils.js';

export const RoomsView = {
  data: {
    rooms: [],
    filteredRooms: [],
    selectedFloor: null,
    selectedStatus: 'all',
    searchQuery: '',
  },

  normalizeRow(r) {
    return {
      id: r.id,
      number: r.room_number,
      type: r.room_type,
      floor: r.floor,
      capacity: '—',
      status: r.status,
      guest_name: r.guest_name,
    };
  },

  applyFilters() {
    const floor = this.data.selectedFloor;
    const status = this.data.selectedStatus;
    const q = (this.data.searchQuery || '').toLowerCase().trim();
    this.data.filteredRooms = this.data.rooms.filter((room) => {
      if (floor && String(room.floor) !== String(floor)) return false;
      if (status && status !== 'all' && room.status !== status) return false;
      if (q) {
        const blob = `${room.number} ${room.type} ${room.status} ${room.guest_name || ''}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  },

  async render() {
    let html = `
      <div class="view-container rooms-view">
        <div class="view-header">
          <h2>Odalar</h2>
          <button class="btn btn-primary" onclick="handleCreateRoom()">+ Oda Ekle</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Kat:</label>
            <select id="floor-filter" onchange="handleFloorFilter(this.value)">
              <option value="">Tümü</option>
              <option value="1">1. Kat</option>
              <option value="2">2. Kat</option>
              <option value="3">3. Kat</option>
              <option value="4">4. Kat</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Durum:</label>
            <select id="status-filter" onchange="handleStatusFilter(this.value)">
              <option value="all">Tümü</option>
              <option value="available">Boş</option>
              <option value="occupied">Dolu</option>
              <option value="maintenance">Bakım</option>
              <option value="cleaning">Temizleniyor</option>
            </select>
          </div>
          ${SearchBar.create()}
        </div>

        <div class="room-grid-section">
          <h3>Oda Düzeni</h3>
          ${RoomGrid.create(this.data.filteredRooms || this.data.rooms, {
            onRoomClick: true,
          })}
        </div>

        <div class="room-table-section">
          <h3>Oda Listesi</h3>
          ${DataTable.create(
            this.data.filteredRooms || this.data.rooms,
            [
              { key: 'number', label: 'Oda No' },
              { key: 'type', label: 'Tür' },
              { key: 'floor', label: 'Kat' },
              { key: 'capacity', label: 'Kapasite' },
              { key: 'status', label: 'Durum' },
            ],
            { onEdit: true, onDelete: true }
          )}
        </div>
      </div>
    `;

    return html;
  },

  async init() {
    try {
      const rows = await api.get('/hotel/rooms');
      this.data.rooms = (rows || []).map((r) => this.normalizeRow(r));
      this.applyFilters();
    } catch (error) {
      toast.error('Odalar yüklenemedi');
      this.data.rooms = [];
      this.data.filteredRooms = [];
    }
  },

  onMount() {
    const debounced = debounce((val) => {
      this.data.searchQuery = val;
      this.applyFilters();
      this.render().then((html) => {
        const main = document.getElementById('main-content');
        if (main && window.currentView === this) {
          main.innerHTML = html;
        }
      });
    }, 300);
    window.onSearch = (v) => debounced(v);
  },

  destroy() {},
};

window.handleCreateRoom = () => {
  window.location.hash = '#/rooms?action=create';
};

window.handleFloorFilter = async (floor) => {
  if (window.currentView?.data) {
    window.currentView.data.selectedFloor = floor || null;
    window.currentView.applyFilters?.();
    const main = document.getElementById('main-content');
    if (main && window.currentView?.render) {
      main.innerHTML = await window.currentView.render();
    }
  }
};

window.handleStatusFilter = async (status) => {
  if (window.currentView?.data) {
    window.currentView.data.selectedStatus = status;
    window.currentView.applyFilters?.();
    const main = document.getElementById('main-content');
    if (main && window.currentView?.render) {
      main.innerHTML = await window.currentView.render();
    }
  }
};
