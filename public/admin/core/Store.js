// core/Store.js - Reactive state management
export class Store {
  constructor() {
    this.subscribers = new Map();
    this.state = {
      auth: {
        token: localStorage.getItem('authToken'),
        user: JSON.parse(localStorage.getItem('user') || 'null'),
        isAuthenticated: !!localStorage.getItem('authToken'),
      },
      ui: {
        sidebarOpen: true,
        currentView: 'dashboard',
        notifications: [],
      },
      data: {
        rooms: [],
        users: [],
        reservations: [],
        faults: [],
        services: [],
      },
    };
  }

  subscribe(namespace, callback) {
    if (!this.subscribers.has(namespace)) {
      this.subscribers.set(namespace, []);
    }
    this.subscribers.get(namespace).push(callback);
    return () => {
      const callbacks = this.subscribers.get(namespace);
      const index = callbacks.indexOf(callback);
      if (index > -1) callbacks.splice(index, 1);
    };
  }

  notify(namespace, newValue) {
    if (this.subscribers.has(namespace)) {
      this.subscribers.get(namespace).forEach((callback) => callback(newValue));
    }
  }

  setState(namespace, newState) {
    const parts = namespace.split('.');
    if (parts.length === 1) {
      this.state[parts[0]] = { ...this.state[parts[0]], ...newState };
      this.notify(namespace, this.state[parts[0]]);
    } else if (parts.length === 2) {
      this.state[parts[0]][parts[1]] = {
        ...this.state[parts[0]][parts[1]],
        ...newState,
      };
      this.notify(namespace, this.state[parts[0]][parts[1]]);
    }
  }

  getState(namespace) {
    const parts = namespace.split('.');
    if (parts.length === 1) return this.state[parts[0]];
    if (parts.length === 2) return this.state[parts[0]][parts[1]];
    return this.state;
  }

  setAuth(token, user) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.setState('auth', { token, user, isAuthenticated: true });
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    this.setState('auth', { token: null, user: null, isAuthenticated: false });
  }
}

export const store = new Store();
