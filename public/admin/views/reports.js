// views/reports.js
import { api, toast } from '../core/index.js';
import { Chart } from '../components/Chart.js';
import { DataTable } from '../components/DataTable.js';

export const ReportsView = {
  data: {
    occupancyData: [],
    revenueData: [],
    guestStats: {},
    reportType: 'occupancy',
  },

  async render() {
    let html = `
      <div class="view-container reports-view">
        <div class="view-header">
          <h2>Raporlar</h2>
          <div class="report-tabs">
            <button class="tab-btn ${this.data.reportType === 'occupancy' ? 'active' : ''}" 
                    onclick="handleSwitchReport('occupancy')">İşgal Durumu</button>
            <button class="tab-btn ${this.data.reportType === 'revenue' ? 'active' : ''}" 
                    onclick="handleSwitchReport('revenue')">Gelir</button>
            <button class="tab-btn ${this.data.reportType === 'guests' ? 'active' : ''}" 
                    onclick="handleSwitchReport('guests')">Misafir İstatistikleri</button>
          </div>
        </div>

        <div class="date-filters">
          <label>Başlangıç Tarihi:</label>
          <input type="date" id="start-date" />
          <label>Bitiş Tarihi:</label>
          <input type="date" id="end-date" />
          <button class="btn btn-secondary" onclick="handleGenerateReport()">Oluştur</button>
          <button class="btn btn-secondary" onclick="handleExportReport()">İndir</button>
        </div>

        <div class="report-content">
          ${this.data.reportType === 'occupancy' ? Chart.lineChart(
            this.data.occupancyData,
            { title: 'Günlük İşgal Oranı', height: 350 }
          ) : ''}
          ${this.data.reportType === 'revenue' ? Chart.barChart(
            this.data.revenueData,
            { title: 'Günlük Gelir', height: 350 }
          ) : ''}
          ${this.data.reportType === 'guests' ? this.renderGuestStats() : ''}
        </div>
      </div>
    `;

    return html;
  },

  renderGuestStats() {
    return `
      <div class="guest-stats-grid">
        <div class="stat-box">
          <h4>Toplam Misafir</h4>
          <p class="stat-value">${this.data.guestStats.totalGuests || 0}</p>
        </div>
        <div class="stat-box">
          <h4>Yeni Misafir</h4>
          <p class="stat-value">${this.data.guestStats.newGuests || 0}</p>
        </div>
        <div class="stat-box">
          <h4>Ortalama Kalış Süresi</h4>
          <p class="stat-value">${this.data.guestStats.avgStayDays || 0} gün</p>
        </div>
        <div class="stat-box">
          <h4>Tekrar Ziyaret Oranı</h4>
          <p class="stat-value">${this.data.guestStats.repeatRate || 0}%</p>
        </div>
      </div>
    `;
  },

  async init() {
    try {
      this.data.occupancyData = this.generateOccupancyData();
      this.data.revenueData = this.generateRevenueData();
      this.data.guestStats = {
        totalGuests: 1250,
        newGuests: 45,
        avgStayDays: 3,
        repeatRate: 32,
      };
    } catch (error) {
      toast.error('Raporlar yüklenemedi');
    }
  },

  generateOccupancyData() {
    const data = [];
    for (let i = 0; i < 30; i++) {
      data.push({
        label: `Gün ${i + 1}`,
        value: Math.floor(Math.random() * 100),
      });
    }
    return data;
  },

  generateRevenueData() {
    const data = [];
    for (let i = 0; i < 7; i++) {
      data.push({
        label: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i],
        value: Math.floor(Math.random() * 10000) + 5000,
      });
    }
    return data;
  },

  destroy() {},
};

window.handleSwitchReport = (type) => {
  if (window.currentView?.data) {
    window.currentView.data.reportType = type;
  }
};

window.handleGenerateReport = () => {
  toast.info('Rapor oluşturuluyor...');
};

window.handleExportReport = () => {
  toast.success('Rapor indirilmesi başlatıldı');
};
