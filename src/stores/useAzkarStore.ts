import { create } from 'zustand';
import {
  AZKAR_CATEGORIES,
  AZKAR_ITEMS,
  AzkarCategoryMeta,
  AzkarItem,
} from '../data/azkarData.js';
import { requireAuth } from '../utils/requireAuth';

interface AzkarState {
  categories: AzkarCategoryMeta[];
  items: AzkarItem[];
  selectedCategory: string;
  favorites: string[];
  counters: Record<string, number>;
  digitalTasbeehCount: number;
  digitalTasbeehTarget: number;
  searchTerm: string;

  // Actions
  setSelectedCategory: (category: string) => void;
  setSearchTerm: (term: string) => void;
  incrementCounter: (azkarId: string, maxTarget?: number) => void;
  resetCounter: (azkarId: string) => void;
  incrementTasbeeh: () => void;
  resetTasbeeh: () => void;
  setTasbeehTarget: (target: number) => void;
  toggleFavorite: (azkarId: string) => Promise<void>;
}

const LOCAL_AZKAR_FAVORITES_KEY = 'islamic_prayer_azkar_favorites';
const LOCAL_AZKAR_COUNTERS_KEY = 'islamic_prayer_azkar_counters';
const LOCAL_TASBEEH_COUNT_KEY = 'islamic_prayer_tasbeeh_count';

function getStoredFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_AZKAR_FAVORITES_KEY);
    return raw ? JSON.parse(raw) : ['dua-namaz-baad-1', 'qurani-dua-1'];
  } catch {
    return ['dua-namaz-baad-1'];
  }
}

function getStoredCounters(): Record<string, number> {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LOCAL_AZKAR_COUNTERS_KEY);
      return raw ? JSON.parse(raw) : {};
    }
  } catch {
    return {};
  }
  return {};
}

function getStoredTasbeehCount(): number {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LOCAL_TASBEEH_COUNT_KEY);
      if (raw !== null) {
        const val = Number(raw);
        if (!isNaN(val) && val >= 0) return val;
      }
    }
  } catch {}
  return 0;
}

let tasbeehDebounceTimer: any = null;
function triggerTasbeehStoreSync(count: number) {
  if (typeof window === 'undefined') return;
  clearTimeout(tasbeehDebounceTimer);
  tasbeehDebounceTimer = setTimeout(async () => {
    try {
      const { saveTasbeehToAppwrite } = await import('../services/appwriteSyncService');
      saveTasbeehToAppwrite(count).catch(() => {});
    } catch {}
  }, 500);
}

export const useAzkarStore = create<AzkarState>((set, get) => ({
  categories: AZKAR_CATEGORIES,
  items: AZKAR_ITEMS,
  selectedCategory: 'all',
  favorites: getStoredFavorites(),
  counters: getStoredCounters(),
  digitalTasbeehCount: getStoredTasbeehCount(),
  digitalTasbeehTarget: 33,
  searchTerm: '',

  setSelectedCategory: (category: string) => {
    set({ selectedCategory: category });
  },

  setSearchTerm: (term: string) => {
    set({ searchTerm: term });
  },

  incrementCounter: (azkarId: string, maxTarget?: number) => {
    if (!requireAuth()) return;
    const { counters } = get();
    const current = counters[azkarId] || 0;
    const next = maxTarget && current >= maxTarget ? maxTarget : current + 1;

    // Optional haptic vibration feedback on mobile
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(20);
      } catch {
        // Safe fallback
      }
    }

    const updated = { ...counters, [azkarId]: next };
    set({ counters: updated });
    localStorage.setItem(LOCAL_AZKAR_COUNTERS_KEY, JSON.stringify(updated));
  },

  resetCounter: (azkarId: string) => {
    if (!requireAuth()) return;
    const { counters } = get();
    const updated = { ...counters, [azkarId]: 0 };
    set({ counters: updated });
    localStorage.setItem(LOCAL_AZKAR_COUNTERS_KEY, JSON.stringify(updated));
  },

  incrementTasbeeh: () => {
    // Unlimited counter without cap
    const next = get().digitalTasbeehCount + 1;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // Safe fallback
      }
    }
    set({ digitalTasbeehCount: next });
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LOCAL_TASBEEH_COUNT_KEY, String(next));
      }
    } catch {}

    // Debounced sync to Appwrite if authenticated
    triggerTasbeehStoreSync(next);
  },

  resetTasbeeh: () => {
    if (!requireAuth()) return;
    if (tasbeehDebounceTimer) {
      clearTimeout(tasbeehDebounceTimer);
    }
    set({ digitalTasbeehCount: 0 });
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LOCAL_TASBEEH_COUNT_KEY, '0');
      }
    } catch {}
    import('../services/appwriteSyncService')
      .then(({ resetTasbeehInAppwrite }) => {
        resetTasbeehInAppwrite().catch(() => {});
      })
      .catch(() => {});
  },

  setTasbeehTarget: (target: number) => {
    if (!requireAuth()) return;
    set({ digitalTasbeehTarget: target });
  },

  toggleFavorite: async (azkarId: string) => {
    if (!requireAuth()) return;
    const { favorites } = get();
    const isFav = favorites.includes(azkarId);
    const updated = isFav ? favorites.filter((id) => id !== azkarId) : [...favorites, azkarId];

    set({ favorites: updated });
    localStorage.setItem(LOCAL_AZKAR_FAVORITES_KEY, JSON.stringify(updated));

    // Try backend sync if authenticated
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch('/api/v1/azkar/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ azkarId }),
        });
      }
    } catch {
      // Local fallback
    }
  },
}));
