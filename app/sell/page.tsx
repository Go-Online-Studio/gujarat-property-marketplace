import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SellPropertyForm } from '@/components/forms/SellPropertyForm';
import type { PropertyCategory } from '@/types/property';

export const metadata: Metadata = {
  title: 'Sell / Rent Property Enquiry',
  description:
    'Owner enquiry form to request assistance selling, renting out, or leasing residential, commercial, industrial, or land property in Gujarat.',
};

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const defaultIntent =
    sp.intent === 'rent' || sp.intent === 'lease' || sp.intent === 'sell' ? sp.intent : 'sell';
  const defaultCategory: PropertyCategory =
    sp.category === 'commercial' || sp.category === 'industrial' || sp.category === 'land'
      ? sp.category
      : 'residential';

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Owner Enquiry' }]} />

      <div className="mt-2 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#246BFD]">Owner enquiry only</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
              Sell, rent out, or lease your property
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#667386]">
              Share basic property details to initiate a listing discussion. In this frontend-only
              prototype, form submissions validate locally and do not publish listings or send messages.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#142238]">How this enquiry flow works</h2>
            <ol className="space-y-3 text-sm text-[#667386]">
              <li>
                <span className="font-bold text-[#142238]">01. Share property basics</span> — Category, locality, approximate area, and expected price or rent.
              </li>
              <li>
                <span className="font-bold text-[#142238]">02. Review in demo mode</span> — This prototype confirms local validation immediately with a demo reference code.
              </li>
              <li>
                <span className="font-bold text-[#142238]">03. Production readiness</span> — The form adapter is structured so a live API/CRM can be connected later without changing the UI.
              </li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
          <SellPropertyForm defaultIntent={defaultIntent} defaultCategory={defaultCategory} />
        </div>
      </div>
    </div>
  );
}
