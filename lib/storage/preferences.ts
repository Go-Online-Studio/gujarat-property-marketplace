import type { RecentSearchRecord } from '@/types/search';

const KEYS = {
  favorites: 'kshetra.v1.favorites',
  compare: 'kshetra.v1.compare',
  recentlyViewed: 'kshetra.v1.recentlyViewed',
  recentSearches: 'kshetra.v1.recentSearches',
  preferredCity: 'kshetra.v1.preferredCity',
} as const;

export const MAX_COMPARE_ITEMS = 4;
export const MAX_RECENT_VIEWED = 8;
export const MAX_RECENT_SEARCHES = 6;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing failures cleanly
  }
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

export function loadFavorites(): string[] {
  return sanitizeStringArray(safeRead(KEYS.favorites, []));
}

export function saveFavorites(ids: string[]): void {
  safeWrite(KEYS.favorites, Array.from(new Set(ids)));
}

export function loadCompare(): string[] {
  return sanitizeStringArray(safeRead(KEYS.compare, [])).slice(0, MAX_COMPARE_ITEMS);
}

export function saveCompare(ids: string[]): void {
  safeWrite(KEYS.compare, Array.from(new Set(ids)).slice(0, MAX_COMPARE_ITEMS));
}

export function loadRecentlyViewed(): string[] {
  return sanitizeStringArray(safeRead(KEYS.recentlyViewed, [])).slice(0, MAX_RECENT_VIEWED);
}

export function saveRecentlyViewed(ids: string[]): void {
  safeWrite(KEYS.recentlyViewed, Array.from(new Set(ids)).slice(0, MAX_RECENT_VIEWED));
}

export function loadRecentSearches(): RecentSearchRecord[] {
  const raw = safeRead<unknown>(KEYS.recentSearches, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is RecentSearchRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as RecentSearchRecord).id === 'string' &&
        typeof (item as RecentSearchRecord).label === 'string' &&
        typeof (item as RecentSearchRecord).queryString === 'string'
    )
    .slice(0, MAX_RECENT_SEARCHES);
}

export function saveRecentSearches(items: RecentSearchRecord[]): void {
  safeWrite(KEYS.recentSearches, items.slice(0, MAX_RECENT_SEARCHES));
}

export function loadPreferredCity(): string {
  const raw = safeRead<unknown>(KEYS.preferredCity, 'vadodara');
  return typeof raw === 'string' && raw.length > 0 ? raw : 'vadodara';
}

export function savePreferredCity(citySlug: string): void {
  safeWrite(KEYS.preferredCity, citySlug);
}
