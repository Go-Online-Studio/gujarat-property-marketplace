import React from 'react';
import type { Metadata } from 'next';
import { getAllProperties } from '@/lib/data/repositories';
import { CategoryLandingView } from '@/components/category/CategoryLandingView';

export const metadata: Metadata = {
  title: 'Rent & Lease Property in Gujarat',
  description:
    'Find furnished apartments, row houses, studio flats, commercial offices, and industrial warehouses for rent or lease in Gujarat.',
};

export default function RentPage() {
  const properties = getAllProperties()
    .filter((p) => p.intent === 'rent' || p.intent === 'lease')
    .slice(0, 9);

  return (
    <CategoryLandingView
      breadcrumbLabel="Rent & Lease"
      eyebrow="Rentals & commercial leases"
      title="Furnished homes, offices & warehouses for rent"
      subtitle="See monthly rent, security deposit, maintenance, furnishing, and available-from dates clearly upfront."
      heroImage="/images/apartment-living.jpg"
      searchTab="rent"
      quickLinks={[
        { label: 'Furnished Homes', subtitle: 'Move-in ready apartments', href: '/properties?intent=rent&category=residential&furnishing=furnished' },
        { label: 'Semi-Furnished Flats', subtitle: '2 & 3 BHK family options', href: '/properties?intent=rent&category=residential&furnishing=semi-furnished' },
        { label: 'Offices & Retail Rent', subtitle: 'Fitted & warm-shell suites', href: '/properties?intent=rent&category=commercial' },
        { label: 'Warehouses for Lease', subtitle: 'Logistics & GIDC sheds', href: '/properties?intent=lease&category=industrial' },
      ]}
      properties={properties}
      propertiesHeading="Rental & lease listings (demo)"
      propertiesSubheading="Sample monthly rental and commercial/industrial lease records across Gujarat cities."
      bottomGuide={{
        title: 'Rental checklist',
        points: [
          { heading: 'Confirm total monthly cost', text: 'Check whether society maintenance, utilities, and parking charges are excluded from asking rent.' },
          { heading: 'Review deposit & lock-in', text: 'Clarify security deposit refund terms, notice period, and annual escalation before signing.' },
          { heading: 'Compare rent vs buy', text: 'Use our Rent vs Buy tool to evaluate multi-year cost assumptions honestly.' },
        ],
      }}
    />
  );
}
