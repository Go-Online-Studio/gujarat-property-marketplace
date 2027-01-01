import React, { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SearchFilters, SearchTabKey } from '@/types/search';
import { PropertySearch } from '@/components/search/PropertySearch';
import { SearchResultsClient } from '@/components/search/SearchResultsClient';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';
import { cn } from '@/lib/utils';

interface CategoryLandingViewProps {
  breadcrumbLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroImage: string;
  searchTab: SearchTabKey;
  basePath: string;
  defaultFilters: Pick<Partial<SearchFilters>, 'intent' | 'category'>;
  theme?: 'default' | 'commercial' | 'industrial';
  quickLinks: { label: string; subtitle: string; href: string }[];
  propertiesHeading: string;
  propertiesSubheading: string;
  bottomGuide?: { title: string; points: { heading: string; text: string }[] };
}

export function CategoryLandingView({
  breadcrumbLabel,
  eyebrow,
  title,
  subtitle,
  heroImage,
  searchTab,
  basePath,
  defaultFilters,
  theme = 'default',
  quickLinks,
  propertiesHeading,
  propertiesSubheading,
  bottomGuide,
}: CategoryLandingViewProps) {
  const isIndustrial = theme === 'industrial';
  const isCommercial = theme === 'commercial';

  return (
    <div>
      <section
        className={cn(
          'relative border-b border-[#E1E7EF]',
          isIndustrial ? 'bg-[#17212C]' : isCommercial ? 'bg-[#0F1E33]' : 'bg-[#142238]'
        )}
      >
        <div className="absolute inset-0 overflow-hidden">
          <SafeImage src={heroImage} alt={title} priority className="opacity-28" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#142238]/82 via-[#142238]/76 to-[#142238]/94"
          />
        </div>

        <div className="relative container-page pb-12 pt-3">
          <div className="text-[#CBD5E1] [&_a]:text-[#CBD5E1] [&_a:hover]:text-white [&_span]:text-white">
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: breadcrumbLabel }]} />
          </div>

          <div className="mt-4 max-w-3xl">
            <p
              className={cn(
                'text-xs font-semibold tracking-wide',
                isIndustrial ? 'text-[#F0B27A]' : 'text-[#93B8FF]'
              )}
            >
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#D7E0EC] leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="mt-6">
            <PropertySearch initialTab={searchTab} />
          </div>
        </div>
      </section>

      <div className="container-page space-y-12 py-12">
        {/* Quick Subtype / Corridor Entry Points */}
        <section>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((ql) => (
              <Link
                key={ql.href + ql.label}
                href={ql.href}
                className="group flex items-center justify-between rounded-xl border border-[#E1E7EF] bg-white p-4 transition-colors hover:border-[#246BFD]"
              >
                <div className="min-w-0 pr-2">
                  <h2 className="text-sm font-bold text-[#142238] group-hover:text-[#246BFD] truncate">
                    {ql.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#667386] truncate">{ql.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#246BFD]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Shared Interactive Search, Filters, Sorting & Pagination */}
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="hidden h-96 rounded-xl border border-[#E1E7EF] bg-white lg:col-span-3 lg:block animate-pulse" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-9 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-80 rounded-xl border border-[#E1E7EF] bg-white animate-pulse" />
                ))}
              </div>
            </div>
          }
        >
          <SearchResultsClient
            basePath={basePath}
            defaultFilters={defaultFilters}
            embedded
            headingOverride={propertiesHeading}
            subheadingOverride={propertiesSubheading}
          />
        </Suspense>

        {/* Optional Buying/Industrial Checklist */}
        {bottomGuide && (
          <section className="rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#142238]">{bottomGuide.title}</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {bottomGuide.points.map((pt, idx) => (
                <div key={pt.heading}>
                  <p className="text-xs font-bold text-[#246BFD] tabular-nums">0{idx + 1}.</p>
                  <h3 className="mt-1 text-base font-bold text-[#142238]">{pt.heading}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#667386]">{pt.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
