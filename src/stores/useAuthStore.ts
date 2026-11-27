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
  birthdate: string | null;
  balighAge: number;
  isBirthdateModalOpen: boolean;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  authNoticeMessage: string | null;
  authToastMessage: string | null;
  error: string | null;

  // Actions
  checkSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  openLoginModal: (noticeMessage?: string | any) => void;
  openRegisterModal: () => void;
  closeAuthModal: () => void;
  openBirthdateModal: () => void;
  closeBirthdateModal: () => void;
  saveBirthdate: (birthdate: string, balighAge?: number) => Promise<boolean>;
  clearError: () => void;
  showAuthToast: (message: string) => void;
  clearAuthToast: () => void;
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
  birthdate: null,
  balighAge: 15,
  isBirthdateModalOpen: false,
  authModalOpen: false,
  authModalMode: 'login',
  authNoticeMessage: null,
  authToastMessage: null,
  error: null,

  checkSession: async () => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = await appwriteAccount.get();
      const isMaster = checkIsMaster(currentUser);
      const userBirthdate =
        (currentUser.prefs as any)?.birthdate ||
        (typeof localStorage !== 'undefined' ? localStorage.getItem('user_birthdate_' + currentUser.$id) : null);
      const userBalighAge = (currentUser.prefs as any)?.balighAge || 15;

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        birthdate: userBirthdate || null,
        balighAge: userBalighAge,
        isBirthdateModalOpen: !userBirthdate,
        isLoading: false,
      });
    } catch {
      // User is not logged in / no active session
      set({
        user: null,
        isAuthenticated: false,
        isMasterAdmin: false,
        birthdate: null,
        balighAge: 15,
        isBirthdateModalOpen: false,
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

      const userBirthdate =
        (currentUser.prefs as any)?.birthdate ||
        (typeof localStorage !== 'undefined' ? localStorage.getItem('user_birthdate_' + currentUser.$id) : null);
      const userBalighAge = (currentUser.prefs as any)?.balighAge || 15;

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        birthdate: userBirthdate || null,
        balighAge: userBalighAge,
        isBirthdateModalOpen: !userBirthdate,
        isLoading: false,
        authModalOpen: false,
        error: null,
      });

      // Ensure profile exists in user_profiles collection
      import('../services/appwriteSyncService')
        .then(({ saveUserProfileToAppwrite }) => {
          saveUserProfileToAppwrite(currentUser, { birthdate: userBirthdate || '' }).catch(() => {});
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
        birthdate: null,
        balighAge: 15,
        isBirthdateModalOpen: true, // First login mandatory modal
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
        birthdate: null,
        balighAge: 15,
        isBirthdateModalOpen: false,
        isLoading: false,
        authModalOpen: false,
      });
    }
  },

  openBirthdateModal: () => set({ isBirthdateModalOpen: true }),
  closeBirthdateModal: () => {
    // Only dismiss if birthdate is already present
    if (get().birthdate) {
      set({ isBirthdateModalOpen: false });
    }
  },

  saveBirthdate: async (birthdate: string, balighAge: number = 15) => {
    const { user } = get();
    if (typeof localStorage !== 'undefined' && user?.$id) {
      try {
        localStorage.setItem('user_birthdate_' + user.$id, birthdate);
        localStorage.setItem('user_baligh_age_' + user.$id, String(balighAge));
      } catch {}
    }
    set({ birthdate, balighAge, isBirthdateModalOpen: false });

    if (user) {
      import('../services/appwriteSyncService')
        .then(({ saveUserBirthdateToAppwrite }) => {
          saveUserBirthdateToAppwrite(user.$id, birthdate, balighAge).catch(() => {});
        })
        .catch(() => {});
    }

    // Auto-compute and initialize Qaza backlog
    import('../utils/qazaCalculator')
      .then(({ calculateQazaBacklogFromBirthdate }) => {
        const { summary } = calculateQazaBacklogFromBirthdate(birthdate, balighAge);
        import('../stores/useTrackerStore').then(({ useTrackerStore }) => {
          useTrackerStore.getState().setQazaCounts(summary);
        });
      })
      .catch(() => {});

    return true;
  },

  openLoginModal: (noticeMessage?: string | any) =>
    set({
      authModalOpen: true,
      authModalMode: 'login',
      authNoticeMessage: typeof noticeMessage === 'string' ? noticeMessage : null,
      error: null,
    }),
  openRegisterModal: () =>
    set({
      authModalOpen: true,
      authModalMode: 'register',
      authNoticeMessage: null,
      error: null,
    }),
  closeAuthModal: () => set({ authModalOpen: false, authNoticeMessage: null, error: null }),
  clearError: () => set({ error: null }),
  showAuthToast: (message: string) => {
    set({ authToastMessage: message });
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        if (get().authToastMessage === message) {
          set({ authToastMessage: null });
        }
      }, 3500);
    }
  },
  clearAuthToast: () => set({ authToastMessage: null }),
}));
