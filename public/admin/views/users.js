// views/users.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const UsersView = {
  data: {
    users: [],
    filteredUsers: [],
    selectedRole: 'all',
  },

  normalizeUser(u) {
    return {
      id: u.id,
      name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.email || '',
      email: u.email,
      role: u.role,
      status: u.is_active === false ? 'Pasif' : 'Aktif',
      createdAt: u.created_at
        ? new Date(u.created_at).toLocaleDateString('tr-TR')
        : '',
    };
  },

  async render() {
    let html = `
      <div class="view-container users-view">
        <div class="view-header">
          <h2>Kullanıcılar</h2>
          <button class="btn btn-primary" onclick="handleCreateUser()">+ Kullanıcı Ekle</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Rol:</label>
            <select onchange="handleUserRoleFilter(this.value)">
              <option value="">Tümü</option>
              <option value="admin">Admin</option>
              <option value="staff">Personel</option>
              <option value="guest">Misafir</option>
            </select>
          </div>
          <input type="text" placeholder="Ara..." class="search-input" />
        </div>

        ${DataTable.create(
          this.data.filteredUsers || this.data.users,
          [
            { key: 'name', label: 'Adı' },
            { key: 'email', label: 'Email' },
            { key: 'role', label: 'Rol' },
            { key: 'status', label: 'Durum' },
            { key: 'createdAt', label: 'Kayıt Tarihi' },
          ],
          { onEdit: true, onDelete: true }
        )}
      </div>
    `;

    return html;
  },

  async init() {
    try {
      const rows = await api.get('/users');
      this.data.users = (rows || []).map((u) => this.normalizeUser(u));
      this.data.filteredUsers = this.data.users;
    } catch (error) {
      toast.error('Kullanıcılar yüklenemedi');
      this.data.users = [];
      this.data.filteredUsers = [];
    }
  },

  destroy() {},
};

window.handleCreateUser = () => {
  window.location.hash = '#/users?action=create';
};

window.handleUserRoleFilter = async (role) => {
  if (window.currentView?.data) {
    window.currentView.data.selectedRole = role;
    window.currentView.data.filteredUsers = role
      ? window.currentView.data.users.filter((u) => u.role === role)
      : window.currentView.data.users;
    const main = document.getElementById('main-content');
    if (main && window.currentView?.render) {
      main.innerHTML = await window.currentView.render();
    }
  }
};
