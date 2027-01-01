import React from 'react';
import type { Metadata } from 'next';
import { CategoryLandingView } from '@/components/category/CategoryLandingView';

export const metadata: Metadata = {
  title: 'Commercial Property in Gujarat',
  description:
    'Discover offices, retail shops, glass-front showrooms, and standalone commercial buildings across Vadodara, Ahmedabad, Surat, and GIFT City.',
};

export default function CommercialPage() {
  return (
    <CategoryLandingView
      breadcrumbLabel="Commercial"
      eyebrow="Commercial real estate"
      title="Grade-A offices, showrooms & retail spaces"
      subtitle="Evaluate usable area, road frontage, floor plate, washrooms, fit-out condition, and power backup without residential clutter."
      heroImage="/images/commercial-office.jpg"
      searchTab="commercial"
      basePath="/commercial"
      defaultFilters={{ category: 'commercial' }}
      theme="commercial"
      quickLinks={[
        { label: 'Office Spaces', subtitle: 'Fitted & warm-shell suites', href: '/properties?category=commercial&type=office' },
        { label: 'Retail Shops', subtitle: 'Neighbourhood high streets', href: '/properties?category=commercial&type=shop' },
        { label: 'Showrooms', subtitle: 'Double-height main-road frontage', href: '/properties?category=commercial&type=showroom' },
        { label: 'Commercial Buildings', subtitle: 'Standalone occupier blocks', href: '/properties?category=commercial&type=commercial-building' },
      ]}
      propertiesHeading="Commercial properties across Gujarat"
      propertiesSubheading="Illustrative demo data"
    />
  );
}
