import React from 'react';
import type { Metadata } from 'next';
import { getFaqCategories } from '@/lib/data/repositories';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FaqAccordion } from '@/components/faq/FaqAccordion';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers on buying, renting, carpet vs super built-up areas, Gujarat 7/12 & NA documents, GujRERA basics, and demo prototype limitations.',
};

export default function FaqPage() {
  const categories = getFaqCategories();

  return (
    <div className="container-page max-w-4xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'FAQ' }]} />
      <div className="mt-2 mb-8 border-b border-[#E1E7EF] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Frequently asked questions
        </h1>
        <p className="mt-2 text-sm text-[#667386]">
          General guidance on Gujarat property discovery, measurements, regulatory basics, and how this frontend prototype behaves. Not personalised legal advice.
        </p>
      </div>
      <FaqAccordion categories={categories} />
    </div>
  );
}
