// core/App.js - Main application bootstrapper
import { store } from './Store.js';
import { router } from './Router.js';
import { toast } from './Toast.js';

export class App {
  static _idleTimer = null;
  static _lastActivity = Date.now();
  static _bootstrapped = false;

  static bumpIdleClock() {
    App._lastActivity = Date.now();
  }

  static ensureIdleWatcher() {
    if (App._idleWatcherAttached) return;
    App._idleWatcherAttached = true;
    const IDLE_MS = 30 * 60 * 1000;
    const bump = () => {
      App._lastActivity = Date.now();
    };
    ['click', 'keydown', 'scroll', 'touchstart'].forEach((ev) => {
      document.addEventListener(ev, bump, { passive: true });
    });
    App._idleTimer = setInterval(() => {
      const auth = store.getState('auth');
      if (!auth?.isAuthenticated) return;
      if (Date.now() - App._lastActivity > IDLE_MS) {
        store.logout();
        toast.warning('30 dakika hareketsizlik nedeniyle oturum kapatıldı.');
        window.location.hash = '#/login';
        App._lastActivity = Date.now();
      }
    }, 30000);
  }

  static async initialize(routes) {
    if (!App._bootstrapped) {
      App._bootstrapped = true;
      router.addGuard(async (path, query) => {
        if (path === '/login') return true;
        const auth = store.getState('auth');
        return auth.isAuthenticated;
      });

      Object.entries(routes).forEach(([path, view]) => {
        router.register(path, view);
      });

      App.setupGlobalListeners();
    }

    const hash = window.location.hash.split('?')[0].slice(1);
    if (!hash || hash === '/') {
      const auth = store.getState('auth');
      window.location.hash = auth.isAuthenticated ? '#/dashboard' : '#/login';
    } else {
      await router.handleRoute();
    }

    App.ensureIdleWatcher();
    App.bumpIdleClock();
  }

  static setupGlobalListeners() {
    // Handle API errors globally
    window.addEventListener('apiError', (e) => {
      const error = e.detail;
      if (error.status === 401) {
        store.logout();
        window.location.hash = '#/login';
        toast.error('Oturumunuz sona erdi. Lütfen tekrar giriş yapınız.');
      } else if (error.status === 429) {
        toast.error('Çok fazla istek gönderildi. Lütfen bekleyiniz.');
      } else {
        toast.error(error.message || 'Bir hata oluştu');
      }
    });

    // Sidebar toggle
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-toggle-sidebar]')) {
        const ui = store.getState('ui');
        store.setState('ui', { sidebarOpen: !ui.sidebarOpen });
      }
    });
  }
}

export const app = App;
