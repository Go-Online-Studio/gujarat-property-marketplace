'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CityRecord } from '@/types/location';
import { cn } from '@/lib/utils';

interface CityLocalitiesSectionProps {
  cities: CityRecord[];
  countsByLocality: Record<string, number>;
}

export function CityLocalitiesSection({
  cities,
  countsByLocality,
}: CityLocalitiesSectionProps) {
  const featuredCities = cities.slice(0, 6);
  const [selectedSlug, setSelectedSlug] = useState(featuredCities[0]?.slug ?? 'vadodara');
  const activeCity = featuredCities.find((c) => c.slug === selectedSlug) ?? featuredCities[0];

  if (!activeCity) return null;

  return (
    <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
            Explore localities by city
          </h2>
          <p className="mt-1 text-sm text-[#667386]">
            Select a Gujarat city to browse its residential corridors and GIDC industrial zones.
          </p>
        </div>
        <Link
          href={`/locations/${activeCity.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap"
        >
          <span>Explore {activeCity.name}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* City switcher tabs */}
      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {featuredCities.map((city) => {
          const active = city.slug === selectedSlug;
          return (
            <button
              key={city.slug}
              type="button"
              onClick={() => setSelectedSlug(city.slug)}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold transition-colors',
                active
                  ? 'border-[#142238] bg-[#142238] text-white'
                  : 'border-[#E1E7EF] bg-[#F5F7FA] text-[#263445] hover:border-[#CBD5E1]'
              )}
            >
              {city.name}
            </button>
          );
        })}
      </div>

      {/* Localities grid */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {activeCity.localities.slice(0, 8).map((loc) => {
          const countKey = `${activeCity.slug}::${loc.slug}`;
          const count = countsByLocality[countKey] ?? 0;
          return (
            <Link
              key={loc.slug}
              href={`/locations/${activeCity.slug}/${loc.slug}`}
              className="group rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-4 transition-colors hover:border-[#246BFD] hover:bg-white"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#142238] group-hover:text-[#246BFD] transition-colors">
                  {loc.name}
                </h3>
                {loc.isGidc && (
                  <span className="text-[11px] font-semibold text-[#9A6700]">GIDC</span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#667386] line-clamp-1">{loc.character}</p>
              <p className="mt-2.5 text-xs font-medium text-[#263445] tabular-nums">
                {count > 0 ? `${count} sample ${count === 1 ? 'listing' : 'listings'}` : 'Browse locality'}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
