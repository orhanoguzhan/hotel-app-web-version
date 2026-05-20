// components/TopBar.js
import { store } from '../core/index.js';
import { api } from '../core/ApiService.js';
import { debounce } from '../core/Utils.js';

async function refreshNotificationBadge() {
  try {
    const n = await api.get('/notifications');
    const el = document.getElementById('notification-count');
    if (!el) return;
    const t = Number(n.badgeTotal || 0);
    el.textContent = t > 99 ? '99+' : String(t);
    el.style.display = t > 0 ? 'inline' : 'none';
  } catch {
    const el = document.getElementById('notification-count');
    if (el) el.textContent = '0';
  }
}

export const TopBar = {
  _badgeTimer: null,

  template: `
    <div class="topbar">
      <div class="topbar-left">
        <h2 class="topbar-title" id="page-title">Dashboard</h2>
        <div class="breadcrumb" id="breadcrumb"></div>
      </div>

      <div class="topbar-right">
        <div class="search-box">
          <input type="text" placeholder="Ara (sayfa adı)..." class="search-input" id="global-search" />
          <span class="search-icon">🔍</span>
        </div>

        <div class="topbar-notifications">
          <button type="button" class="notification-bell" id="notification-bell" title="Bildirimler">
            🔔
            <span class="notification-badge" id="notification-count">0</span>
          </button>
        </div>

        <div class="topbar-user">
          <div class="user-menu">
            <button type="button" class="user-menu-btn" id="user-menu-trigger">
              <span class="user-initial" id="user-initial">A</span>
              <span class="user-name" id="user-display-name">Admin</span>
              <span class="dropdown-arrow">▼</span>
            </button>
            <div class="user-dropdown" id="user-dropdown" style="display:none;">
              <a href="#/settings">Profil</a>
              <a href="#/settings">Ayarlar</a>
              <a href="#" onclick="handleLogout(event)">Çıkış</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,

  render() {
    return this.template;
  },

  onMount() {
    const auth = store.getState('auth');
    const user = auth?.user;
    const initial = document.getElementById('user-initial');
    const nameEl = document.getElementById('user-display-name');
    if (user && initial) {
      const n = (user.first_name || user.email || 'A').charAt(0).toUpperCase();
      initial.textContent = n;
    }
    if (user && nameEl) {
      const display =
        [user.first_name, user.last_name].filter(Boolean).join(' ') ||
        user.email ||
        'Kullanıcı';
      nameEl.textContent = display;
    }

    const userMenuTrigger = document.getElementById('user-menu-trigger');
    const userDropdown = document.getElementById('user-dropdown');

    userMenuTrigger?.addEventListener('click', () => {
      userDropdown.style.display =
        userDropdown.style.display === 'none' ? 'block' : 'none';
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.user-menu')) {
        userDropdown.style.display = 'none';
      }
    });

    const pageTitle = document.getElementById('page-title');
    const titles = {
      '/dashboard': 'Dashboard',
      '/rooms': 'Odalar',
      '/reservations': 'Rezervasyonlar',
      '/users': 'Kullanıcılar',
      '/invoices': 'Faturalar',
      '/services': 'Servisler',
      '/faults': 'Arızalar',
      '/housekeeping': 'Temizlik',
      '/events': 'Etkinlikler',
      '/reports': 'Raporlar',
      '/sql-query': 'SQL Sorgusu',
      '/settings': 'Ayarlar',
    };
    if (pageTitle && window.currentRoute) {
      pageTitle.textContent = titles[window.currentRoute.path] || 'Dashboard';
    }

    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      const runSearch = debounce((raw) => {
        const q = (raw || '').toLowerCase().trim();
        if (!q) return;
        const routes = [
          ['dashboard', '#/dashboard'],
          ['oda', '#/rooms'],
          ['room', '#/rooms'],
          ['rezerv', '#/reservations'],
          ['kullanıcı', '#/users'],
          ['fatura', '#/invoices'],
          ['servis', '#/services'],
          ['arıza', '#/faults'],
          ['temizlik', '#/housekeeping'],
          ['rapor', '#/reports'],
          ['sql', '#/sql-query'],
          ['ayar', '#/settings'],
        ];
        for (const [key, hash] of routes) {
          if (q.includes(key)) {
            window.location.hash = hash;
            return;
          }
        }
      }, 300);
      searchInput.addEventListener('input', (e) => runSearch(e.target.value));
    }

    window.__refreshNotificationBadge = refreshNotificationBadge;
    refreshNotificationBadge();
    if (TopBar._badgeTimer) clearInterval(TopBar._badgeTimer);
    TopBar._badgeTimer = setInterval(refreshNotificationBadge, 60000);
  },
};

window.handleLogout = (e) => {
  e?.preventDefault();
  store.logout();
  window.location.hash = '#/login';
};
