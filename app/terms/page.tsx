import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Terms of Use (Draft)',
  description: 'Editable draft terms of use for the Kshetra frontend prototype.',
};

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Terms (Draft)' }]} />
      <article className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-10 space-y-5 text-sm leading-relaxed text-[#263445]">
        <div className="rounded-xl border border-[#F0D59B] bg-[#FEF6E4] p-4 text-xs font-medium text-[#7A5000]">
          Developer draft notice: These terms are editable draft copy and must be reviewed and replaced by legal counsel before live commercial use.
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Terms of Use (Draft)
        </h1>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">1. Illustrative prototype inventory</h2>
          <p>
            All properties, projects, locality trends, and pricing ranges displayed in this phase are sample fixtures intended solely to demonstrate user interface behaviour. Nothing displayed constitutes a binding offer for sale, lease, or rent.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">2. Independent verification required</h2>
          <p>
            Users must independently verify property ownership, title clarity, NA/BU permissions, area measurements, GIDC/GPCB clearances, and applicable GujRERA registration disclosures with qualified legal advisors and official Gujarat government authorities.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">3. Calculator estimates</h2>
          <p>
            Financial calculators (EMI, affordability, rental yield, rent vs buy, purchase cost) and area converters provide indicative estimates based on user-supplied assumptions and do not constitute financial, tax, or lending advice.
          </p>
        </section>
      </article>
    </div>
  );
}
