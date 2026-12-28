import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { cn } from '@/lib/utils';

const TOOL_LINKS = [
  { href: '/tools/emi-calculator', label: 'EMI Calculator' },
  { href: '/tools/affordability-calculator', label: 'Affordability' },
  { href: '/tools/price-per-sqft', label: 'Price / sq.ft.' },
  { href: '/tools/area-converter', label: 'Area Converter' },
  { href: '/tools/rental-yield', label: 'Rental Yield' },
  { href: '/tools/rent-vs-buy', label: 'Rent vs Buy' },
  { href: '/tools/purchase-cost', label: 'Purchase Cost' },
];

export function ToolShell({
  activeHref,
  title,
  description,
  children,
}: {
  activeHref: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Property Tools', href: '/tools' },
          { label: title },
        ]}
      />

      <div className="mt-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#667386]">{description}</p>
      </div>

      <nav
        aria-label="Property tools"
        className="mt-5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2"
      >
        {TOOL_LINKS.map((link) => {
          const active = activeHref === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
                active
                  ? 'border-[#142238] bg-[#142238] text-white'
                  : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-5">{children}</div>
    </div>
  );
}
