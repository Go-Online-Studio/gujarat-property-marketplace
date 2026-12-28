import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { SearchResultsClient } from '@/components/search/SearchResultsClient';

export const metadata: Metadata = {
  title: 'Search Properties in Gujarat',
  description:
    'Filter Gujarat residential, commercial, industrial, and plot listings by city, locality, budget, BHK, GIDC status, construction status, and posted by.',
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <div className="h-8 w-64 rounded bg-[#E1E7EF] animate-pulse" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-white border border-[#E1E7EF] animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <SearchResultsClient />
    </Suspense>
  );
}
