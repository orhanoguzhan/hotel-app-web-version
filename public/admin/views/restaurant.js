// views/restaurant.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';

export const RestaurantView = {
  data: {
    menu: [],
    orders: [],
    activeTab: 'menu',
  },

  async render() {
    let html = `
      <div class="view-container restaurant-view">
        <div class="view-header">
          <h2>Restoran Yönetimi</h2>
          <div class="tabs">
            <button class="tab-btn ${this.data.activeTab === 'menu' ? 'active' : ''}" onclick="handleSwitchTab('menu')">Menu</button>
            <button class="tab-btn ${this.data.activeTab === 'orders' ? 'active' : ''}" onclick="handleSwitchTab('orders')">Siparişler</button>
            <button class="tab-btn ${this.data.activeTab === 'tables' ? 'active' : ''}" onclick="handleSwitchTab('tables')">Masalar</button>
          </div>
        </div>
    `;

    if (this.data.activeTab === 'menu') {
      html += `
        <div class="tab-content">
          <button class="btn btn-primary" onclick="handleAddMenuItem()">+ Menu Öğesi Ekle</button>
          ${DataTable.create(
            this.data.menu,
            [
              { key: 'name', label: 'Adı' },
              { key: 'category', label: 'Kategori' },
              { key: 'price', label: 'Fiyat' },
              { key: 'description', label: 'Açıklama' },
            ],
            { onEdit: true, onDelete: true }
          )}
        </div>
      `;
    } else if (this.data.activeTab === 'orders') {
      html += `
        <div class="tab-content">
          ${DataTable.create(
            this.data.orders,
            [
              { key: 'orderNumber', label: 'Sipariş No' },
              { key: 'table', label: 'Masa' },
              { key: 'items', label: 'Ürünler' },
              { key: 'total', label: 'Toplam' },
              { key: 'status', label: 'Durum' },
            ],
            { onEdit: true }
          )}
        </div>
      `;
    }

    html += '</div>';
    return html;
  },

  async init() {
    try {
      this.data.menu = await api.get('/restaurant/menu');
      this.data.orders = await api.get('/restaurant/orders');
    } catch (error) {
      toast.error('Restoran verileri yüklenemedi');
    }
  },

  destroy() {},
};

window.handleSwitchTab = (tab) => {
  if (window.currentView?.data) {
    window.currentView.data.activeTab = tab;
  }
};

window.handleAddMenuItem = () => {
  window.location.hash = '#/restaurant?action=add-menu';
};
