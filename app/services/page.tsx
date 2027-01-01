import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Overview of property discovery, enquiry, comparison, and planning tools provided on Kshetra.',
};

const SERVICES = [
  {
    title: 'Residential buying & rental discovery',
    body: 'Search apartments, villas, duplexes, row houses, studios, and resale homes across Vadodara and major Gujarat cities with BHK, budget, furnishing, and posted-by filters.',
    href: '/buy',
  },
  {
    title: 'Commercial occupier search',
    body: 'Evaluate offices, retail shops, glass-front showrooms, and standalone buildings using usable area, floor plate, frontage, fit-out, and parking attributes.',
    href: '/commercial',
  },
  {
    title: 'Industrial & GIDC estate discovery',
    body: 'Shortlist manufacturing factories, PEB warehouses, storage godowns, and industrial sheds by GIDC status, clear height, power capacity, and heavy truck access.',
    href: '/industrial',
  },
  {
    title: 'Planning calculators & comparisons',
    body: 'Run EMI, affordability, price per sq.ft., Guntha/Vigha area conversion, rental yield, rent-vs-buy, and editable purchase cost estimates directly in the browser.',
    href: '/tools',
  },
  {
    title: 'Owner & dealer enquiries',
    body: 'Structured listing intake forms for owners and dealers, overseen alongside buyers inside the Main Admin console. This demo phase records submissions in session memory without publishing live listings.',
    href: '/sell',
  },
];

export default function ServicesPage() {
  return (
    <div className="container-page max-w-5xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Services' }]} />
      <div className="mt-2 border-b border-[#E1E7EF] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Platform services & capabilities
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#667386]">
          Focused discovery and planning utilities for Gujarat property transactions. Kshetra does
          not provide legal certification, title guarantees, or financial lending approvals.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {SERVICES.map((svc, idx) => (
          <div key={svc.title} className="rounded-2xl border border-[#E1E7EF] bg-white p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-[#246BFD] tabular-nums">0{idx + 1}.</p>
              <h2 className="mt-1.5 text-lg font-bold text-[#142238]">{svc.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#667386]">{svc.body}</p>
            </div>
            <Link href={svc.href} className="mt-5 inline-block text-sm font-semibold text-[#246BFD] hover:underline">
              Explore →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
