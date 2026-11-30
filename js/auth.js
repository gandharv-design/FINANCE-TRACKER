/**
 * VAULT PRO - Client-Side Authentication & Session Controller
 * Charcoal, Silver & Violet Security Protocol
 */

const AUTH_STORAGE_KEY = 'VAULT_AUTH_SESSION_V1';
const DEFAULT_DEMO_CREDENTIALS = {
  email: 'personal@vault.finance',
  password: 'vault2026',
  name: 'Executive Vault Desk'
};

class AuthManager {
  constructor() {
    this.session = this.loadSession();
  }

  loadSession() {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.authenticated) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse auth session', e);
    }
    return null;
  }

  isAuthenticated() {
    return this.session !== null && this.session.authenticated === true;
  }

  getUser() {
    return this.session ? this.session.user : DEFAULT_DEMO_CREDENTIALS;
  }

  login(email, password, rememberMe = true) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    // Accept default master password 'vault2026' or 'admin123'
    if (cleanPass === DEFAULT_DEMO_CREDENTIALS.password || cleanPass === 'admin123') {
      const sessionData = {
        authenticated: true,
        loginTime: new Date().toISOString(),
        user: {
          email: cleanEmail || DEFAULT_DEMO_CREDENTIALS.email,
          name: DEFAULT_DEMO_CREDENTIALS.name
        }
      };

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
      this.session = sessionData;

      return { success: true, user: sessionData.user };
    }

    return {
      success: false,
      error: 'Invalid password. Try the demo password: vault2026'
    };
  }

  logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    this.session = null;
  }
}

export const authManager = new AuthManager();
export const DEMO_PASSWORD = DEFAULT_DEMO_CREDENTIALS.password;
export const DEMO_EMAIL = DEFAULT_DEMO_CREDENTIALS.email;
