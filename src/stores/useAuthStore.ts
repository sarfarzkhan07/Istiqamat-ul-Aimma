import { create } from 'zustand';
import { appwriteAccount, appwriteClient } from '../lib/appwrite';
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

  changePasswordModalOpen: boolean;
  changePasswordError: string | null;
  changePasswordSuccess: string | null;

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

  openChangePasswordModal: () => void;
  closeChangePasswordModal: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;

  sendPasswordRecovery: (email: string, redirectUrl?: string) => Promise<boolean>;
  resetPassword: (userId: string, secret: string, newPassword: string) => Promise<boolean>;
}

const checkIsMaster = (user: Models.User<Models.Preferences> | null): boolean => {
  if (!user || !user.email) return false;
  const userEmail = user.email.toLowerCase().trim();
  const masterEmail = MASTER_ADMIN_EMAIL.toLowerCase().trim();
  const hasAdminLabel = Array.isArray(user.labels) && user.labels.includes('admin');
  return userEmail === masterEmail || hasAdminLabel;
};

function logAppwriteError(label: string, err: any) {
  console.error(`[Appwrite DEBUG] ${label}`, {
    type: err?.type,
    code: err?.code,
    message: err?.message,
    response: err?.response,
    stack: err?.stack?.split?.('\n')?.slice?.(0, 3),
  });
}

async function getProxiedAccount(): Promise<Models.User<Models.Preferences>> {
  const res = await fetch('/api/appwrite-proxy/account', { method: 'GET' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const e: any = new Error(err?.message || 'Not authenticated');
    e.type = err?.type;
    e.code = res.status;
    throw e;
  }
  return res.json();
}

/** Wait for SDK + cookie to settle after setSession, then fetch the user with retries. */
async function fetchCurrentUserWithRetry(): Promise<Models.User<Models.Preferences>> {
  // Let the SDK and browser settle the session state
  await new Promise((resolve) => setTimeout(resolve, 250));

  let lastErr: any = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await appwriteAccount.get();
    } catch (e: any) {
      lastErr = e;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
  throw lastErr || new Error('Failed to load session');
}

function pullPrefs() {
  import('../services/appwritePreferencesService')
    .then(({ pullPreferencesFromAppwrite }) => {
      pullPreferencesFromAppwrite().catch((e) => logAppwriteError('pullPrefs', e));
    })
    .catch((e) => logAppwriteError('pullPrefs-import', e));
}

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

  changePasswordModalOpen: false,
  changePasswordError: null,
  changePasswordSuccess: null,

  checkSession: async () => {
    set({ isLoading: true, error: null });
    try {
      if (typeof sessionStorage !== 'undefined') {
        const savedSecret = sessionStorage.getItem('aw_session_secret');
        if (savedSecret) {
          appwriteClient.setSession(savedSecret);
        }
      }
      const currentUser = await getProxiedAccount();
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

      pullPrefs();
    } catch (err: any) {
      logAppwriteError('checkSession (expected if guest)', err);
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
      const res = await fetch('/api/appwrite-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
          body?.error?.type === 'user_invalid_credentials'
            ? 'Invalid email or password.'
            : body?.error?.message || 'Login failed.';
        set({ error: msg, isLoading: false });
        return false;
      }

      const body = await res.json();
      if (body.secret) {
        appwriteClient.setSession(body.secret);
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('aw_session_secret', body.secret);
        }
      }

      const currentUser = await fetchCurrentUserWithRetry();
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

      pullPrefs();

      import('../services/appwriteSyncService')
        .then(({ saveUserProfileToAppwrite }) => {
          saveUserProfileToAppwrite(currentUser, { birthdate: userBirthdate || '' }).catch((e) =>
            logAppwriteError('saveUserProfileToAppwrite (login)', e)
          );
        })
        .catch((e) => logAppwriteError('saveUserProfileToAppwrite-import', e));

      return true;
    } catch (err: any) {
      logAppwriteError('login', err);
      set({
        error:
          err?.type === 'general_unauthorized_scope'
            ? 'Login succeeded but session could not be loaded. Please refresh.'
            : err?.message || 'Login failed.',
        isLoading: false,
      });
      return false;
    }
  },

  register: async (email: string, password: string, name?: string) => {
    set({ isLoading: true, error: null });
    try {
      const createRes = await fetch('/api/appwrite-proxy/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: ID.unique(),
          email,
          password,
          name: name || email.split('@')[0],
        }),
      });

      if (!createRes.ok) {
        const body = await createRes.json().catch(() => ({}));
        if (body?.type === 'user_password_pwned') {
          set({ error: 'This password has appeared in a data breach. Please choose a different one.', isLoading: false });
          return false;
        }
        set({ error: body?.message || 'Registration failed.', isLoading: false });
        return false;
      }

      const loginRes = await fetch('/api/appwrite-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!loginRes.ok) {
        const body = await loginRes.json().catch(() => ({}));
        set({ error: body?.error?.message || 'Auto-login after register failed.', isLoading: false });
        return false;
      }

      const loginBody = await loginRes.json();
      if (loginBody.secret) {
        appwriteClient.setSession(loginBody.secret);
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('aw_session_secret', loginBody.secret);
        }
      }

      const currentUser = await fetchCurrentUserWithRetry();
      const isMaster = checkIsMaster(currentUser);

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        birthdate: null,
        balighAge: 15,
        isBirthdateModalOpen: true,
        isLoading: false,
        authModalOpen: false,
        error: null,
      });

      import('../services/appwriteSyncService')
        .then(({ saveUserProfileToAppwrite }) => {
          saveUserProfileToAppwrite(currentUser).catch((e) =>
            logAppwriteError('saveUserProfileToAppwrite (register)', e)
          );
        })
        .catch((e) => logAppwriteError('saveUserProfileToAppwrite-import', e));

      return true;
    } catch (err: any) {
      logAppwriteError('register', err);
      set({ error: err?.message || 'Registration failed.', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await fetch('/api/appwrite-proxy/account/sessions/current', { method: 'DELETE' });
    } catch (e) {
      logAppwriteError('logout proxy', e);
    }
    try {
      appwriteClient.setSession('');
    } catch {}
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('aw_session_secret');
    }
    set({
      user: null,
      isAuthenticated: false,
      isMasterAdmin: false,
      birthdate: null,
      balighAge: 15,
      isBirthdateModalOpen: false,
      isLoading: false,
      authModalOpen: false,
      changePasswordModalOpen: false,
    });
  },

  openBirthdateModal: () => set({ isBirthdateModalOpen: true }),
  closeBirthdateModal: () => {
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
          saveUserBirthdateToAppwrite(user.$id, birthdate, balighAge).catch((e) =>
            logAppwriteError('saveUserBirthdateToAppwrite', e)
          );
        })
        .catch((e) => logAppwriteError('saveUserBirthdateToAppwrite-import', e));
    }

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

  openChangePasswordModal: () =>
    set({ changePasswordModalOpen: true, changePasswordError: null, changePasswordSuccess: null }),
  closeChangePasswordModal: () =>
    set({ changePasswordModalOpen: false, changePasswordError: null, changePasswordSuccess: null }),

  changePassword: async (currentPassword, newPassword) => {
    set({ changePasswordError: null, changePasswordSuccess: null });
    try {
      const res = await fetch('/api/appwrite-proxy/account/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword, oldPassword: currentPassword }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (body?.type === 'user_password_pwned') {
          set({ changePasswordError: 'This password has appeared in a data breach. Please choose a different one.' });
          return false;
        }
        if (body?.type === 'user_invalid_credentials' || res.status === 401) {
          set({ changePasswordError: 'Current password is incorrect.' });
          return false;
        }
        set({ changePasswordError: body?.message || 'Failed to change password.' });
        return false;
      }
      set({ changePasswordSuccess: 'Password updated successfully.' });
      return true;
    } catch (err: any) {
      logAppwriteError('changePassword', err);
      set({ changePasswordError: err?.message || 'Failed to change password.' });
      return false;
    }
  },

  sendPasswordRecovery: async (email, redirectUrl?) => {
    set({ isLoading: true, error: null });
    try {
      const url = redirectUrl || `${window.location.origin}/reset-password`;
      const res = await fetch('/api/appwrite-proxy/account/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, url }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        set({ error: body?.message || 'Recovery email failed.', isLoading: false });
        return false;
      }
      set({ isLoading: false, authToastMessage: 'Recovery email sent. Check your inbox.' });
      return true;
    } catch (err: any) {
      logAppwriteError('sendPasswordRecovery', err);
      set({ error: err?.message || 'Recovery email failed.', isLoading: false });
      return false;
    }
  },

  resetPassword: async (userId, secret, newPassword) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/appwrite-proxy/account/recovery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, secret, password: newPassword }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (body?.type === 'user_password_pwned') {
          set({ error: 'This password has appeared in a data breach. Please choose a different one.', isLoading: false });
          return false;
        }
        set({ error: body?.message || 'Password reset failed.', isLoading: false });
        return false;
      }
      set({ isLoading: false, authToastMessage: 'Password reset. You can now sign in.' });
      return true;
    } catch (err: any) {
      logAppwriteError('resetPassword', err);
      set({ error: err?.message || 'Password reset failed.', isLoading: false });
      return false;
    }
  },
}));