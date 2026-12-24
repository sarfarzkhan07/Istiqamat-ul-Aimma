import { create } from 'zustand';
import {
  requestCurrentAutoLocation,
  checkGeolocationPermission,
  calculateDistanceKm,
  CentralLocationData,
} from '../utils/geolocation.js';
import { formatLocationDisplayName } from '../utils/reverseGeocoding.js';
import { getSystemTimezone } from '../utils/timezone.js';

export interface LocationStoreState {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  city: string;
  locality?: string;
  district?: string;
  state?: string;
  country: string;
  displayName: string;
  timezone: string;
  timestamp: number;
  hasSavedLocation: boolean;
  isAutoDetected: boolean;
  isLowAccuracy: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unsupported';
  status: 'idle' | 'detecting' | 'ready' | 'error';
  errorMessage: string | null;
  isPermissionBannerDismissed: boolean;
  isLocationPromptOpen: boolean;
  isLocationPromptDismissed: boolean;

  detectLocation: (options?: { force?: boolean; silent?: boolean }) => Promise<boolean>;
  silentRefreshIfGranted: () => Promise<boolean>;
  refreshLocation: () => Promise<boolean>;
  setManualLocation: (loc: Partial<CentralLocationData>) => void;
  checkPermissionStatus: () => Promise<void>;
  dismissPermissionBanner: () => void;
  openLocationPrompt: () => void;
  closeLocationPrompt: (options?: { persistDismiss?: boolean }) => void;
}

const STORAGE_KEY = 'islamic_prayer_central_location_v1';
const PROMPT_DISMISSED_KEY = 'islamic_prayer_location_prompt_dismissed_v1';
const MEANINGFUL_CHANGE_KM = 1;

const DEFAULT_INITIAL_LOCATION: CentralLocationData = {
  city: 'Delhi',
  country: 'India',
  state: 'Delhi',
  displayName: 'Delhi, India',
  latitude: 28.6139,
  longitude: 77.209,
  accuracy: null,
  timezone: 'Asia/Kolkata',
  timestamp: 0,
  isAutoDetected: false,
  isLowAccuracy: false,
};

let activeDetectPromise: Promise<boolean> | null = null;

function isValidSavedLocation(data: Partial<CentralLocationData>): boolean {
  return (
    typeof data.latitude === 'number' &&
    Number.isFinite(data.latitude) &&
    typeof data.longitude === 'number' &&
    Number.isFinite(data.longitude) &&
    typeof data.city === 'string' &&
    data.city.trim().length > 0
  );
}

function loadStoredLocation(): Partial<CentralLocationData> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    }
  } catch {}
  return {};
}

function loadPromptDismissed(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(PROMPT_DISMISSED_KEY) === '1';
  } catch {}
  return false;
}

function persistPromptDismissed(dismissed: boolean) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (dismissed) {
      localStorage.setItem(PROMPT_DISMISSED_KEY, '1');
    } else {
      localStorage.removeItem(PROMPT_DISMISSED_KEY);
    }
  } catch {}
}

function saveStoredLocation(data: CentralLocationData) {
  try {
    if (typeof localStorage === 'undefined') return;
    // Store only the latest current location snapshot (no location history).
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

function hasMeaningfulLocationChange(
  current: Pick<LocationStoreState, 'latitude' | 'longitude' | 'city' | 'country' | 'hasSavedLocation'>,
  next: CentralLocationData
): boolean {
  if (!current.hasSavedLocation) return true;
  if (
    next.city.trim().toLowerCase() !== current.city.trim().toLowerCase() ||
    next.country.trim().toLowerCase() !== current.country.trim().toLowerCase()
  ) {
    return true;
  }
  return (
    calculateDistanceKm(current.latitude, current.longitude, next.latitude, next.longitude) >=
    MEANINGFUL_CHANGE_KM
  );
}

function syncToCloud() {
  import('../services/appwritePreferencesService')
    .then(({ pushPreferencesToAppwrite }) => {
      pushPreferencesToAppwrite().catch(() => {});
    })
    .catch(() => {});
}

const initialSaved = loadStoredLocation();
const initialHasSaved = isValidSavedLocation(initialSaved);
const initialPromptDismissed = loadPromptDismissed();

export const useLocationStore = create<LocationStoreState>((set, get) => {
  const initialLat = initialHasSaved
    ? (initialSaved.latitude as number)
    : DEFAULT_INITIAL_LOCATION.latitude;
  const initialLng = initialHasSaved
    ? (initialSaved.longitude as number)
    : DEFAULT_INITIAL_LOCATION.longitude;
  const initialCity = initialHasSaved
    ? (initialSaved.city as string)
    : DEFAULT_INITIAL_LOCATION.city;
  const initialCountry = initialSaved.country ?? DEFAULT_INITIAL_LOCATION.country;
  const initialDisplay =
    initialSaved.displayName ||
    formatLocationDisplayName({
      locality: initialSaved.locality,
      city: initialCity,
      district: initialSaved.district,
      state: initialSaved.state,
      country: initialCountry,
    });
  const initialTz = initialSaved.timezone || getSystemTimezone() || 'Asia/Kolkata';

  return {
    latitude: initialLat,
    longitude: initialLng,
    accuracy: initialSaved.accuracy ?? null,
    city: initialCity,
    locality: initialSaved.locality,
    district: initialSaved.district,
    state: initialSaved.state,
    country: initialCountry,
    displayName: initialDisplay,
    timezone: initialTz,
    timestamp: initialSaved.timestamp ?? 0,
    hasSavedLocation: initialHasSaved,
    isAutoDetected: initialSaved.isAutoDetected ?? false,
    isLowAccuracy: initialSaved.isLowAccuracy ?? false,
    permissionStatus: 'prompt',
    status: initialHasSaved ? 'ready' : 'idle',
    errorMessage: null,
    isPermissionBannerDismissed: initialHasSaved || initialPromptDismissed,
    isLocationPromptOpen: false,
    isLocationPromptDismissed: initialHasSaved || initialPromptDismissed,

    checkPermissionStatus: async () => {
      const perm = await checkGeolocationPermission();
      set({ permissionStatus: perm });
    },

    detectLocation: async (options?: { force?: boolean; silent?: boolean }) => {
      const silent = Boolean(options?.silent);

      if (activeDetectPromise) {
        return activeDetectPromise;
      }

      const run = async (): Promise<boolean> => {
        if (silent) {
          const perm = await checkGeolocationPermission();
          set({ permissionStatus: perm });
          if (perm !== 'granted') {
            return false;
          }
        } else {
          set({ status: 'detecting', errorMessage: null });
        }

        const result = await requestCurrentAutoLocation({
          enableHighAccuracy: !silent,
          timeout: silent ? 12000 : 15000,
          maximumAge: options?.force ? 0 : 60000,
          silent,
        });

        if (result.success && result.data) {
          const data = result.data;
          const current = get();

          if (silent && !hasMeaningfulLocationChange(current, data)) {
            set({
              permissionStatus: 'granted',
              status: 'ready',
              errorMessage: null,
            });
            return true;
          }

          set({
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy: data.accuracy,
            city: data.city,
            locality: data.locality,
            district: data.district,
            state: data.state,
            country: data.country,
            displayName: data.displayName,
            timezone: data.timezone,
            timestamp: data.timestamp,
            hasSavedLocation: true,
            isAutoDetected: true,
            isLowAccuracy: data.isLowAccuracy,
            permissionStatus: 'granted',
            status: 'ready',
            errorMessage: null,
            isPermissionBannerDismissed: true,
            isLocationPromptOpen: false,
            isLocationPromptDismissed: true,
          });

          saveStoredLocation(data);
          persistPromptDismissed(true);
          syncToCloud();
          return true;
        }

        const perm = await checkGeolocationPermission();
        if (silent) {
          set({
            permissionStatus: perm,
            status: get().hasSavedLocation ? 'ready' : 'idle',
          });
        } else {
          set({
            status: 'error',
            permissionStatus: perm,
            errorMessage: result.errorMessage || 'Unable to obtain GPS location.',
          });
        }
        return false;
      };

      activeDetectPromise = run().finally(() => {
        activeDetectPromise = null;
      });
      return activeDetectPromise;
    },

    silentRefreshIfGranted: async () => {
      return get().detectLocation({ silent: true });
    },

    refreshLocation: async () => {
      return get().detectLocation({ force: true });
    },

    setManualLocation: (loc: Partial<CentralLocationData>) => {
      const current = get();
      const newCity = loc.city ?? current.city;
      const newCountry = loc.country ?? current.country;
      const newLat = loc.latitude ?? current.latitude;
      const newLng = loc.longitude ?? current.longitude;
      const newLocality = loc.locality ?? (loc.city ? undefined : current.locality);
      const newDistrict = loc.district ?? (loc.city ? undefined : current.district);
      const newState = loc.state ?? (loc.city ? undefined : current.state);

      const displayName =
        loc.displayName ||
        formatLocationDisplayName({
          locality: newLocality,
          city: newCity,
          district: newDistrict,
          state: newState,
          country: newCountry,
        });

      const updatedData: CentralLocationData = {
        city: newCity,
        country: newCountry,
        locality: newLocality,
        district: newDistrict,
        state: newState,
        latitude: newLat,
        longitude: newLng,
        displayName,
        timezone: loc.timezone ?? current.timezone,
        accuracy: null,
        timestamp: Date.now(),
        isAutoDetected: false,
        isLowAccuracy: false,
      };

      set({
        ...updatedData,
        hasSavedLocation: true,
        status: 'ready',
        errorMessage: null,
        isPermissionBannerDismissed: true,
        isLocationPromptOpen: false,
        isLocationPromptDismissed: true,
      });

      saveStoredLocation(updatedData);
      persistPromptDismissed(true);
      syncToCloud();
    },

    dismissPermissionBanner: () => {
      persistPromptDismissed(true);
      set({
        isPermissionBannerDismissed: true,
        isLocationPromptDismissed: true,
      });
    },

    openLocationPrompt: () => {
      const current = get();
      if (current.hasSavedLocation || current.isLocationPromptDismissed) return;
      set({ isLocationPromptOpen: true, errorMessage: null });
    },

    closeLocationPrompt: (options?: { persistDismiss?: boolean }) => {
      const shouldPersist = options?.persistDismiss ?? true;
      if (shouldPersist) {
        persistPromptDismissed(true);
      }
      set({
        isLocationPromptOpen: false,
        ...(shouldPersist
          ? { isLocationPromptDismissed: true, isPermissionBannerDismissed: true }
          : {}),
      });
    },
  };
});