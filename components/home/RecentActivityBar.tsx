'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, X } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { getPropertiesByIds } from '@/lib/data/repositories';
import { PropertyCard } from '@/components/property/PropertyCard';
import { CarouselRail } from '@/components/ui/CarouselRail';

export function RecentActivityBar() {
  const {
    hydrated,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    recentlyViewed,
  } = usePreferences();

  if (!hydrated) return null;
  if (recentSearches.length === 0 && recentlyViewed.length === 0) return null;

  const viewedProperties = getPropertiesByIds(recentlyViewed);

  return (
    <div className="space-y-10">
      {recentSearches.length > 0 && (
        <section className="rounded-xl border border-[#E1E7EF] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#142238]">
              <Clock className="h-4 w-4 text-[#667386]" />
              <span>Recent searches</span>
            </div>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-xs font-medium text-[#667386] hover:text-[#142238]"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <div
                key={item.id}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E1E7EF] bg-[#F5F7FA] text-xs font-medium text-[#142238]"
              >
                <Link
                  href={item.queryString ? `/properties?${item.queryString}` : '/properties'}
                  className="px-3 py-1.5 hover:text-[#246BFD] transition-colors"
                >
                  {item.label}
                </Link>
                <button
                  type="button"
                  onClick={() => removeRecentSearch(item.id)}
                  aria-label={`Remove search ${item.label}`}
                  className="pr-2 pl-0.5 py-1.5 text-[#667386] hover:text-[#142238]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {viewedProperties.length > 0 && (
        <CarouselRail
          title="Recently viewed"
          subtitle="Saved locally on this browser as you browse listings."
        >
          {viewedProperties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </CarouselRail>
      )}
    </div>
  );
}
