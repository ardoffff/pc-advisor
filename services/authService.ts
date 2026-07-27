
import { User } from '../types';

const AUTH_KEY = 'pca_user_session';
const ANONYMOUS_KEY = 'pca_anon_id';

export const authService = {
  getAnonymousId: (): string => {
    let id = localStorage.getItem(ANONYMOUS_KEY);
    if (!id) {
      id = 'anon_' + crypto.randomUUID();
      localStorage.setItem(ANONYMOUS_KEY, id);
    }
    return id;
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(AUTH_KEY);
    return session ? JSON.parse(session) : null;
  },

  loginWithEmail: async (email: string): Promise<User> => {
    // Simulate API call for magic link
    await new Promise(resolve => setTimeout(resolve, 800));
    const user: User = {
      id: crypto.randomUUID(),
      email,
      name: email.split('@')[0],
      provider: 'email',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  loginWithGoogle: async (): Promise<User> => {
    // Simulate OAuth popup
    await new Promise(resolve => setTimeout(resolve, 1000));
    const user: User = {
      id: crypto.randomUUID(),
      email: 'demo.user@gmail.com',
      name: 'Demo User',
      provider: 'google',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
    // Removed window.location.reload() to avoid 404s in sandbox environments
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(AUTH_KEY);
  }
};
