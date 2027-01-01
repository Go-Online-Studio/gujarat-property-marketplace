import React from 'react';
import type { Metadata } from 'next';
import { CategoryLandingView } from '@/components/category/CategoryLandingView';
import { MarketSafetyBanners } from '@/components/ui/MarketSafetyBanners';

export const metadata: Metadata = {
  title: 'Rent & Lease Property in Gujarat',
  description:
    'Find furnished apartments, PG & student rooms, row houses, studio flats, commercial offices, and industrial warehouses for rent or lease in Gujarat.',
};

export default function RentPage() {
  return (
    <>
      <MarketSafetyBanners mode="rent" forceStrip />
      <CategoryLandingView
        breadcrumbLabel="Rent & Lease"
        eyebrow="Rentals, PGs & commercial leases"
        title="Furnished homes, student PGs, offices & warehouses"
        subtitle="See monthly rent or per-bed rate, security deposit, furnishing, zero-brokerage tag, and available-from dates clearly upfront."
        heroImage="/images/apartment-living.jpg"
        searchTab="rent"
        basePath="/rent"
        defaultFilters={{ intent: 'rent' }}
        quickLinks={[
          { label: 'Boys & Girls PG', subtitle: 'Student rooms & shared stays', href: '/properties?intent=rent&category=residential&type=pg' },
          { label: 'Zero-Brokerage Rentals', subtitle: 'Direct owner demo listings', href: '/properties?intent=rent&zeroBrokerage=true' },
          { label: 'Furnished Homes', subtitle: 'Move-in ready apartments', href: '/properties?intent=rent&category=residential&furnishing=furnished' },
          { label: 'Offices & Warehouses', subtitle: 'Commercial & GIDC leases', href: '/properties?intent=lease&category=industrial' },
        ]}
        propertiesHeading="Rental, PG & lease listings"
        propertiesSubheading="Illustrative demo data"
        bottomGuide={{
          title: 'Rental & student safety checklist',
          points: [
            { heading: 'Never pay before visiting', text: 'Do not send advance token, QR scan deposit, or gate-pass fees before inspecting the flat or PG room personally.' },
            { heading: 'Review deposit & lock-in', text: 'Clarify security deposit refund terms, notice period, and included meals/utilities in a written agreement.' },
            { heading: 'Compare rent vs buy', text: 'Use our Rent vs Buy tool to evaluate multi-year cost assumptions honestly.' },
          ],
        }}
      />
    </>
  );
}
