import { create } from 'zustand';
import { Models } from 'appwrite';
import { calculateQazaBacklogFromBirthdate } from '../utils/qazaCalculator';
import { normalizeGenderAndBalighAge } from '../utils/qazaProfile';
import { sanitizeAuthErrorMessage } from '../lib/authError';

export const MASTER_ADMIN_EMAIL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_MASTER_ADMIN_EMAIL) ||
  'admin@islamicprayer.app';

export interface RegisterProfileData {
  birthdate?: string;
  balighAge?: number;
  gender?: 'female' | 'male';
}

/** Resolve Bulugh age for the signed-in user, migrating legacy female age 9 to 8. */
const resolveUserBalighAge = (currentUser: any): number => {
  const { balighAge } = normalizeGenderAndBalighAge({
    gender: currentUser?.profile?.gender ?? currentUser?.prefs?.gender,
    balighAge:
      currentUser?.profile?.balighAge ??
      currentUser?.prefs?.balighAge ??
      (typeof localStorage !== 'undefined'
        ? localStorage.getItem('user_baligh_age_' + currentUser?.$id)
        : undefined),
    birthdate: currentUser?.profile?.birthdate ?? currentUser?.prefs?.birthdate,
    bulughDate: currentUser?.profile?.bulughDate,
  });
  return balighAge;
};

function persistLocalProfileCache(userId: string, birthdate: string | null, balighAge: number) {
  if (typeof localStorage === 'undefined' || !userId || !birthdate) return;
  try {
    localStorage.setItem('user_birthdate_' + userId, birthdate);
    localStorage.setItem('user_baligh_age_' + userId, String(balighAge));
  } catch {}
}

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
  pendingVerificationEmail: string | null;
  error: string | null;

  changePasswordModalOpen: boolean;
  changePasswordError: string | null;
  changePasswordSuccess: string | null;

  checkSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    name?: string,
    profileData?: RegisterProfileData
  ) => Promise<boolean>;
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
  resendVerification: (email: string, password: string) => Promise<boolean>;
  clearPendingVerification: () => void;
}

const checkIsMaster = (user: Models.User<Models.Preferences> | null): boolean => {
  if (!user || !user.email) return false;
  const userEmail = user.email.toLowerCase().trim();
  const masterEmail = MASTER_ADMIN_EMAIL.toLowerCase().trim();
  const hasAdminLabel = Array.isArray(user.labels) && user.labels.includes('admin');
  return userEmail === masterEmail || hasAdminLabel;
};

function pullPrefs() {
  import('../services/appwritePreferencesService')
    .then(({ pullPreferencesFromAppwrite }) => {
      pullPreferencesFromAppwrite().catch(() => {});
    })
    .catch(() => {});
}

async function hydrateAuthenticatedSession(
  currentUser: any,
  set: (partial: Partial<AuthState>) => void,
  options?: { ensureProfileDoc?: boolean }
) {
  const isMaster = checkIsMaster(currentUser);
  const serverProfile = currentUser?.profile as
    | { birthdate?: string; bulughDate?: string; gender?: string; balighAge?: number }
    | null
    | undefined;
  const serverQaza = currentUser?.qaza as Record<string, number> | null | undefined;

  const userBirthdate =
    serverProfile?.birthdate || (currentUser.prefs as any)?.birthdate || null;
  const userBalighAge = resolveUserBalighAge(currentUser);

  if (userBirthdate) {
    persistLocalProfileCache(currentUser.$id, userBirthdate, userBalighAge);
  }

  // Hydrate state first with isBirthdateModalOpen: false so existing DB users never see a flicker
  set({
    user: currentUser,
    isAuthenticated: true,
    isMasterAdmin: isMaster,
    birthdate: userBirthdate,
    balighAge: userBalighAge,
    isBirthdateModalOpen: false,
    isLoading: false,
    authModalOpen: false,
    error: null,
  });

  import('./useTrackerStore')
    .then(({ useTrackerStore }) => {
      if (serverQaza) {
        useTrackerStore.getState().hydrateQazaSummaryFromServer(serverQaza);
      } else {
        useTrackerStore.getState().hydrateQazaSummaryFromServer({
          fajr: 0,
          zuhr: 0,
          asr: 0,
          maghrib: 0,
          isha: 0,
          witr: 0,
          dailyTarget: 3,
          totalCompleted: 0,
        });
      }
    })
    .catch(() => {});

  pullPrefs();

  try {
    const {
      saveUserProfileToAppwrite,
      fetchUserProfileFromAppwrite,
      fetchUserTrackerFromAppwrite,
      fetchUserTasbeehFromAppwrite,
    } = await import('../services/appwriteSyncService');

    const cloudProfile = await fetchUserProfileFromAppwrite().catch(() => null);
    const resolvedBirthdate = cloudProfile?.birthdate || userBirthdate;
    const resolvedBalighAge = cloudProfile?.balighAge || userBalighAge;

    if (!resolvedBirthdate) {
      set({ isBirthdateModalOpen: true });
    }

    if (options?.ensureProfileDoc) {
      await saveUserProfileToAppwrite(
        currentUser,
        resolvedBirthdate
          ? {
              birthdate: resolvedBirthdate,
              bulughDate: cloudProfile?.bulughDate,
              gender: resolvedBalighAge === 8 ? 'female' : 'male',
            }
          : undefined,
      ).catch(() => {});
    }

    await fetchUserTrackerFromAppwrite().catch(() => {});
    const tasbeeh = await fetchUserTasbeehFromAppwrite().catch(() => null);
    const { useAzkarStore } = await import('./useAzkarStore');
    useAzkarStore.setState({
      digitalTasbeehCount: tasbeeh && typeof tasbeeh.count === 'number' ? tasbeeh.count : 0,
    });
  } catch {}
}

let activeSessionCheck: Promise<void> | null = null;

function hasSessionHintCookie(): boolean {
  if (typeof document === 'undefined') return true;
  return /(?:^|;\s*)islamic_prayer_has_session=1(?:;|$)/.test(document.cookie);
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
  pendingVerificationEmail: null,
  error: null,

  changePasswordModalOpen: false,
  changePasswordError: null,
  changePasswordSuccess: null,

  checkSession: async () => {
    if (activeSessionCheck) {
      return activeSessionCheck;
    }

    // Avoid firing an expected 401 /api/auth/me request for unauthenticated guests.
    if (!hasSessionHintCookie()) {
      set({
        user: null,
        isAuthenticated: false,
        isMasterAdmin: false,
        birthdate: null,
        balighAge: 15,
        isBirthdateModalOpen: false,
        isLoading: false,
      });
      import('./useTrackerStore')
        .then(({ resetTrackerState }) => resetTrackerState())
        .catch(() => {});
      import('./useAzkarStore')
        .then(({ useAzkarStore }) => useAzkarStore.setState({ digitalTasbeehCount: 0 }))
        .catch(() => {});
      return;
    }

    const run = async () => {
      set({ isLoading: true, error: null });
      try {
        const res = await fetch('/api/auth/me', { method: 'GET', credentials: 'include' });
        if (!res.ok) {
          const isServerError = res.status >= 500;
          set({
            user: null,
            isAuthenticated: false,
            isMasterAdmin: false,
            birthdate: null,
            balighAge: 15,
            isBirthdateModalOpen: false,
            isLoading: false,
            error: isServerError ? 'Unable to verify your session right now.' : null,
          });
          if (!isServerError) {
            import('./useTrackerStore')
              .then(({ resetTrackerState }) => resetTrackerState())
              .catch(() => {});
            import('./useAzkarStore')
              .then(({ useAzkarStore }) => useAzkarStore.setState({ digitalTasbeehCount: 0 }))
              .catch(() => {});
          }
          return;
        }
        const currentUser = await res.json();
        await hydrateAuthenticatedSession(currentUser, set);
      } catch {
        set({
          user: null,
          isAuthenticated: false,
          isMasterAdmin: false,
          birthdate: null,
          balighAge: 15,
          isBirthdateModalOpen: false,
          isLoading: false,
        });

        // User logged out -> reset tracker to empty
        import('./useTrackerStore')
          .then(({ resetTrackerState }) => {
            resetTrackerState();
          })
          .catch(() => {});
      }
    };

    activeSessionCheck = run().finally(() => {
      activeSessionCheck = null;
    });
    return activeSessionCheck;
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = sanitizeAuthErrorMessage(
          { type: body?.type, message: body?.error },
          'Login failed.'
        );
        const isUnverified =
          body?.type === 'email_not_verified' ||
          body?.type === 'user_email_not_verified' ||
          body?.requiresVerification === true;
        set({
          error: msg,
          isLoading: false,
          ...(isUnverified
            ? { pendingVerificationEmail: (body?.email || email).trim().toLowerCase() }
            : {}),
        });
        return false;
      }

      set({ pendingVerificationEmail: null });

      const meRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!meRes.ok) {
        set({ error: 'Session created but user could not be loaded.', isLoading: false });
        return false;
      }

      const currentUser = await meRes.json();
      await hydrateAuthenticatedSession(currentUser, set, { ensureProfileDoc: true });

      if (!get().isBirthdateModalOpen) {
        import('./useLocationStore')
          .then(({ useLocationStore }) => {
            const loc = useLocationStore.getState();
            if (!loc.hasSavedLocation && !loc.isLocationPromptDismissed) {
              loc.openLocationPrompt();
            }
          })
          .catch(() => {});
      }

      return true;
    } catch (err: any) {
      set({ error: err?.message || 'Login failed.', isLoading: false });
      return false;
    }
  },

  register: async (
    email: string,
    password: string,
    name?: string,
    profileData?: RegisterProfileData
  ) => {
    set({ isLoading: true, error: null });
    try {
      const { gender, balighAge } = normalizeGenderAndBalighAge({
        gender: profileData?.gender,
        balighAge: profileData?.balighAge,
      });
      const dob = profileData?.birthdate?.trim() || '';
      const calc = dob ? calculateQazaBacklogFromBirthdate(dob, balighAge) : null;
      const initialQazaSummary = calc
        ? { ...calc.summary, dailyTarget: 3, totalCompleted: 0 }
        : undefined;

      let settingsPayload: Record<string, string> = {};
      try {
        const [{ useSettingsStore }, { useLocationStore }] = await Promise.all([
          import('./useSettingsStore'),
          import('./useLocationStore'),
        ]);
        const s = useSettingsStore.getState();
        const l = useLocationStore.getState();
        settingsPayload = {
          madhhab: s.madhhab || 'hanafi',
          calculationMethod: s.calculationMethod || 'Karachi',
          country: l.country || '',
          city: l.city || '',
        };
      } catch {}

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name,
          ...(dob
            ? {
                birthdate: dob,
                balighAge,
                gender,
                bulughDate: calc?.bulughDate,
                qazaSummary: initialQazaSummary,
              }
            : {}),
          ...settingsPayload,
        }),
      });

      const regBody = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = sanitizeAuthErrorMessage(
          { type: regBody?.type, message: regBody?.error },
          'Registration failed.'
        );
        set({ error: msg, isLoading: false });
        return false;
      }

      if (regBody?.requiresVerification) {
        set({
          isAuthenticated: false,
          isLoading: false,
          pendingVerificationEmail: (regBody?.email || email).trim().toLowerCase(),
          authModalMode: 'login',
          error: null,
        });
        return true;
      }

      const meRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!meRes.ok) {
        set({ error: 'Account created but session could not load.', isLoading: false });
        return false;
      }

      const currentUser = await meRes.json();
      const isMaster = checkIsMaster(currentUser);
      const resolvedDob =
        currentUser?.profile?.birthdate || regBody?.profile?.birthdate || (dob || null);
      const resolvedAge = currentUser?.profile?.balighAge || regBody?.profile?.balighAge || balighAge;
      const resolvedGender = resolvedAge === 8 ? 'female' : 'male';
      const resolvedQaza = currentUser?.qaza || regBody?.qaza || initialQazaSummary;

      if (resolvedDob) {
        persistLocalProfileCache(currentUser.$id, resolvedDob, resolvedAge);
      }

      set({
        user: currentUser,
        isAuthenticated: true,
        isMasterAdmin: isMaster,
        birthdate: resolvedDob,
        balighAge: resolvedAge,
        isBirthdateModalOpen: !resolvedDob,
        isLoading: false,
        authModalOpen: false,
        error: null,
      });

      if (resolvedQaza) {
        try {
          const { useTrackerStore } = await import('./useTrackerStore');
          useTrackerStore.getState().hydrateQazaSummaryFromServer(resolvedQaza);
        } catch {}
      }

      try {
        const { saveUserProfileToAppwrite, saveQazaSummaryToAppwrite } = await import(
          '../services/appwriteSyncService'
        );
        await saveUserProfileToAppwrite(
          currentUser,
          resolvedDob
            ? {
                birthdate: resolvedDob,
                bulughDate: calc?.bulughDate || currentUser?.profile?.bulughDate,
                gender: resolvedGender,
              }
            : undefined,
        ).catch(() => {});
        if (resolvedQaza) {
          const { useTrackerStore } = await import('./useTrackerStore');
          await saveQazaSummaryToAppwrite(useTrackerStore.getState().qazaSummary).catch(() => {});
        }
      } catch {}

      return true;
    } catch (err: any) {
      set({ error: err?.message || 'Registration failed.', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}

    // Reset Tracker Store to 0 / empty state
    try {
      const { resetTrackerState } = await import('./useTrackerStore');
      resetTrackerState();
    } catch {}

    // Reset Azkar / Tasbeeh to 0
    try {
      const { useAzkarStore } = await import('./useAzkarStore');
      useAzkarStore.setState({ digitalTasbeehCount: 0, counters: {} });
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('islamic_prayer_tasbeeh_count');
        localStorage.removeItem('islamic_prayer_azkar_counters');
      }
    } catch {}

    // Reset cloud-posted Library books on logout
    try {
      const { useLibraryStore } = await import('./useLibraryStore');
      useLibraryStore.getState().resetLibrarySession();
    } catch {}

    // Clear local storage keys
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem('islamic_prayer_tracker_v1');
        localStorage.removeItem('islamic_prayer_tracker_migrations_v1');
        localStorage.removeItem('islamic_prayer_tracker_tombstones_v1');
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('user_birthdate_') || key.startsWith('user_baligh_age_') || key.startsWith('qaza_'))) {
            localStorage.removeItem(key);
          }
        }
      } catch {}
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

  openBirthdateModal: () => {
    const { isAuthenticated, user, openLoginModal, showAuthToast } = get();
    if (!isAuthenticated || !user) {
      showAuthToast('Please login or register to calculate Qaza from your Date of Birth.');
      openLoginModal('Please login or register to calculate Qaza from your Date of Birth.');
      return;
    }
    set({ isBirthdateModalOpen: true });
  },
  closeBirthdateModal: () => {
    if (get().birthdate) {
      set({ isBirthdateModalOpen: false });
    }
  },

  saveBirthdate: async (birthdate: string, balighAge: number = 15) => {
    const { user, isAuthenticated, openLoginModal } = get();
    if (!isAuthenticated || !user) {
      openLoginModal('Please login or register to calculate and save your Date of Birth.');
      return false;
    }

    const resolvedBalighAge = balighAge === 8 || balighAge === 9 ? 8 : 15;
    persistLocalProfileCache(user.$id, birthdate, resolvedBalighAge);
    set({ birthdate, balighAge: resolvedBalighAge, isBirthdateModalOpen: false });

    import('./useLocationStore')
      .then(({ useLocationStore }) => {
        const loc = useLocationStore.getState();
        if (!loc.hasSavedLocation && !loc.isLocationPromptDismissed) {
          loc.openLocationPrompt();
        }
      })
      .catch(() => {});

    const { summary } = calculateQazaBacklogFromBirthdate(birthdate, resolvedBalighAge);
    try {
      const { useTrackerStore } = await import('../stores/useTrackerStore');
      useTrackerStore.getState().setQazaCounts(summary);
      const { saveUserBirthdateToAppwrite, saveQazaSummaryToAppwrite } = await import(
        '../services/appwriteSyncService'
      );
      await Promise.allSettled([
        saveUserBirthdateToAppwrite(user.$id, birthdate, resolvedBalighAge),
        saveQazaSummaryToAppwrite(useTrackerStore.getState().qazaSummary),
      ]);
    } catch {}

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
  closeAuthModal: () =>
    set({ authModalOpen: false, authNoticeMessage: null, error: null, pendingVerificationEmail: null }),
  clearPendingVerification: () => set({ pendingVerificationEmail: null }),
  resendVerification: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = sanitizeAuthErrorMessage(
          { type: body?.type, message: body?.error },
          'Unable to send verification email right now. Please try again shortly.'
        );
        set({ error: msg, isLoading: false });
        return false;
      }
      if (body?.alreadyVerified) {
        set({ isLoading: false, pendingVerificationEmail: null });
        get().showAuthToast('Your email is already verified. You can sign in now.');
        return true;
      }
      set({
        isLoading: false,
        pendingVerificationEmail: email.trim().toLowerCase(),
      });
      get().showAuthToast('Verification email sent! Please check your inbox and spam folder.');
      return true;
    } catch (err: any) {
      set({
        error: err?.message || 'Unable to send verification email right now.',
        isLoading: false,
      });
      return false;
    }
  },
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
      const res = await fetch('/api/auth/change-password', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
          res.status === 401
            ? 'Current password is incorrect.'
            : sanitizeAuthErrorMessage({ type: body?.type, message: body?.error }, 'Failed to change password.');
        set({ changePasswordError: msg });
        return false;
      }
      set({ changePasswordSuccess: 'Password updated successfully.' });
      return true;
    } catch (err: any) {
      set({ changePasswordError: err?.message || 'Failed to change password.' });
      return false;
    }
  },

  sendPasswordRecovery: async (email, redirectUrl?) => {
    set({ isLoading: true, error: null });
    try {
      const url = redirectUrl || `${window.location.origin}/reset-password`;
      const res = await fetch('/api/auth/recovery', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, url }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        set({
          error: sanitizeAuthErrorMessage({ type: body?.type, message: body?.error }, 'Recovery email failed.'),
          isLoading: false,
        });
        return false;
      }
      set({ isLoading: false, authToastMessage: 'Recovery email sent. Check your inbox.' });
      return true;
    } catch (err: any) {
      set({ error: err?.message || 'Recovery email failed.', isLoading: false });
      return false;
    }
  },

  resetPassword: async (userId, secret, newPassword) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/auth/recovery', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, secret, password: newPassword }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        set({
          error: sanitizeAuthErrorMessage({ type: body?.type, message: body?.error }, 'Password reset failed.'),
          isLoading: false,
        });
        return false;
      }
      set({ isLoading: false, authToastMessage: 'Password reset. You can now sign in.' });
      return true;
    } catch (err: any) {
      set({ error: err?.message || 'Password reset failed.', isLoading: false });
      return false;
    }
  },
}));