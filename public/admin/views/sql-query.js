// views/sql-query.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';
import { exportToCSV } from '../core/Utils.js';

export const SqlQueryView = {
  data: {
    queryHistory: [],
    queryResult: null,
    currentQuery: '',
    lastResultRows: null,
  },

  async render() {
    let html = `
      <div class="view-container sql-query-view">
        <div class="view-header">
          <h2>SQL Sorgu Aracı</h2>
        </div>

        <div class="sql-editor-section">
          <h3>Sorgu Yazın (SELECT only)</h3>
          <textarea 
            id="sql-query-input" 
            class="sql-editor" 
            placeholder="SELECT * FROM... (Sadece SELECT sorguları izin verilir)"
          ></textarea>
          <div class="sql-actions">
            <button class="btn btn-primary" onclick="handleExecuteQuery()">Çalıştır (Ctrl+Enter)</button>
            <button class="btn btn-secondary" onclick="handleClearQuery()">Temizle</button>
          </div>
        </div>

        <div class="query-results">
          <h3>Sonuçlar</h3>
          <button type="button" class="btn btn-secondary" onclick="handleExportSqlResults()">Sonucu CSV indir</button>
          <div id="query-results-container">
            <p class="placeholder">Henüz sorgu çalıştırılmadı</p>
          </div>
        </div>

        <div class="query-history">
          <h3>Sorgu Geçmişi</h3>
          <div class="history-list">
            ${this.data.queryHistory
              .map(
                (item, idx) => `
              <div class="history-item" onclick="handleLoadHistory(${idx})">
                <span class="history-time">${item.time}</span>
                <span class="history-query">${item.query.substring(0, 50)}...</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    return html;
  },

  async init() {
    // Load query history from localStorage
    const saved = localStorage.getItem('sqlQueryHistory');
    if (saved) {
      this.data.queryHistory = JSON.parse(saved);
    }
  },

  destroy() {},
};

window.handleExecuteQuery = async () => {
  const textarea = document.getElementById('sql-query-input');
  const query = textarea.value.trim();

  if (!query) {
    toast.warning('Lütfen bir sorgu yazınız');
    return;
  }

  if (!query.toUpperCase().startsWith('SELECT')) {
    toast.error('Sadece SELECT sorguları izin verilir');
    return;
  }

  try {
    const result = await api.post('/api/admin/query', { query });
    const container = document.getElementById('query-results-container');
    
    if (result.data && result.data.length > 0) {
      if (window.currentView?.data) {
        window.currentView.data.lastResultRows = result.data;
      }
      container.innerHTML = DataTable.create(
        result.data,
        Object.keys(result.data[0]).map((key) => ({ key, label: key }))
      );
    } else {
      if (window.currentView?.data) {
        window.currentView.data.lastResultRows = null;
      }
      container.innerHTML = '<p class="no-results">Sonuç bulunamadı</p>';
    }

    // Save to history
    const time = new Date().toLocaleTimeString('tr-TR');
    if (window.currentView?.data) {
      window.currentView.data.queryHistory.unshift({ query, time });
      localStorage.setItem('sqlQueryHistory', JSON.stringify(window.currentView.data.queryHistory));
    }

    toast.success('Sorgu başarıyla çalıştırıldı');
  } catch (error) {
    toast.error('Sorgu çalıştırılırken hata oluştu');
  }
};

window.handleClearQuery = () => {
  const textarea = document.getElementById('sql-query-input');
  textarea.value = '';
};

window.handleLoadHistory = (index) => {
  if (window.currentView?.data?.queryHistory[index]) {
    const textarea = document.getElementById('sql-query-input');
    textarea.value = window.currentView.data.queryHistory[index].query;
  }
};

window.handleExportSqlResults = () => {
  const rows = window.currentView?.data?.lastResultRows;
  if (!rows || !rows.length) {
    toast.warning('Önce bir SELECT sorgusu çalıştırın');
    return;
  }
  exportToCSV(rows, 'sql-sonuc.csv');
  toast.success('CSV indirildi');
};
