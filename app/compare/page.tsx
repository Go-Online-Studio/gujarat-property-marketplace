'use client';

import React from 'react';
import Link from 'next/link';
import { GitCompareArrows, Trash2, X } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { getPropertiesByIds } from '@/lib/data/repositories';
import { formatPropertyPrice } from '@/lib/format/currency';
import { formatPropertyPrimaryArea } from '@/lib/format/area';
import { SafeImage } from '@/components/ui/SafeImage';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import type { PropertyRecord } from '@/types/property';

export default function ComparePage() {
  const { compareIds, removeCompare, clearCompare, hydrated } = usePreferences();
  const items = hydrated ? getPropertiesByIds(compareIds) : [];

  const hasResidential = items.some((p) => p.category === 'residential');
  const hasCommercial = items.some((p) => p.category === 'commercial');
  const hasIndustrial = items.some((p) => p.category === 'industrial');
  const hasLand = items.some((p) => p.category === 'land');

  // Category-aware rows: only show category-specific fields when relevant to compared items
  const rows: { label: string; value: (p: PropertyRecord) => string }[] = [
    { label: 'Category', value: (p) => p.subtypeLabel },
    { label: 'Transaction', value: (p) => (p.intent === 'buy' ? 'For Sale' : p.intent === 'rent' ? 'For Rent' : 'For Lease') },
    { label: 'Location', value: (p) => `${p.locality}, ${p.city}` },
    { label: 'Asking Price / Rent', value: (p) => formatPropertyPrice(p.price) },
    { label: 'Primary Area', value: (p) => formatPropertyPrimaryArea(p.area) },
    { label: 'Posted By', value: (p) => p.postedByType.charAt(0).toUpperCase() + p.postedByType.slice(1) },
    { label: 'Possession / Status', value: (p) => p.possessionLabel ?? p.constructionStatus?.replace(/-/g, ' ') ?? 'Not provided' },
  ];

  if (hasResidential) {
    rows.push(
      { label: 'BHK', value: (p) => (p.residential?.bhk ? `${p.residential.bhk} BHK` : 'Not applicable') },
      { label: 'Bathrooms', value: (p) => (p.residential?.bathrooms ? String(p.residential.bathrooms) : 'Not provided') },
      { label: 'Furnishing', value: (p) => p.furnishing?.replace(/-/g, ' ') ?? 'Not provided' },
      { label: 'Parking', value: (p) => p.residential?.parking ?? p.commercial?.parking ?? 'Not provided' }
    );
  }

  if (hasCommercial) {
    rows.push(
      { label: 'Frontage', value: (p) => (p.commercial?.frontageFt ? `${p.commercial.frontageFt} ft` : 'Not provided') },
      { label: 'Fit-out', value: (p) => p.commercial?.fitOut ?? 'Not provided' },
      { label: 'Power Backup', value: (p) => p.commercial?.powerBackup ?? 'Not provided' }
    );
  }

  if (hasIndustrial) {
    rows.push(
      { label: 'GIDC Status', value: (p) => p.industrial?.gidcStatus ?? p.land?.gidcStatus ?? 'Not applicable' },
      { label: 'Clear Height', value: (p) => (p.industrial?.clearHeightFt ? `${p.industrial.clearHeightFt} ft` : 'Not provided') },
      { label: 'Power Capacity', value: (p) => p.industrial?.powerCapacity ?? 'Not provided' },
      { label: 'Truck Access', value: (p) => p.industrial?.truckAccess ?? 'Not provided' }
    );
  }

  if (hasLand) {
    rows.push(
      { label: 'Land Use', value: (p) => p.land?.landUse ?? 'Not applicable' },
      { label: 'Road Width', value: (p) => (p.land?.roadWidthFt ? `${p.land.roadWidthFt} ft` : p.industrial?.roadWidthFt ? `${p.industrial.roadWidthFt} ft` : 'Not provided') }
    );
  }

  rows.push({
    label: 'GujRERA Note',
    value: (p) => p.legal.reraStatus === 'not-applicable' ? 'Not applicable' : 'Not provided (demo)',
  });

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Compare Properties' }]} />

      <div className="mt-2 flex flex-col gap-3 border-b border-[#E1E7EF] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            Compare properties ({items.length})
          </h1>
          <p className="mt-1 text-sm text-[#667386]">
            Side-by-side comparison saved locally in this browser (up to 4 listings). Rows adapt to selected categories.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#C03221] hover:bg-[#FDEEEC] self-start sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear comparison</span>
          </button>
        )}
      </div>

      {!hydrated ? (
        <div className="mt-6 h-80 rounded-2xl border border-[#E1E7EF] bg-white animate-pulse" />
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E1E7EF] bg-white px-6 py-16 text-center">
          <GitCompareArrows className="mx-auto h-9 w-9 text-[#94A3B8]" />
          <h2 className="mt-3 text-lg font-bold text-[#142238]">Nothing selected to compare</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#667386]">
            Click the compare icon on any listing card or detail page to place up to 4 properties side by side.
          </p>
          <Link
            href="/properties"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6]"
          >
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E1E7EF] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E1E7EF] bg-[#F5F7FA]">
                <th className="w-48 p-4 align-bottom text-xs font-semibold text-[#667386]">
                  Specification
                </th>
                {items.map((p) => (
                  <th key={p.id} className="p-4 align-top min-w-[210px]">
                    <div className="relative mb-2.5 aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#EEF2F7]">
                      <SafeImage src={p.media.gallery[0]?.url ?? ''} alt={p.title} />
                      <button
                        type="button"
                        onClick={() => removeCompare(p.id)}
                        aria-label={`Remove ${p.title} from comparison`}
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-[#142238] hover:bg-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <Link
                      href={`/property/${p.slug}`}
                      className="text-sm font-bold text-[#142238] hover:text-[#246BFD] line-clamp-2"
                    >
                      {p.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-[#F9FBFD]">
                  <td className="p-4 font-medium text-[#667386]">{row.label}</td>
                  {items.map((p) => (
                    <td key={`${row.label}-${p.id}`} className="p-4 font-semibold text-[#142238] tabular-nums capitalize">
                      {row.value(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
