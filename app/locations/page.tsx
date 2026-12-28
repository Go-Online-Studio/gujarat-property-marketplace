import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllCities, getCityCountMap } from '@/lib/data/repositories';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';

export const metadata: Metadata = {
  title: 'Gujarat Cities & Locations',
  description:
    'Explore residential, commercial, and industrial property markets across 12 Gujarat cities including Vadodara, Ahmedabad, Surat, Rajkot, and Gandhinagar.',
};

export default function LocationsPage() {
  const cities = getAllCities();
  const counts = getCityCountMap();

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Locations' }]} />

      <div className="mt-2 border-b border-[#E1E7EF] pb-6">
        <p className="text-xs font-semibold text-[#246BFD]">Gujarat-wide discovery</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Explore property markets across Gujarat
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#667386]">
          Vadodara is our most richly seeded initial market. Other Gujarat cities are structured
          data-driven directories ready to expand with live inventory. Counts reflect demo records only.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => {
          const count = counts[city.slug] ?? 0;
          return (
            <Link
              key={city.slug}
              href={`/locations/${city.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#E1E7EF] bg-white transition-all hover:border-[#246BFD] hover:shadow-[0_10px_28px_rgba(20,34,56,0.08)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2F7]">
                <SafeImage
                  src={city.heroImage}
                  alt={`${city.name} real estate market`}
                  className="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142238]/75 to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
                  <span>{city.district} District</span>
                  <span className="tabular-nums">
                    {city.localities.length} {city.localities.length === 1 ? 'locality' : 'localities'}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#142238] group-hover:text-[#246BFD]">
                    {city.name}
                  </h2>
                  <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#246BFD]" />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#667386] line-clamp-2">
                  {city.description}
                </p>
                <p className="mt-3 text-xs font-semibold text-[#142238] tabular-nums">
                  {count > 0 ? `${count} sample ${count === 1 ? 'listing' : 'listings'}` : 'Directory ready · 0 sample listings'}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
