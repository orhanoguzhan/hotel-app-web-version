// views/invoices.js
import { api, toast } from '../core/index.js';
import { DataTable } from '../components/DataTable.js';
import { exportToCSV } from '../core/Utils.js';

export const InvoicesView = {
  data: {
    invoices: [],
    stats: {},
    statusFilter: '',
  },

  mapInvoice(inv) {
    return {
      id: inv.id,
      number: inv.invoice_number,
      guestName: inv.guest_name,
      amount:
        inv.total_amount != null
          ? Number(inv.total_amount).toLocaleString('tr-TR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : '',
      dueDate: inv.created_at
        ? new Date(inv.created_at).toLocaleDateString('tr-TR')
        : '',
      status: inv.status,
    };
  },

  async render() {
    const mr = this.data.stats.monthly_revenue ?? this.data.stats.monthlyRevenue;
    const pa = this.data.stats.pending_amount ?? this.data.stats.pendingAmount;

    return `
      <div class="view-container invoices-view">
        <div class="view-header">
          <h2>Faturalar</h2>
          <button class="btn btn-primary" onclick="handleCreateInvoice()">+ Fatura Oluştur</button>
        </div>

        <div class="filters-bar">
          <div class="filter-group">
            <label>Durum:</label>
            <select id="inv-status-filter" onchange="handleInvoiceStatusFilter(this.value)">
              <option value="">Tümü</option>
              <option value="paid">Ödendi</option>
              <option value="pending">Beklemede</option>
              <option value="cancelled">İptal</option>
              <option value="refunded">İade</option>
            </select>
          </div>
          <button class="btn btn-secondary" type="button" onclick="handleExportCSV()">CSV İndir</button>
        </div>

        <div class="invoice-stats">
          <div class="stat-item">
            <h4>Toplam Gelir (Bu Ay)</h4>
            <p class="stat-value">${Number(mr || 0).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</p>
          </div>
          <div class="stat-item">
            <h4>Bekleyen Tutarlar</h4>
            <p class="stat-value">${Number(pa || 0).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺</p>
          </div>
        </div>

        ${DataTable.create(
          this.data.invoices,
          [
            { key: 'number', label: 'Fatura No' },
            { key: 'guestName', label: 'Misafir' },
            { key: 'amount', label: 'Tutar' },
            { key: 'dueDate', label: 'Tarih' },
            { key: 'status', label: 'Durum' },
          ],
          { onEdit: true, onDelete: true }
        )}
      </div>
    `;
  },

  async loadInvoices() {
    const q = this.data.statusFilter
      ? `?status=${encodeURIComponent(this.data.statusFilter)}`
      : '';
    const rows = await api.get('/invoices' + q);
    this.data.invoices = (rows || []).map((r) => this.mapInvoice(r));
  },

  async init() {
    try {
      const stats = await api.get('/invoices/stats');
      this.data.stats = stats || {};
      await this.loadInvoices();
    } catch (error) {
      toast.error('Faturalar yüklenemedi');
      this.data.invoices = [];
      this.data.stats = {};
    }
  },

  destroy() {},
};

window.handleCreateInvoice = () => {
  window.location.hash = '#/invoices?action=create';
};

window.handleInvoiceStatusFilter = async (status) => {
  const v = window.currentView;
  if (!v?.data) return;
  v.data.statusFilter = status || '';
  try {
    await v.loadInvoices();
    const main = document.getElementById('main-content');
    if (main) main.innerHTML = await v.render();
  } catch (e) {
    toast.error('Liste yüklenemedi');
  }
};

window.handleExportCSV = () => {
  const v = window.currentView;
  if (!v?.data?.invoices?.length) {
    toast.warning('Dışa aktarılacak kayıt yok');
    return;
  }
  exportToCSV(
    v.data.invoices.map((i) => ({
      fatura_no: i.number,
      misafir: i.guestName,
      tutar: i.amount,
      tarih: i.dueDate,
      durum: i.status,
    })),
    'faturalar.csv'
  );
  toast.success('CSV indirildi');
};
