// views/dashboard.js
import { api, toast } from '../core/index.js';
import { StatCard } from '../components/StatCard.js';
import { Chart } from '../components/Chart.js';
import { Skeleton } from '../components/Skeleton.js';
import { escapeHtml } from '../core/Utils.js';

export const DashboardView = {
  data: {
    dashboard: null,
    activities: [],
    refreshInterval: null,
  },

  async render() {
    let html = `
      <div class="view-container dashboard-view">
        <div class="view-content">
          <div class="stats-grid">
    `;

    if (!this.data.dashboard) {
      for (let i = 0; i < 4; i++) {
        html += Skeleton.statCard();
      }
    } else {
      const d = this.data.dashboard;
      html += StatCard.create('🛏️', 'Toplam Oda', d.totalRooms || 0);
      html += StatCard.create('🔑', 'Dolu Oda', d.occupiedRooms || 0);
      html += StatCard.create('✓', 'Boş Oda', d.availableRooms || 0);
      html += StatCard.create('📋', 'Bugün Check-in', d.todayCheckins || 0);
    }

    html += `
          </div>

          <div class="dashboard-grid">
            <div class="chart-section">
              ${
                this.data.dashboard
                  ? Chart.lineChart(
                      (this.data.dashboard.revenueLast7Days || []).map((x) => ({
                        label: x.label,
                        value: x.value,
                      })),
                      { title: 'Son 7 Günün Geliri (Ödenen Faturalar)', height: 250 }
                    )
                  : '<div class="loading">Yükleniyor...</div>'
              }
            </div>
            <div class="occupancy-section">
              ${
                this.data.dashboard
                  ? Chart.donutChart(
                      [
                        { label: 'Dolu', value: this.data.dashboard.occupiedRooms || 0 },
                        {
                          label: 'Diğer',
                          value:
                            (this.data.dashboard.availableRooms || 0) +
                            (this.data.dashboard.maintenanceRooms || 0) +
                            (this.data.dashboard.cleaningRooms || 0),
                        },
                      ],
                      { title: 'İşgal Oranı %' + (this.data.dashboard.occupancyRate ?? 0), size: 280 }
                    )
                  : '<div class="loading">Yükleniyor...</div>'
              }
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="activities-section">
              <h3>Son Etkinlikler</h3>
              <div class="activity-list" id="activity-list">
                ${this.renderActivityFeed()}
              </div>
            </div>
            <div class="pending-section">
              <h3>Bekleyen Görevler</h3>
              <div class="pending-tasks" id="pending-tasks">
                ${this.renderPendingTasks()}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    return html;
  },

  renderActivityFeed() {
    if (!this.data.activities || this.data.activities.length === 0) {
      return '<p class="empty-text">Etkinlik yok</p>';
    }

    return this.data.activities
      .slice(0, 12)
      .map((activity) => {
        const title = escapeHtml(activity.title || '');
        const time = escapeHtml(activity.time || '');
        const icon = escapeHtml(activity.icon || '📝');
        return `
      <div class="activity-item">
        <div class="activity-icon">${icon}</div>
        <div class="activity-content">
          <p class="activity-title">${title}</p>
          <p class="activity-time">${time}</p>
        </div>
      </div>
    `;
      })
      .join('');
  },

  renderPendingTasks() {
    const tasks = this.data.dashboard?.pendingTasks || [];
    if (!tasks.length) {
      return '<p class="empty-text">Bekleyen görev yok</p>';
    }

    return tasks
      .map(
        (task) => `
      <div class="task-item task-${escapeHtml(String(task.priority || 'medium'))}">
        <span class="task-title">${escapeHtml(task.title || '')}</span>
        <span class="task-badge">${escapeHtml(String(task.priority || ''))}</span>
      </div>
    `
      )
      .join('');
  },

  mapActivities(raw) {
    const rows = Array.isArray(raw) ? raw : raw?.data || [];
    return rows.map((row) => {
      let title = '';
      const type = row.type || row.source || '';
      if (type === 'service_request' || type === 'service') {
        title = `Servis: oda ${row.room_code || ''} (${row.status || ''})`;
      } else if (type === 'reservation') {
        title = `Rezervasyon: ${row.room_code || ''} — ${row.guest_name || ''} (${row.status || ''})`;
      } else if (type === 'fault_request' || type === 'fault') {
        title = `Arıza: oda ${row.room_code || row.room_id || ''} (${row.status || ''})`;
      } else if (type === 'housekeeping') {
        title = `Temizlik: ${row.status || ''}`;
      } else {
        title = row.summary || JSON.stringify(row).slice(0, 80);
      }
      const created = row.created_at ? new Date(row.created_at) : new Date();
      return {
        icon: '📝',
        title,
        time: created.toLocaleString('tr-TR'),
      };
    });
  },

  async init() {
    try {
      const [dash, act] = await Promise.all([
        api.get('/hotel/dashboard'),
        api.get('/api/admin/activities?limit=25'),
      ]);
      this.data.dashboard = dash;
      this.data.activities = this.mapActivities(act);

      this.data.refreshInterval = setInterval(() => {
        this.refresh();
      }, 30000);
    } catch (error) {
      toast.error('Dashboard verisi yüklenemedi');
    }
  },

  async refresh() {
    try {
      const [dash, act] = await Promise.all([
        api.get('/hotel/dashboard'),
        api.get('/api/admin/activities?limit=25'),
      ]);
      this.data.dashboard = dash;
      this.data.activities = this.mapActivities(act);
      if (window.currentView === this) {
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.innerHTML = await this.render();
        this.onMount?.();
      }
    } catch (error) {
      console.error('Refresh error:', error);
    }
  },

  destroy() {
    if (this.data.refreshInterval) {
      clearInterval(this.data.refreshInterval);
    }
  },

  onMount() {},
};
