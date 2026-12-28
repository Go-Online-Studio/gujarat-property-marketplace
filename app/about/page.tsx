import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'About Kshetra',
  description: 'About the Kshetra Gujarat real estate marketplace prototype and its product principles.',
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-4xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
      <div className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-10 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#246BFD]">About the platform</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            {siteConfig.brandName} — Gujarat property discovery
          </h1>
        </div>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#263445]">
          Kshetra is a Gujarat-focused real estate marketplace prototype built around fast search,
          transparent property specifications, and distinct discovery flows for residential homes,
          rentals, commercial spaces, industrial GIDC estates, plots, and new-launch projects.
        </p>
        <p className="text-sm sm:text-[15px] leading-relaxed text-[#263445]">
          Rather than inventing company history, awards, customer counts, or verification badges,
          this configuration deliberately omits unverified business claims. Company identity,
          registration details, phone numbers, and live inventory can be connected centrally when
          moving to production.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#EEF2F7] pt-6">
          <div>
            <h2 className="text-base font-bold text-[#142238]">Search-first architecture</h2>
            <p className="mt-1.5 text-sm text-[#667386]">
              Every search, filter chip, sort order, and pagination state serialises cleanly to the URL so searches can be bookmarked and shared.
            </p>
          </div>
          <div>
            <h2 className="text-base font-bold text-[#142238]">API-ready frontend</h2>
            <p className="mt-1.5 text-sm text-[#667386]">
              Property, project, location, and enquiry logic sit behind clean typed modules so a live backend and database can replace local JSON fixtures later.
            </p>
          </div>
        </div>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link href="/properties" className="rounded-lg bg-[#246BFD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1857D6]">
            Explore listings
          </Link>
          <Link href="/contact" className="rounded-lg border border-[#CBD5E1] px-5 py-2.5 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA]">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
