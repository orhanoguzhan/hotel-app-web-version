// views/settings.js
import { api, toast, store } from '../core/index.js';
import { FormBuilder } from '../components/FormBuilder.js';
import { DataTable } from '../components/DataTable.js';

export const SettingsView = {
  data: {
    staff: [],
    departments: [],
    activeTab: 'staff',
  },

  async render() {
    let html = `
      <div class="view-container settings-view">
        <div class="view-header">
          <h2>Ayarlar</h2>
          <div class="settings-tabs">
            <button class="tab-btn ${this.data.activeTab === 'staff' ? 'active' : ''}" 
                    onclick="handleSwitchSettingsTab('staff')">Personel Yönetimi</button>
            <button class="tab-btn ${this.data.activeTab === 'departments' ? 'active' : ''}" 
                    onclick="handleSwitchSettingsTab('departments')">Departmanlar</button>
            <button class="tab-btn ${this.data.activeTab === 'system' ? 'active' : ''}" 
                    onclick="handleSwitchSettingsTab('system')">Sistem Ayarları</button>
          </div>
        </div>

        <div class="settings-content">
    `;

    if (this.data.activeTab === 'staff') {
      html += `
        <div class="tab-panel">
          <h3>Personel Listesi</h3>
          <button class="btn btn-primary" onclick="handleAddStaff()">+ Personel Ekle</button>
          ${DataTable.create(
            this.data.staff,
            [
              { key: 'name', label: 'Adı' },
              { key: 'position', label: 'Pozisyon' },
              { key: 'department', label: 'Departman' },
              { key: 'email', label: 'Email' },
              { key: 'phone', label: 'Telefon' },
              { key: 'status', label: 'Durum' },
            ],
            { onEdit: true, onDelete: true }
          )}
        </div>
      `;
    } else if (this.data.activeTab === 'departments') {
      html += `
        <div class="tab-panel">
          <h3>Departmanlar</h3>
          <button class="btn btn-primary" onclick="handleAddDepartment()">+ Departman Ekle</button>
          ${DataTable.create(
            this.data.departments,
            [
              { key: 'name', label: 'Adı' },
              { key: 'manager', label: 'Müdürü' },
              { key: 'staffCount', label: 'Personel Sayısı' },
              { key: 'budget', label: 'Bütçe' },
            ],
            { onEdit: true, onDelete: true }
          )}
        </div>
      `;
    } else if (this.data.activeTab === 'system') {
      html += `
        <div class="tab-panel">
          <h3>Sistem Ayarları</h3>
          <div class="settings-form">
            <div class="setting-item">
              <label>Oteller Adı:</label>
              <input type="text" value="SafeHotel" class="form-input" />
            </div>
            <div class="setting-item">
              <label>Otel Telefonu:</label>
              <input type="tel" value="+90 212 555 1234" class="form-input" />
            </div>
            <div class="setting-item">
              <label>Otel Adresi:</label>
              <input type="text" value="İstanbul, Türkiye" class="form-input" />
            </div>
            <div class="setting-item">
              <label>Zaman Dilimi:</label>
              <select class="form-input">
                <option>UTC+3 (Türkiye)</option>
                <option>UTC+0 (Londra)</option>
                <option>UTC+1 (Paris)</option>
              </select>
            </div>
            <div class="setting-item">
              <label>Dil:</label>
              <select class="form-input">
                <option>Türkçe</option>
                <option>English</option>
                <option>Deutsch</option>
              </select>
            </div>
            <button class="btn btn-primary" onclick="handleSaveSettings()">Kaydet</button>
          </div>
        </div>
      `;
    }

    html += '</div></div>';
    return html;
  },

  async init() {
    try {
      this.data.staff = await api.get('/staff');
      this.data.departments = await api.get('/departments');
    } catch (error) {
      toast.error('Ayarlar yüklenemedi');
    }
  },

  destroy() {},
};

window.handleSwitchSettingsTab = (tab) => {
  if (window.currentView?.data) {
    window.currentView.data.activeTab = tab;
  }
};

window.handleAddStaff = () => {
  window.location.hash = '#/settings?action=add-staff';
};

window.handleAddDepartment = () => {
  window.location.hash = '#/settings?action=add-department';
};

window.handleSaveSettings = () => {
  toast.success('Ayarlar kaydedildi');
};
