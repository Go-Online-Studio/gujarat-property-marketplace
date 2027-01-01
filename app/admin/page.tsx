import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { AdminConsoleClient } from '@/components/admin/AdminConsoleClient';
import { getAllProperties } from '@/lib/data/repositories';

export const metadata: Metadata = {
  title: 'Main Admin Console',
  description:
    'Single Main Admin dashboard overseeing Buyers, Owners, Dealers, property listings, property-linked enquiries, and reported listings.',
};

export default function AdminPage() {
  const seedListings = getAllProperties();

  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Main Admin Console' },
        ]}
      />
      <div className="mt-2">
        <AdminConsoleClient seedListings={seedListings} />
      </div>
    </div>
  );
}
