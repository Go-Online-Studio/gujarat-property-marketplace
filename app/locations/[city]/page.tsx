import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  getAllCities,
  getCityBySlug,
  getInsightByCity,
  getPropertiesByCity,
} from '@/lib/data/repositories';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PropertySearch } from '@/components/search/PropertySearch';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PriceTrendChart } from '@/components/location/PriceTrendChart';

export function generateStaticParams() {
  return getAllCities().map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const record = getCityBySlug(city);
  if (!record) return { title: 'City Not Found' };
  return {
    title: `Properties in ${record.name}, Gujarat`,
    description: record.description,
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const cityRecord = getCityBySlug(city);
  if (!cityRecord) notFound();

  const properties = getPropertiesByCity(cityRecord.slug);
  const insight = getInsightByCity(cityRecord.slug);
  const otherCities = getAllCities().filter((c) => c.slug !== cityRecord.slug).slice(0, 6);

  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Locations', href: '/locations' },
          { label: cityRecord.name },
        ]}
      />

      <div className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#246BFD]">
          {cityRecord.district} District · {cityRecord.state}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Properties in {cityRecord.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#667386]">
          {cityRecord.description}
        </p>
        <div className="mt-6">
          <PropertySearch initialCity={cityRecord.name} compact />
        </div>
      </div>

      {/* Localities */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-[#142238]">
          Localities in {cityRecord.name}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cityRecord.localities.map((loc) => {
            const count = properties.filter((p) => p.localitySlug === loc.slug).length;
            return (
              <Link
                key={loc.slug}
                href={`/locations/${cityRecord.slug}/${loc.slug}`}
                className="group rounded-xl border border-[#E1E7EF] bg-white p-4 transition-colors hover:border-[#246BFD]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#142238] group-hover:text-[#246BFD]">
                    {loc.name}
                  </h3>
                  {loc.isGidc && <span className="text-[11px] font-semibold text-[#9A6700]">GIDC</span>}
                </div>
                <p className="mt-1 text-xs text-[#667386] line-clamp-2">{loc.description}</p>
                <p className="mt-2.5 text-xs font-semibold text-[#263445] tabular-nums">
                  {count > 0 ? `${count} sample ${count === 1 ? 'listing' : 'listings'}` : 'Browse locality'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* City Inventory */}
      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#142238]">
              Sample listings in {cityRecord.name}
            </h2>
            <p className="mt-1 text-sm text-[#667386] tabular-nums">
              {properties.length} demo {properties.length === 1 ? 'listing' : 'listings'} available in sample dataset.
            </p>
          </div>
          {properties.length > 0 && (
            <Link
              href={`/properties?city=${cityRecord.slug}`}
              className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6]"
            >
              Filter {cityRecord.name} listings
            </Link>
          )}
        </div>

        {properties.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-10 text-center">
            <h3 className="text-base font-bold text-[#142238]">
              No sample listings seeded for {cityRecord.name} yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#667386]">
              Explore Vadodara, Ahmedabad, Surat, Rajkot, Gandhinagar, or submit a property enquiry.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/locations/vadodara"
                className="rounded-lg bg-[#246BFD] px-4 py-2 text-sm font-semibold text-white"
              >
                Explore Vadodara
              </Link>
              <Link
                href="/sell"
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#142238]"
              >
                Submit Enquiry
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      {/* Illustrative Market Snapshot */}
      {insight && (
        <section className="mt-12 space-y-6">
          <PriceTrendChart insight={insight} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[#E1E7EF] bg-white p-5">
              <h3 className="text-sm font-bold text-[#142238]">Indicative ranges (demo)</h3>
              <dl className="mt-3 space-y-2 text-xs">
                {insight.indicativeRanges.map((r) => (
                  <div key={r.label} className="flex justify-between gap-2 border-b border-[#EEF2F7] pb-2">
                    <dt className="text-[#667386]">{r.label}</dt>
                    <dd className="font-semibold text-[#142238] tabular-nums text-right">{r.range}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-xl border border-[#E1E7EF] bg-white p-5">
              <h3 className="text-sm font-bold text-[#142238]">Connectivity notes</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#667386]">
                {insight.connectivity.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[#E1E7EF] bg-white p-5">
              <h3 className="text-sm font-bold text-[#142238]">Buyer considerations</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#667386]">
                {insight.considerations.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Other Gujarat cities */}
      <section className="mt-12 border-t border-[#E1E7EF] pt-8">
        <h2 className="text-lg font-bold text-[#142238] mb-4">Other Gujarat cities</h2>
        <div className="flex flex-wrap gap-2.5">
          {otherCities.map((c) => (
            <Link
              key={c.slug}
              href={`/locations/${c.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E1E7EF] bg-white px-4 py-2 text-sm font-medium text-[#142238] hover:border-[#246BFD] hover:text-[#246BFD]"
            >
              <span>{c.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
