import React from 'react';
import type { Metadata } from 'next';
import { CategoryLandingView } from '@/components/category/CategoryLandingView';

export const metadata: Metadata = {
  title: 'Industrial Property & GIDC Estates in Gujarat',
  description:
    'Search warehouses, factories, godowns, clear-span industrial sheds, and GIDC plots across Makarpura, Changodar, Ankleshwar, and Metoda.',
};

export default function IndustrialPage() {
  return (
    <CategoryLandingView
      breadcrumbLabel="Industrial"
      eyebrow="Industrial & Logistics Desk"
      title="Factories, warehouses, sheds & GIDC plots"
      subtitle="Built for manufacturing and logistics teams — filter by GIDC status, clear eaves height, power capacity, loading bays, and heavy truck access."
      heroImage="/images/industrial-warehouse.jpg"
      searchTab="industrial"
      basePath="/industrial"
      defaultFilters={{ category: 'industrial' }}
      theme="industrial"
      quickLinks={[
        { label: 'Industrial Sheds', subtitle: 'Clear-span engineering bays', href: '/properties?category=industrial&type=industrial-shed' },
        { label: 'Warehouses', subtitle: 'Dock-level 3PL & storage', href: '/properties?category=industrial&type=warehouse' },
        { label: 'Factories', subtitle: 'Production & admin premises', href: '/properties?category=industrial&type=factory' },
        { label: 'GIDC Estates Only', subtitle: 'Makarpura, Changodar, Ankleshwar', href: '/properties?category=industrial&gidc=true' },
      ]}
      propertiesHeading="Industrial & warehouse listings"
      propertiesSubheading="Illustrative demo data"
      bottomGuide={{
        title: 'Industrial due-diligence reminder',
        points: [
          { heading: 'GIDC vs Non-GIDC', text: 'An estate address does not automatically confirm transfer eligibility, water quota, or operational clearances.' },
          { heading: 'Power & floor specs', text: 'Advertiser-stated HP/kW load, crane rail capacity, and floor loading should be verified during site inspection.' },
          { heading: 'Road & container access', text: 'Confirm approach road width, turning radius, and dock heights for multi-axle freight vehicles.' },
        ],
      }}
    />
  );
}
