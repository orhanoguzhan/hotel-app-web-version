// components/Sidebar.js
import { store, router } from '../core/index.js';

export const Sidebar = {
  template: `
    <div class="sidebar">
      <div class="sidebar-header">
        <h1 class="sidebar-brand">SafeHotel</h1>
        <button class="sidebar-toggle" data-toggle-sidebar>☰</button>
      </div>

      <nav class="sidebar-nav">
        <ul class="nav-menu">
          <li class="nav-item">
            <a href="#/dashboard" class="nav-link">
              <span class="nav-icon">📊</span>
              <span class="nav-label">Dashboard</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/rooms" class="nav-link">
              <span class="nav-icon">🛏️</span>
              <span class="nav-label">Odalar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/reservations" class="nav-link">
              <span class="nav-icon">📅</span>
              <span class="nav-label">Rezervasyonlar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/users" class="nav-link">
              <span class="nav-icon">👥</span>
              <span class="nav-label">Kullanıcılar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/invoices" class="nav-link">
              <span class="nav-icon">💳</span>
              <span class="nav-label">Faturalar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/services" class="nav-link">
              <span class="nav-icon">🔧</span>
              <span class="nav-label">Servisler</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/faults" class="nav-link">
              <span class="nav-icon">⚡</span>
              <span class="nav-label">Arızalar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/housekeeping" class="nav-link">
              <span class="nav-icon">🧹</span>
              <span class="nav-label">Temizlik</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/events" class="nav-link">
              <span class="nav-icon">🎉</span>
              <span class="nav-label">Etkinlikler</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/reports" class="nav-link">
              <span class="nav-icon">📈</span>
              <span class="nav-label">Raporlar</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/sql-query" class="nav-link">
              <span class="nav-icon">🔍</span>
              <span class="nav-label">SQL Sorgusu</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#/settings" class="nav-link">
              <span class="nav-icon">⚙️</span>
              <span class="nav-label">Ayarlar</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="sidebar-footer">
        <div class="user-profile">
          <div class="user-avatar">A</div>
          <div class="user-info">
            <div class="user-name">Admin</div>
            <button class="logout-btn" onclick="handleLogout()">Çıkış</button>
          </div>
        </div>
      </div>
    </div>
  `,

  render() {
    return this.template;
  },

  onMount() {
    const route = router.getCurrentRoute();
    if (route) {
      const navLinks = document.querySelectorAll('.nav-link');
      navLinks.forEach((link) => {
        const href = link.getAttribute('href').slice(1);
        if (href === route.path) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  },
};

window.handleLogout = () => {
  store.logout();
  window.location.hash = '#/login';
};
