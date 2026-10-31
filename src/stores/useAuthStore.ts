import { create } from 'zustand';
import { appwriteAccount } from '../lib/appwrite';
import { ID, Models } from 'appwrite';

export const MASTER_ADMIN_EMAIL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_MASTER_ADMIN_EMAIL) ||
  'admin@islamicprayer.app';

export interface AuthState {
  user: Models.User<Models.Preferences> | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isMasterAdmin: boolean;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  error: string | null;

  // Actions
  checkSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  openLoginModal: () => void;
  openRegisterModal: () => void;
  closeAuthModal: () => void;
  clearError: () => void;
}

const checkIsMaster = (user: Models.User<Models.Preferences> | null): boolean => {
  if (!user || !user.email) return false;
  const userEmail = user.email.toLowerCase().trim();
  const masterEmail = MASTER_ADMIN_EMAIL.toLowerCase().trim();
  const hasAdminLabel = Array.isArray(user.labels) && user.labels.includes('admin');
  return userEmail === masterEmail || hasAdminLabel;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isMasterAdmin: false,
  authModalOpen: false,
  authModalMode: 'login',
  error: null,

  checkSession: async () => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = await appwriteAccount.get();
      const isMaster = checkIsMaster(currentUser);
      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        isLoading: false,
      });
    } catch {
      // User is not logged in / no active session
      set({
        user: null,
        isAuthenticated: false,
        isMasterAdmin: false,
        isLoading: false,
      });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      // Appwrite v28 createEmailPasswordSession
      await (appwriteAccount as any).createEmailPasswordSession(email, password);
      const currentUser = await appwriteAccount.get();
      const isMaster = checkIsMaster(currentUser);

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        isLoading: false,
        authModalOpen: false,
        error: null,
      });

      // Ensure profile exists in user_profiles collection
      import('../services/appwriteSyncService')
        .then(({ saveUserProfileToAppwrite }) => {
          saveUserProfileToAppwrite(currentUser).catch(() => {});
        })
        .catch(() => {});

      return true;
    } catch (err: any) {
      const msg = err?.message || 'Login failed. Please check your email and password.';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  register: async (email: string, password: string, name?: string) => {
    set({ isLoading: true, error: null });
    try {
      await appwriteAccount.create(ID.unique(), email, password, name || email.split('@')[0]);
      // Auto-login after registration
      await (appwriteAccount as any).createEmailPasswordSession(email, password);
      const currentUser = await appwriteAccount.get();
      const isMaster = checkIsMaster(currentUser);

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        isLoading: false,
        authModalOpen: false,
        error: null,
      });

      // Save user profile document to user_profiles table in Appwrite Database
      import('../services/appwriteSyncService')
        .then(({ saveUserProfileToAppwrite }) => {
          saveUserProfileToAppwrite(currentUser).catch(() => {});
        })
        .catch(() => {});

      return true;
    } catch (err: any) {
      const msg = err?.message || 'Registration failed. Please check your details and try again.';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await appwriteAccount.deleteSession('current');
    } catch {
      // Ignore if session was already expired
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isMasterAdmin: false,
        isLoading: false,
        authModalOpen: false,
      });
    }
  },

  openLoginModal: () => set({ authModalOpen: true, authModalMode: 'login', error: null }),
  openRegisterModal: () => set({ authModalOpen: true, authModalMode: 'register', error: null }),
  closeAuthModal: () => set({ authModalOpen: false, error: null }),
  clearError: () => set({ error: null }),
}));
