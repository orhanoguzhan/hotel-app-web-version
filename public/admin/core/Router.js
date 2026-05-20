// core/Router.js - Hash-based routing
export class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.routeGuards = [];
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  register(path, view) {
    this.routes.set(path, view);
  }

  addGuard(guard) {
    this.routeGuards.push(guard);
  }

  async handleRoute() {
    const hash = window.location.hash.slice(1) || '/dashboard';
    const [path, ...queryParts] = hash.split('?');
    const query = {};

    if (queryParts.length > 0) {
      const params = new URLSearchParams(queryParts[0]);
      params.forEach((value, key) => (query[key] = value));
    }

    // Run guards
    for (const guard of this.routeGuards) {
      const canActivate = await guard(path, query);
      if (!canActivate) {
        window.location.hash = '#/login';
        return;
      }
    }

    const view = this.routes.get(path);
    if (!view) {
      window.location.hash = '#/dashboard';
      return;
    }

    this.currentRoute = { path, query, view };
    window.currentRoute = this.currentRoute;

    // Destroy previous view
    if (window.currentView && window.currentView.destroy) {
      window.currentView.destroy();
    }

    // Initialize new view
    window.currentView = view;
    if (view.init) {
      await view.init();
    }

    // Render view
    const container = document.getElementById('main-content');
    const html = await view.render();
    container.innerHTML = html;

    // Run post-render hooks
    if (view.onMount) {
      view.onMount();
    }

    if (typeof window.__refreshNotificationBadge === 'function') {
      window.__refreshNotificationBadge();
    }

    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
      const titles = {
        '/dashboard': 'Dashboard',
        '/rooms': 'Odalar',
        '/reservations': 'Rezervasyonlar',
        '/users': 'Kullanıcılar',
        '/invoices': 'Faturalar',
        '/services': 'Servisler',
        '/faults': 'Arızalar',
        '/housekeeping': 'Temizlik',
        '/restaurant': 'Restoran',
        '/spa': 'Spa',
        '/fitness': 'Fitness',
        '/events': 'Etkinlikler',
        '/reports': 'Raporlar',
        '/sql-query': 'SQL Sorgusu',
        '/settings': 'Ayarlar',
      };
      pageTitle.textContent = titles[path] || 'Dashboard';
    }
  }

  navigate(path) {
    window.location.hash = `#${path}`;
  }

  getCurrentRoute() {
    return this.currentRoute;
  }
}

export const router = new Router();
