'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { getPropertiesByIds } from '@/lib/data/repositories';
import { PropertyCard } from '@/components/property/PropertyCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export default function FavoritesPage() {
  const { favorites, clearFavorites, hydrated } = usePreferences();
  const saved = hydrated ? getPropertiesByIds(favorites) : [];

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Saved Properties' }]} />

      <div className="mt-2 flex flex-col gap-3 border-b border-[#E1E7EF] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            Saved properties ({saved.length})
          </h1>
          <p className="mt-1 text-sm text-[#667386]">
            Stored locally in this browser only — not linked to an account or synced across devices.
          </p>
        </div>
        {saved.length > 0 && (
          <button
            type="button"
            onClick={clearFavorites}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#C03221] hover:bg-[#FDEEEC] transition-colors self-start sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear all saved</span>
          </button>
        )}
      </div>

      {!hydrated ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-xl border border-[#E1E7EF] bg-white animate-pulse" />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E1E7EF] bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-9 w-9 text-[#94A3B8]" />
          <h2 className="mt-3 text-lg font-bold text-[#142238]">No saved properties yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#667386]">
            Tap the heart icon on any listing card or detail page to shortlist properties for later review.
          </p>
          <Link
            href="/properties"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6]"
          >
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
