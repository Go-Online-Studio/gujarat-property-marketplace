import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllCities,
  getCityBySlug,
  getLocalityBySlug,
  getPropertiesByLocality,
} from '@/lib/data/repositories';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PropertyCard } from '@/components/property/PropertyCard';

export function generateStaticParams() {
  const params: { city: string; locality: string }[] = [];
  for (const city of getAllCities()) {
    for (const loc of city.localities) {
      params.push({ city: city.slug, locality: loc.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; locality: string }>;
}): Promise<Metadata> {
  const { city, locality } = await params;
  const cityRec = getCityBySlug(city);
  const locRec = getLocalityBySlug(city, locality);
  if (!cityRec || !locRec) return { title: 'Locality Not Found' };
  return {
    title: `Properties in ${locRec.name}, ${cityRec.name}`,
    description: locRec.description,
  };
}

export default async function LocalityPage({
  params,
}: {
  params: Promise<{ city: string; locality: string }>;
}) {
  const { city, locality } = await params;
  const cityRecord = getCityBySlug(city);
  const locRecord = getLocalityBySlug(city, locality);
  if (!cityRecord || !locRecord) notFound();

  const properties = getPropertiesByLocality(cityRecord.slug, locRecord.slug);
  const nearbyLocalities = cityRecord.localities.filter((l) =>
    locRecord.nearbySlugs.includes(l.slug)
  );

  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Locations', href: '/locations' },
          { label: cityRecord.name, href: `/locations/${cityRecord.slug}` },
          { label: locRecord.name },
        ]}
      />

      <div className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#246BFD]">
          {locRecord.character}
          {locRecord.isGidc ? ' · GIDC Industrial Zone' : ''}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          {locRecord.name}, {cityRecord.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#667386]">
          {locRecord.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/properties?city=${cityRecord.slug}&locality=${locRecord.slug}`}
            className="rounded-lg bg-[#246BFD] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1857D6]"
          >
            Open filtered search for {locRecord.name}
          </Link>
          <Link
            href={`/locations/${cityRecord.slug}`}
            className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA]"
          >
            Back to {cityRecord.name}
          </Link>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-[#142238] mb-4">
          Sample listings in {locRecord.name} ({properties.length})
        </h2>
        {properties.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-10 text-center">
            <p className="text-base font-bold text-[#142238]">
              No sample listings are seeded in {locRecord.name} yet.
            </p>
            <p className="mt-1.5 text-sm text-[#667386]">
              Browse nearby {cityRecord.name} localities or view all {cityRecord.name} inventory.
            </p>
            <Link
              href={`/properties?city=${cityRecord.slug}`}
              className="mt-4 inline-block rounded-lg bg-[#246BFD] px-4 py-2 text-sm font-semibold text-white"
            >
              View all {cityRecord.name} listings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>

      {nearbyLocalities.length > 0 && (
        <section className="mt-12 border-t border-[#E1E7EF] pt-8">
          <h2 className="text-lg font-bold text-[#142238] mb-4">
            Related localities in {cityRecord.name}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {nearbyLocalities.map((nl) => (
              <Link
                key={nl.slug}
                href={`/locations/${cityRecord.slug}/${nl.slug}`}
                className="rounded-xl border border-[#E1E7EF] bg-white p-4 hover:border-[#246BFD]"
              >
                <p className="text-sm font-bold text-[#142238]">{nl.name}</p>
                <p className="mt-1 text-xs text-[#667386]">{nl.character}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
