'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadCompare,
  loadFavorites,
  loadPreferredCity,
  loadRecentlyViewed,
  loadRecentSearches,
  MAX_COMPARE_ITEMS,
  saveCompare,
  saveFavorites,
  savePreferredCity,
  saveRecentlyViewed,
  saveRecentSearches,
} from '@/lib/storage/preferences';
import type { RecentSearchRecord } from '@/types/search';

interface ToastState {
  message: string;
  tone?: 'default' | 'warning' | 'success';
}

interface PreferencesContextValue {
  hydrated: boolean;
  favorites: string[];
  compareIds: string[];
  recentlyViewed: string[];
  recentSearches: RecentSearchRecord[];
  preferredCity: string;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string, title?: string) => void;
  clearFavorites: () => void;
  isCompared: (id: string) => boolean;
  toggleCompare: (id: string, title?: string) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  recordView: (id: string) => void;
  recordSearch: (label: string, queryString: string) => void;
  removeRecentSearch: (id: string) => void;
  clearRecentSearches: () => void;
  setPreferredCity: (citySlug: string) => void;
  notify: (message: string, tone?: 'default' | 'warning' | 'success') => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearchRecord[]>([]);
  const [preferredCity, setPreferredCityState] = useState<string>('vadodara');
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setFavorites(loadFavorites());
      setCompareIds(loadCompare());
      setRecentlyViewed(loadRecentlyViewed());
      setRecentSearches(loadRecentSearches());
      setPreferredCityState(loadPreferredCity());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, tone: 'default' | 'warning' | 'success' = 'default') => {
    setToast({ message, tone });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback(
    (id: string, title?: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
        saveFavorites(next);
        notify(
          exists
            ? `Removed${title ? ` "${title}"` : ''} from saved properties.`
            : `Saved${title ? ` "${title}"` : ''} in this browser.`,
          exists ? 'default' : 'success'
        );
        return next;
      });
    },
    [notify]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    saveFavorites([]);
    notify('Cleared saved properties.');
  }, [notify]);

  const isCompared = useCallback((id: string) => compareIds.includes(id), [compareIds]);

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      setCompareIds((prev) => {
        if (prev.includes(id)) {
          const next = prev.filter((item) => item !== id);
          saveCompare(next);
          notify(`Removed${title ? ` "${title}"` : ''} from comparison.`);
          return next;
        }
        if (prev.length >= MAX_COMPARE_ITEMS) {
          notify(`You can compare up to ${MAX_COMPARE_ITEMS} properties at once.`, 'warning');
          return prev;
        }
        const next = [...prev, id];
        saveCompare(next);
        notify(`Added${title ? ` "${title}"` : ''} to comparison (${next.length}/${MAX_COMPARE_ITEMS}).`, 'success');
        return next;
      });
    },
    [notify]
  );

  const removeCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      const next = prev.filter((item) => item !== id);
      saveCompare(next);
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    saveCompare([]);
  }, []);

  const recordView = useCallback((id: string) => {
    setRecentlyViewed((prev) => {
      const next = [id, ...prev.filter((item) => item !== id)].slice(0, 8);
      saveRecentlyViewed(next);
      return next;
    });
  }, []);

  const recordSearch = useCallback((label: string, queryString: string) => {
    if (!queryString.trim()) return;
    setRecentSearches((prev) => {
      const entry: RecentSearchRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        queryString,
        timestamp: Date.now(),
      };
      const next = [entry, ...prev.filter((item) => item.queryString !== queryString)].slice(0, 6);
      saveRecentSearches(next);
      return next;
    });
  }, []);

  const removeRecentSearch = useCallback((id: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveRecentSearches(next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    saveRecentSearches([]);
  }, []);

  const setPreferredCity = useCallback((citySlug: string) => {
    setPreferredCityState(citySlug);
    savePreferredCity(citySlug);
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        hydrated,
        favorites,
        compareIds,
        recentlyViewed,
        recentSearches,
        preferredCity,
        isFavorite,
        toggleFavorite,
        clearFavorites,
        isCompared,
        toggleCompare,
        removeCompare,
        clearCompare,
        recordView,
        recordSearch,
        removeRecentSearch,
        clearRecentSearches,
        setPreferredCity,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-4 z-[80] max-w-sm rounded-lg border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
            toast.tone === 'warning'
              ? 'border-[#F0D59B] bg-[#FEF6E4] text-[#7A5000]'
              : toast.tone === 'success'
                ? 'border-[#B9E2CE] bg-[#EAF7F1] text-[#115E40]'
                : 'border-[#CBD5E1] bg-[#142238] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
