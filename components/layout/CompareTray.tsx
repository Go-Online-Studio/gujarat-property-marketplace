'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GitCompareArrows, X } from 'lucide-react';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { MAX_COMPARE_ITEMS } from '@/lib/storage/preferences';

export function CompareTray() {
  const pathname = usePathname();
  const { compareIds, clearCompare, hydrated } = usePreferences();

  if (!hydrated || compareIds.length === 0 || pathname === '/compare') {
    return null;
  }

  const isPropertyDetail = pathname.startsWith('/property/');

  return (
    <div
      role="region"
      aria-label="Property comparison bar"
      className={`fixed left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-[#2B3E5A] bg-[#142238] px-4 py-2.5 text-white shadow-[0_12px_32px_rgba(20,34,56,0.3)] ${
        isPropertyDetail ? 'bottom-20 lg:bottom-4' : 'bottom-4'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <GitCompareArrows className="h-4 w-4 shrink-0 text-[#6EA2FF]" />
          <span className="text-sm font-medium whitespace-nowrap tabular-nums">
            <span className="sm:hidden">
              {compareIds.length}/{MAX_COMPARE_ITEMS} to compare
            </span>
            <span className="hidden sm:inline">
              {compareIds.length} of {MAX_COMPARE_ITEMS} selected to compare
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/compare"
            className="rounded-lg bg-[#246BFD] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1857D6] transition-colors whitespace-nowrap"
          >
            Compare
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear compare selection"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#AAB8CC] hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
