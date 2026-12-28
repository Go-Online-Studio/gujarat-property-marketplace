import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Compass,
  GitCompareArrows,
  IndianRupee,
  Receipt,
  Ruler,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Property Tools & Calculators',
  description:
    'EMI, affordability, price per sq.ft., Gujarat area converter, rental yield, rent vs buy, and purchase cost calculators.',
};

const TOOLS = [
  { href: '/tools/emi-calculator', title: 'Home Loan EMI Calculator', desc: 'Reducing-balance monthly EMI with principal vs interest chart.', icon: Calculator },
  { href: '/tools/affordability-calculator', title: 'Home Affordability Calculator', desc: 'Estimate indicative property budget based on household income & EMIs.', icon: Compass },
  { href: '/tools/price-per-sqft', title: 'Price per sq.ft. Calculator', desc: 'Compute rate per sq.ft. while keeping carpet, built-up & plot areas distinct.', icon: IndianRupee },
  { href: '/tools/area-converter', title: 'Gujarat Area Converter', desc: 'Convert sq.ft., sq.yd., sq.m., Guntha, Acre, and configurable Bigha/Vigha.', icon: Ruler },
  { href: '/tools/rental-yield', title: 'Rental Yield Calculator', desc: 'Calculate gross and net annual rental yields with editable expenses.', icon: TrendingUp },
  { href: '/tools/rent-vs-buy', title: 'Rent vs Buy Calculator', desc: 'Multi-year transparent comparison of cumulative rent vs ownership equity.', icon: Scale },
  { href: '/tools/purchase-cost', title: 'Purchase Cost Estimator', desc: 'Estimate total upfront funds with editable stamp-duty & registration assumptions.', icon: Receipt },
  { href: '/compare', title: 'Compare Properties', desc: 'Compare up to 4 saved properties side-by-side with category-aware rows.', icon: GitCompareArrows },
];

export default function ToolsHubPage() {
  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Property Tools' }]} />

      <div className="mt-2 border-b border-[#E1E7EF] pb-6">
        <p className="text-xs font-semibold text-[#246BFD]">Planning utilities</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Property tools & calculators
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#667386]">
          All calculators run locally in your browser using Indian INR formatting and explicit,
          editable assumptions. Outputs are illustrative estimates — never lender quotes or legal advice.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between rounded-2xl border border-[#E1E7EF] bg-white p-5 transition-all hover:border-[#246BFD] hover:shadow-[0_10px_24px_rgba(20,34,56,0.06)]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#246BFD]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[#142238] group-hover:text-[#246BFD]">
                  {tool.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#667386]">{tool.desc}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#246BFD]">
                Open tool <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
