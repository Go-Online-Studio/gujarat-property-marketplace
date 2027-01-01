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
import type { PropertyRecord } from '@/types/property';

interface ToastState {
  message: string;
  tone?: 'default' | 'warning' | 'success';
}

export type ManagedRole = 'buyer' | 'owner' | 'dealer';

export interface ManagedAccount {
  id: string;
  name: string;
  role: ManagedRole;
  city: string;
  active: boolean;
  activityNote: string;
}

const INITIAL_MANAGED_ACCOUNTS: ManagedAccount[] = [
  { id: 'acct-b1', name: 'A. Trivedi (Sample Buyer)', role: 'buyer', city: 'Vadodara', active: true, activityNote: 'Shortlisted 3 BHK in Gotri' },
  { id: 'acct-b2', name: 'P. Solanki (Sample Buyer)', role: 'buyer', city: 'Anand', active: true, activityNote: 'Browsing student PG rooms' },
  { id: 'acct-b3', name: 'V. Joshi (Sample Buyer)', role: 'buyer', city: 'Ahmedabad', active: true, activityNote: 'Comparing SG Highway offices' },
  { id: 'acct-o1', name: 'R. Patel (Sample Owner)', role: 'owner', city: 'Vadodara', active: true, activityNote: 'Listed 3 BHK apartment & PG' },
  { id: 'acct-o2', name: 'M. Shah (Sample Owner)', role: 'owner', city: 'Ahmedabad', active: true, activityNote: 'Listed 2 BHK rental in Bopal' },
  { id: 'acct-o3', name: 'K. Desai (Sample Owner)', role: 'owner', city: 'Rajkot', active: true, activityNote: 'Listed bungalow on Kalawad Rd' },
  { id: 'acct-d1', name: 'Aarav Realty Advisory (Demo)', role: 'dealer', city: 'Vadodara', active: true, activityNote: 'Managing residential & office stock' },
  { id: 'acct-d2', name: 'Kutch-Gujarat Estates (Demo)', role: 'dealer', city: 'Ahmedabad', active: true, activityNote: 'Managing residential & GIDC units' },
  { id: 'acct-d3', name: 'Charotar Property Desk (Demo)', role: 'dealer', city: 'Anand', active: true, activityNote: 'Managing student PG & rentals' },
];

export interface SessionEnquiryRecord {
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  locality: string;
  city: string;
  roleLabel: string;
  timestamp: number;
  enquirerType: 'buyer' | 'dealer';
}

export interface SessionReportRecord {
  id: string;
  propertyId: string;
  propertyTitle: string;
  reasons: string[];
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  timestamp: number;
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
  unlockedPropertyIds: string[];
  enquiriesLog: SessionEnquiryRecord[];
  reportRecords: SessionReportRecord[];
  demoListings: PropertyRecord[];
  pausedListingIds: string[];
  managedAccounts: ManagedAccount[];
  isPropertyUnlocked: (propertyId: string) => boolean;
  markPropertyEnquired: (record: Omit<SessionEnquiryRecord, 'timestamp'>) => void;
  recordPropertyReport: (record: Omit<SessionReportRecord, 'id' | 'status' | 'timestamp'>) => void;
  updateReportStatus: (id: string, status: 'open' | 'resolved' | 'dismissed') => void;
  addDemoListing: (listing: PropertyRecord) => void;
  removeDemoListing: (id: string) => void;
  toggleListingPaused: (id: string) => void;
  updateAccountRole: (id: string, role: ManagedRole) => void;
  toggleAccountActive: (id: string) => void;
  addManagedAccount: (acct: Omit<ManagedAccount, 'id' | 'active'>) => void;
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
  // Session-only memory (zero PII written to localStorage)
  const [unlockedPropertyIds, setUnlockedPropertyIds] = useState<string[]>([]);
  const [enquiriesLog, setEnquiriesLog] = useState<SessionEnquiryRecord[]>([]);
  const [reportRecords, setReportRecords] = useState<SessionReportRecord[]>([]);
  const [demoListings, setDemoListings] = useState<PropertyRecord[]>([]);
  const [pausedListingIds, setPausedListingIds] = useState<string[]>([]);
  const [managedAccounts, setManagedAccounts] = useState<ManagedAccount[]>(INITIAL_MANAGED_ACCOUNTS);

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

  const isPropertyUnlocked = useCallback(
    (propertyId: string) => unlockedPropertyIds.includes(propertyId),
    [unlockedPropertyIds]
  );

  const markPropertyEnquired = useCallback(
    (record: Omit<SessionEnquiryRecord, 'timestamp'>) => {
      setUnlockedPropertyIds((prev) =>
        prev.includes(record.propertyId) ? prev : [...prev, record.propertyId]
      );
      setEnquiriesLog((prev) => [
        { ...record, timestamp: Date.now() },
        ...prev,
      ]);
      notify(`Demo enquiry linked to "${record.propertyTitle}".`, 'success');
    },
    [notify]
  );

  const recordPropertyReport = useCallback(
    (record: Omit<SessionReportRecord, 'id' | 'status' | 'timestamp'>) => {
      const id = `RPT-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
      setReportRecords((prev) => [
        { ...record, id, status: 'open', timestamp: Date.now() },
        ...prev,
      ]);
      notify(`Report recorded for "${record.propertyTitle}" (session demo).`, 'warning');
    },
    [notify]
  );

  const updateReportStatus = useCallback(
    (id: string, status: 'open' | 'resolved' | 'dismissed') => {
      setReportRecords((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      notify(`Report marked ${status} (Main Admin session).`, 'success');
    },
    [notify]
  );

  const addDemoListing = useCallback(
    (listing: PropertyRecord) => {
      setDemoListings((prev) => [listing, ...prev]);
      notify(`Added "${listing.title}" to Main Admin session queue.`, 'success');
    },
    [notify]
  );

  const removeDemoListing = useCallback(
    (id: string) => {
      setDemoListings((prev) => prev.filter((item) => item.id !== id));
      notify('Removed draft listing from session.', 'default');
    },
    [notify]
  );

  const toggleListingPaused = useCallback(
    (id: string) => {
      setPausedListingIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
      notify('Updated listing visibility status (session demo).', 'default');
    },
    [notify]
  );

  const updateAccountRole = useCallback(
    (id: string, role: ManagedRole) => {
      setManagedAccounts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, role } : a))
      );
      notify(`Updated role to ${role} (Main Admin session).`, 'success');
    },
    [notify]
  );

  const toggleAccountActive = useCallback(
    (id: string) => {
      setManagedAccounts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
      );
      notify('Updated account status (Main Admin session).', 'default');
    },
    [notify]
  );

  const addManagedAccount = useCallback(
    (acct: Omit<ManagedAccount, 'id' | 'active'>) => {
      const id = `acct-${acct.role[0]}-${Date.now().toString(36)}`;
      setManagedAccounts((prev) => [{ ...acct, id, active: true }, ...prev]);
      notify(`Added ${acct.role} record "${acct.name}" (session demo).`, 'success');
    },
    [notify]
  );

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
        unlockedPropertyIds,
        enquiriesLog,
        reportRecords,
        demoListings,
        pausedListingIds,
        managedAccounts,
        isPropertyUnlocked,
        markPropertyEnquired,
        recordPropertyReport,
        updateReportStatus,
        addDemoListing,
        removeDemoListing,
        toggleListingPaused,
        updateAccountRole,
        toggleAccountActive,
        addManagedAccount,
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
