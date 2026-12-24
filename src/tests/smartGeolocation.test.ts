import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { calculateDistanceKm, checkGeolocationPermission } from '../utils/geolocation';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => map.clear(),
  };
}

describe('Smart Geolocation & Local Persistence', () => {
  const originalNavigator = globalThis.navigator;
  const originalLocalStorage = globalThis.localStorage;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.resetModules();
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: originalLocalStorage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'fetch', {
      value: originalFetch,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
  });

  it('calculates distance accurately for meaningful location change detection', () => {
    const sameSpot = calculateDistanceKm(28.6139, 77.209, 28.6145, 77.2095);
    const farCity = calculateDistanceKm(28.6139, 77.209, 19.076, 72.8777);
    expect(sameSpot).toBeLessThan(1);
    expect(farCity).toBeGreaterThan(1000);
  });

  it('returns unsupported when navigator.geolocation is unavailable', async () => {
    Object.defineProperty(globalThis, 'navigator', {
      value: {},
      configurable: true,
      writable: true,
    });
    expect(await checkGeolocationPermission()).toBe('unsupported');
  });

  it('does NOT call getCurrentPosition on silent refresh when permission is prompt or denied', async () => {
    const getCurrentPosition = vi.fn();

    for (const state of ['prompt', 'denied'] as const) {
      vi.resetModules();
      Object.defineProperty(globalThis, 'navigator', {
        value: {
          geolocation: { getCurrentPosition },
          permissions: {
            query: vi.fn().mockResolvedValue({ state }),
          },
        },
        configurable: true,
        writable: true,
      });

      const { useLocationStore } = await import('../stores/useLocationStore');
      const ok = await useLocationStore.getState().silentRefreshIfGranted();
      expect(ok).toBe(false);
      expect(useLocationStore.getState().permissionStatus).toBe(state);
      expect(getCurrentPosition).not.toHaveBeenCalled();
    }
  });

  it('silently refreshes when granted, skips write on minor drift, and updates on meaningful change', async () => {
    const saved = {
      city: 'Delhi',
      country: 'India',
      state: 'Delhi',
      displayName: 'Delhi, India',
      latitude: 28.6139,
      longitude: 77.209,
      accuracy: 25,
      timezone: 'Asia/Kolkata',
      timestamp: 1000,
      isAutoDetected: true,
      isLowAccuracy: false,
    };
    localStorage.setItem('islamic_prayer_central_location_v1', JSON.stringify(saved));

    let nextCoords = { latitude: 28.614, longitude: 77.2091, accuracy: 20 };
    const getCurrentPosition = vi.fn((success: any) => {
      success({ coords: nextCoords });
    });

    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: { getCurrentPosition },
        permissions: {
          query: vi.fn().mockResolvedValue({ state: 'granted' }),
        },
      },
      configurable: true,
      writable: true,
    });

    const { useLocationStore } = await import('../stores/useLocationStore');
    expect(useLocationStore.getState().hasSavedLocation).toBe(true);
    expect(useLocationStore.getState().isPermissionBannerDismissed).toBe(true);

    // Minor drift (< 1 km) with same city: keep original timestamp & coordinates
    const okMinor = await useLocationStore.getState().silentRefreshIfGranted();
    expect(okMinor).toBe(true);
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    const storedAfterMinor = JSON.parse(
      localStorage.getItem('islamic_prayer_central_location_v1') || '{}'
    );
    expect(storedAfterMinor.timestamp).toBe(1000);

    // Meaningful move (> 1000 km to Mumbai): update store & localStorage
    nextCoords = { latitude: 19.076, longitude: 72.8777, accuracy: 20 };
    const okMove = await useLocationStore.getState().silentRefreshIfGranted();
    expect(okMove).toBe(true);
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    const storedAfterMove = JSON.parse(
      localStorage.getItem('islamic_prayer_central_location_v1') || '{}'
    );
    expect(storedAfterMove.latitude).toBeCloseTo(19.076, 3);
    expect(storedAfterMove.longitude).toBeCloseTo(72.8777, 3);
    expect(storedAfterMove.city).toBe('Mumbai');
  });

  it('deduplicates concurrent geolocation requests', async () => {
    let resolvePos: ((pos: any) => void) | null = null;
    const getCurrentPosition = vi.fn((success: any) => {
      resolvePos = success;
    });

    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: { getCurrentPosition },
        permissions: {
          query: vi.fn().mockResolvedValue({ state: 'granted' }),
        },
      },
      configurable: true,
      writable: true,
    });

    const { useLocationStore } = await import('../stores/useLocationStore');
    const p1 = useLocationStore.getState().detectLocation({ silent: false });
    const p2 = useLocationStore.getState().detectLocation({ silent: false });

    await new Promise((r) => setTimeout(r, 10));
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);

    resolvePos!({ coords: { latitude: 19.076, longitude: 72.8777, accuracy: 20 } });
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe(true);
    expect(r2).toBe(true);
  });

  it('persists manual city selection and prevents future prompts', async () => {
    const { useLocationStore } = await import('../stores/useLocationStore');
    expect(useLocationStore.getState().hasSavedLocation).toBe(false);

    useLocationStore.getState().openLocationPrompt();
    expect(useLocationStore.getState().isLocationPromptOpen).toBe(true);

    useLocationStore.getState().setManualLocation({
      city: 'Mumbai',
      country: 'India',
      state: 'Maharashtra',
      latitude: 19.076,
      longitude: 72.8777,
      timezone: 'Asia/Kolkata',
    });

    const state = useLocationStore.getState();
    expect(state.hasSavedLocation).toBe(true);
    expect(state.isLocationPromptOpen).toBe(false);
    expect(state.isLocationPromptDismissed).toBe(true);
    expect(state.isPermissionBannerDismissed).toBe(true);

    state.openLocationPrompt();
    expect(useLocationStore.getState().isLocationPromptOpen).toBe(false);
    expect(localStorage.getItem('islamic_prayer_location_prompt_dismissed_v1')).toBe('1');
  });

  it('handles denied geolocation gracefully while preserving saved location', async () => {
    const saved = {
      city: 'Mumbai',
      country: 'India',
      state: 'Maharashtra',
      displayName: 'Mumbai, India',
      latitude: 19.076,
      longitude: 72.8777,
      accuracy: null,
      timezone: 'Asia/Kolkata',
      timestamp: 2000,
      isAutoDetected: false,
      isLowAccuracy: false,
    };
    localStorage.setItem('islamic_prayer_central_location_v1', JSON.stringify(saved));

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (_ok: any, fail: any) => fail({ code: 1 }),
        },
        permissions: {
          query: vi.fn().mockResolvedValue({ state: 'denied' }),
        },
      },
      configurable: true,
      writable: true,
    });

    const { useLocationStore } = await import('../stores/useLocationStore');
    const ok = await useLocationStore.getState().detectLocation({ silent: false });
    expect(ok).toBe(false);
    expect(useLocationStore.getState().city).toBe('Mumbai');
    expect(useLocationStore.getState().permissionStatus).toBe('denied');
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
