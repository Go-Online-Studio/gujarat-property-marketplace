import React from 'react';
import type { Metadata } from 'next';
import { CategoryLandingView } from '@/components/category/CategoryLandingView';
import { MarketSafetyBanners } from '@/components/ui/MarketSafetyBanners';

export const metadata: Metadata = {
  title: 'Buy Property in Gujarat',
  description:
    'Search apartments, independent houses, villas, commercial spaces, plots, and industrial sheds for sale across Gujarat.',
};

export default function BuyPage() {
  return (
    <>
      <MarketSafetyBanners mode="buy" forceStrip />
      <CategoryLandingView
        breadcrumbLabel="Buy"
        eyebrow="Buy across Gujarat"
        title="Homes, plots, offices & sheds for sale"
        subtitle="Compare carpet area, possession status, and indicative INR budgets across Vadodara, Ahmedabad, Surat, Rajkot, and Gandhinagar."
        heroImage="/images/hero-gujarat.jpg"
        searchTab="buy"
        basePath="/buy"
        defaultFilters={{ intent: 'buy' }}
        quickLinks={[
          { label: 'Apartments & Flats', subtitle: 'Ready & under-construction', href: '/properties?intent=buy&category=residential&type=apartment' },
          { label: 'Villas & Bungalows', subtitle: 'Independent homes & duplexes', href: '/properties?intent=buy&category=residential&type=villa,independent-house,duplex' },
          { label: 'Residential & NA Plots', subtitle: 'Build-ready land parcels', href: '/properties?intent=buy&category=land' },
          { label: 'Under Construction & New Launch', subtitle: 'Filter upcoming possession', href: '/properties?intent=buy&status=under-construction,new-booking' },
        ]}
        propertiesHeading="Properties for sale across Gujarat"
        propertiesSubheading="Illustrative demo data"
        bottomGuide={{
          title: 'Suggested buying journey',
          points: [
            { heading: 'Shortlist & compare', text: 'Save listings locally and compare carpet area, parking, and maintenance side-by-side.' },
            { heading: 'Check total outlay', text: 'Use our EMI and Purchase Cost calculators with editable stamp-duty and registration assumptions.' },
            { heading: 'Independently verify', text: 'Cross-check GujRERA registration, NA/BU permissions, and title extracts on official Gujarat portals.' },
          ],
        }}
      />
    </>
  );
}
