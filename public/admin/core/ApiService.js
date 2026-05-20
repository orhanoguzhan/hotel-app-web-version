/**
 * ApiService - HTTP client with interceptors for all API communication
 */
import { store } from './Store.js';
import { toast } from './Toast.js';

class ApiService {
  constructor(baseURL = '') {
    this.baseURL = baseURL;
    this.requestInterceptors = [];
    this.responseInterceptors = [];
  }

  addRequestInterceptor(fn) {
    this.requestInterceptors.push(fn);
  }

  addResponseInterceptor(fn) {
    this.responseInterceptors.push(fn);
  }

  async request(method, path, data = null) {
    let config = { method, url: `${this.baseURL}${path}`, headers: {} };

    for (const fn of this.requestInterceptors) {
      config = await fn(config);
    }

    const token = store.getState('auth').token;
    if (token) config.headers['Authorization'] = `Bearer ${token}`;

    if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
      config.headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(config.url, {
        method: config.method,
        headers: config.headers,
        body: config.body
      });

      let result = {};
      const text = await response.text();
      try { result = JSON.parse(text); } catch { result = { data: text }; }

      for (const fn of this.responseInterceptors) {
        result = await fn(result, response);
      }

      if (!response.ok) {
        const err = new Error(result.error || result.message || 'Request failed');
        err.status = response.status;
        throw err;
      }
      return result;
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        toast.error('Yetkilendirme süresi doldu, lütfen tekrar giriş yapın.');
        store.logout();
        setTimeout(() => {
          window.location.hash = '#/login';
        }, 500);
      }
      throw error;
    }
  }

  get(path) { return this.request('GET', path); }
  post(path, data) { return this.request('POST', path, data); }
  put(path, data) { return this.request('PUT', path, data); }
  patch(path, data) { return this.request('PATCH', path, data); }
  delete(path) { return this.request('DELETE', path); }
}

const api = new ApiService('/api');

api.addRequestInterceptor((config) => {
  config.headers['X-Requested-With'] = 'XMLHttpRequest';
  return config;
});

window.api = api;
export { api };