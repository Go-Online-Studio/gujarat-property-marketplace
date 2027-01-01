'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  ConstructionStatus,
  FurnishingStatus,
  PostedByType,
  PropertyCategory,
  PropertySubtype,
  TenantPreference,
  TransactionIntent,
} from '@/types/property';
import type { SearchFilters, SortOption } from '@/types/search';
import {
  getAllCities,
  getCityBySlug,
  getLocalityBySlug,
  searchProperties,
} from '@/lib/data/repositories';
import {
  buildSearchHeading,
  buildSearchParams,
  CONSTRUCTION_STATUS_LABELS,
  parseSearchParams,
} from '@/lib/search/search-engine';
import { formatIndianShort } from '@/lib/format/currency';
import { SUBTYPE_OPTIONS_BY_CATEGORY } from '@/components/search/PropertySearch';
import { PropertyCard } from '@/components/property/PropertyCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { MarketSafetyBanners } from '@/components/ui/MarketSafetyBanners';
import { TENANT_PREFERENCE_LABELS } from '@/lib/embeds/url-converters';
import { cn } from '@/lib/utils';

const ALL_CITIES = getAllCities();

export interface SearchResultsClientProps {
  /** Base route for updating URL query parameters (defaults to '/properties'). */
  basePath?: string;
  /** Default scope filters applied when absent from the URL query string (e.g. /buy, /rent, /commercial, /industrial). */
  defaultFilters?: Pick<Partial<SearchFilters>, 'intent' | 'category'>;
  /** Omit outer container, breadcrumbs, and safety banner when embedded inside a category landing hub. */
  embedded?: boolean;
  /** Optional section heading when embedded inside a hub that already renders an H1. */
  headingOverride?: string;
  /** Optional subheading override when embedded. */
  subheadingOverride?: string;
}

export function SearchResultsClient({
  basePath = '/properties',
  defaultFilters,
  embedded = false,
  headingOverride,
  subheadingOverride,
}: SearchResultsClientProps = {}) {
  const router = useRouter();
  const urlSearchParams = useSearchParams();
  const urlString = urlSearchParams.toString();
  const defaultIntent = defaultFilters?.intent;
  const defaultCategory = defaultFilters?.category;

  const filters = useMemo(() => {
    const parsed = parseSearchParams(new URLSearchParams(urlString));
    return {
      ...parsed,
      intent: parsed.intent ?? defaultIntent,
      category: parsed.category ?? defaultCategory,
    };
  }, [urlString, defaultIntent, defaultCategory]);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState(filters.query ?? '');
  const [prevQuery, setPrevQuery] = useState(filters.query ?? '');

  if ((filters.query ?? '') !== prevQuery) {
    setPrevQuery(filters.query ?? '');
    setSearchDraft(filters.query ?? '');
  }

  useEffect(() => {
    if (mobileSheetOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileSheetOpen(false);
      };
      document.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKey);
      };
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileSheetOpen]);

  const results = useMemo(() => searchProperties(filters), [filters]);
  const selectedCity = filters.city ? getCityBySlug(filters.city) : undefined;
  const selectedLocality =
    filters.city && filters.locality
      ? getLocalityBySlug(filters.city, filters.locality)
      : undefined;

  const heading = buildSearchHeading(
    filters,
    selectedCity?.name,
    selectedLocality?.name
  );

  const applyFilters = (patch: Partial<SearchFilters>, resetPage = true) => {
    const next: SearchFilters = {
      ...filters,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? filters.page),
    };

    const intentScopeBroken =
      defaultIntent !== undefined &&
      Object.prototype.hasOwnProperty.call(patch, 'intent') &&
      next.intent !== defaultIntent;
    const categoryScopeBroken =
      defaultCategory !== undefined &&
      Object.prototype.hasOwnProperty.call(patch, 'category') &&
      next.category !== defaultCategory;

    if (intentScopeBroken || categoryScopeBroken) {
      const qs = buildSearchParams(next).toString();
      router.push(qs ? `/properties?${qs}` : '/properties', { scroll: false });
      return;
    }

    const paramsForUrl: Partial<SearchFilters> = { ...next };
    if (defaultIntent !== undefined && paramsForUrl.intent === defaultIntent) {
      delete paramsForUrl.intent;
    }
    if (defaultCategory !== undefined && paramsForUrl.category === defaultCategory) {
      delete paramsForUrl.category;
    }

    const qs = buildSearchParams(paramsForUrl).toString();
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
  };

  const toggleArrayValue = <T,>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];

  const activeCategory: PropertyCategory | undefined = filters.category;
  const subtypeList = activeCategory
    ? SUBTYPE_OPTIONS_BY_CATEGORY[activeCategory]
    : [
        ...SUBTYPE_OPTIONS_BY_CATEGORY.residential.slice(0, 4),
        ...SUBTYPE_OPTIONS_BY_CATEGORY.commercial.slice(0, 3),
        ...SUBTYPE_OPTIONS_BY_CATEGORY.industrial.slice(0, 3),
        ...SUBTYPE_OPTIONS_BY_CATEGORY.land.slice(0, 2),
      ];

  // Build active removable filter chips
  const activeChips: { id: string; label: string; onRemove: () => void }[] = [];
  if (filters.intent) {
    activeChips.push({
      id: 'intent',
      label: `Intent: ${filters.intent === 'buy' ? 'Buy' : filters.intent === 'rent' ? 'Rent' : 'Lease'}`,
      onRemove: () => applyFilters({ intent: undefined }),
    });
  }
  if (filters.category) {
    activeChips.push({
      id: 'category',
      label: `Category: ${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}`,
      onRemove: () =>
        applyFilters({
          category: undefined,
          subtypes: [],
          bhk: [],
          gidcOnly: false,
        }),
    });
  }
  if (selectedCity) {
    activeChips.push({
      id: 'city',
      label: `City: ${selectedCity.name}`,
      onRemove: () => applyFilters({ city: undefined, locality: undefined }),
    });
  }
  if (selectedLocality) {
    activeChips.push({
      id: 'locality',
      label: `Locality: ${selectedLocality.name}`,
      onRemove: () => applyFilters({ locality: undefined }),
    });
  }
  if (filters.query) {
    activeChips.push({
      id: 'query',
      label: `"${filters.query}"`,
      onRemove: () => applyFilters({ query: undefined }),
    });
  }
  filters.subtypes.forEach((st) => {
    const label = subtypeList.find((o) => o.value === st)?.label ?? st;
    activeChips.push({
      id: `st-${st}`,
      label,
      onRemove: () => applyFilters({ subtypes: filters.subtypes.filter((s) => s !== st) }),
    });
  });
  filters.bhk.forEach((b) => {
    activeChips.push({
      id: `bhk-${b}`,
      label: `${b >= 4 ? '4+' : b} BHK`,
      onRemove: () => applyFilters({ bhk: filters.bhk.filter((x) => x !== b) }),
    });
  });
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const minStr = filters.minPrice !== undefined ? formatIndianShort(filters.minPrice, true) : 'Any';
    const maxStr = filters.maxPrice !== undefined ? formatIndianShort(filters.maxPrice, true) : 'Any';
    activeChips.push({
      id: 'price',
      label: `Budget: ${minStr} – ${maxStr}`,
      onRemove: () => applyFilters({ minPrice: undefined, maxPrice: undefined }),
    });
  }
  filters.constructionStatuses.forEach((st) => {
    activeChips.push({
      id: `cs-${st}`,
      label: CONSTRUCTION_STATUS_LABELS[st] ?? st.replace(/-/g, ' '),
      onRemove: () =>
        applyFilters({ constructionStatuses: filters.constructionStatuses.filter((x) => x !== st) }),
    });
  });
  filters.furnishing.forEach((f) => {
    activeChips.push({
      id: `fn-${f}`,
      label: f.replace(/-/g, ' '),
      onRemove: () => applyFilters({ furnishing: filters.furnishing.filter((x) => x !== f) }),
    });
  });
  filters.postedBy.forEach((pb) => {
    activeChips.push({
      id: `pb-${pb}`,
      label: `Posted by ${pb}`,
      onRemove: () => applyFilters({ postedBy: filters.postedBy.filter((x) => x !== pb) }),
    });
  });
  if (filters.gidcOnly) {
    activeChips.push({
      id: 'gidc',
      label: 'GIDC Estates Only',
      onRemove: () => applyFilters({ gidcOnly: false }),
    });
  }
  if (filters.zeroBrokerageOnly) {
    activeChips.push({
      id: 'zeroBrokerage',
      label: 'Zero Brokerage',
      onRemove: () => applyFilters({ zeroBrokerageOnly: false }),
    });
  }
  filters.tenantPreferences.forEach((tp) => {
    activeChips.push({
      id: `tp-${tp}`,
      label: TENANT_PREFERENCE_LABELS[tp],
      onRemove: () =>
        applyFilters({
          tenantPreferences: filters.tenantPreferences.filter((x) => x !== tp),
        }),
    });
  });

  const clearAll = () => {
    router.push(basePath, { scroll: false });
  };

  const hasExtraFilters = activeChips.some(
    (c) =>
      !(defaultIntent !== undefined && c.id === 'intent') &&
      !(defaultCategory !== undefined && c.id === 'category')
  );

  const isRentMode = filters.intent === 'rent' || filters.intent === 'lease';

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Keyword search */}
      <div>
        <label htmlFor="keyword-filter" className="block text-xs font-semibold text-[#142238] mb-2">
          Keyword or landmark
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({ query: searchDraft.trim() || undefined });
          }}
          className="flex gap-1.5"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
            <input
              id="keyword-filter"
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Gotri, GIDC, office..."
              className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#142238] px-3 text-xs font-semibold text-white hover:bg-[#246BFD] shrink-0"
          >
            Go
          </button>
        </form>
      </div>

      {/* Transaction Intent */}
      <div>
        <p className="text-xs font-semibold text-[#142238] mb-2">Transaction intent</p>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ['buy', 'Buy'],
              ['rent', 'Rent'],
              ['lease', 'Lease'],
            ] as [TransactionIntent, string][]
          ).map(([val, label]) => {
            const active = filters.intent === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => applyFilters({ intent: active ? undefined : val, minPrice: undefined, maxPrice: undefined })}
                className={cn(
                  'rounded-lg border py-2 text-xs font-semibold transition-colors',
                  active
                    ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                    : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div>
        <p className="text-xs font-semibold text-[#142238] mb-2">Category</p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ['residential', 'Residential'],
              ['commercial', 'Commercial'],
              ['industrial', 'Industrial'],
              ['land', 'Plots / Land'],
            ] as [PropertyCategory, string][]
          ).map(([val, label]) => {
            const active = filters.category === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() =>
                  applyFilters({
                    category: active ? undefined : val,
                    subtypes: [],
                    bhk: val === 'residential' ? filters.bhk : [],
                    gidcOnly: val === 'industrial' || val === 'land' ? filters.gidcOnly : false,
                  })
                }
                className={cn(
                  'rounded-lg border py-2 text-xs font-semibold transition-colors',
                  active
                    ? 'border-[#142238] bg-[#142238] text-white'
                    : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* City & Locality */}
      <div className="space-y-3">
        <div>
          <label htmlFor="city-select" className="block text-xs font-semibold text-[#142238] mb-1.5">
            City
          </label>
          <select
            id="city-select"
            value={filters.city ?? ''}
            onChange={(e) =>
              applyFilters({
                city: e.target.value || undefined,
                locality: undefined,
              })
            }
            className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
          >
            <option value="">All Gujarat Cities</option>
            {ALL_CITIES.map((city) => (
              <option key={city.slug} value={city.slug}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        {selectedCity && selectedCity.localities.length > 0 && (
          <div>
            <label htmlFor="locality-select" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Locality in {selectedCity.name}
            </label>
            <select
              id="locality-select"
              value={filters.locality ?? ''}
              onChange={(e) => applyFilters({ locality: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
            >
              <option value="">All Localities</option>
              {selectedCity.localities.map((loc) => (
                <option key={loc.slug} value={loc.slug}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Budget range */}
      <div>
        <p className="text-xs font-semibold text-[#142238] mb-2">
          {isRentMode ? 'Monthly rent range' : 'Budget range (INR)'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Minimum budget"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              applyFilters({ minPrice: e.target.value ? Number(e.target.value) : undefined })
            }
            className="h-9 w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white pl-2.5 pr-6 text-xs text-[#142238] focus:border-[#246BFD] focus:outline-none"
          >
            <option value="">Min</option>
            {(isRentMode
              ? [10000, 20000, 30000, 50000, 100000, 200000]
              : [2500000, 5000000, 7500000, 10000000, 20000000, 40000000]
            ).map((v) => (
              <option key={v} value={v}>
                {formatIndianShort(v, true)}
              </option>
            ))}
          </select>
          <select
            aria-label="Maximum budget"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              applyFilters({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
            }
            className="h-9 w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white pl-2.5 pr-6 text-xs text-[#142238] focus:border-[#246BFD] focus:outline-none"
          >
            <option value="">Max</option>
            {(isRentMode
              ? [25000, 40000, 75000, 150000, 300000, 500000]
              : [5000000, 10000000, 15000000, 25000000, 40000000, 60000000]
            ).map((v) => (
              <option key={v} value={v}>
                {formatIndianShort(v, true)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BHK (only when NOT commercial/industrial/land) */}
      {(!activeCategory || activeCategory === 'residential') && (
        <div>
          <p className="text-xs font-semibold text-[#142238] mb-2">Bedroom / BHK</p>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4].map((num) => {
              const active = filters.bhk.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => applyFilters({ bhk: toggleArrayValue(filters.bhk, num) })}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                    active
                      ? 'border-[#246BFD] bg-[#246BFD] text-white'
                      : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
                  )}
                >
                  {num >= 4 ? '4+' : num} BHK
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Property Subtypes */}
      <div>
        <p className="text-xs font-semibold text-[#142238] mb-2">Property subtype</p>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {subtypeList.map((opt) => {
            const checked = filters.subtypes.includes(opt.value as PropertySubtype);
            return (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-[#263445] hover:text-[#142238]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    applyFilters({
                      subtypes: toggleArrayValue(filters.subtypes, opt.value as PropertySubtype),
                    })
                  }
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Industrial GIDC filter */}
      {(activeCategory === 'industrial' || activeCategory === 'land') && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E1E7EF] bg-[#F5F7FA] px-3 py-2.5 text-sm font-medium text-[#142238]">
          <input
            type="checkbox"
            checked={Boolean(filters.gidcOnly)}
            onChange={() => applyFilters({ gidcOnly: !filters.gidcOnly })}
            className="h-4 w-4 rounded border-[#CBD5E1] text-[#1F2D3D]"
          />
          <span>GIDC Estates Only</span>
        </label>
      )}

      {/* Zero Brokerage filter */}
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#B9E2CE] bg-[#EAF7F1] px-3 py-2.5 text-xs font-bold text-[#0F5132]">
        <input
          type="checkbox"
          checked={Boolean(filters.zeroBrokerageOnly)}
          onChange={() => applyFilters({ zeroBrokerageOnly: !filters.zeroBrokerageOnly })}
          className="h-4 w-4 rounded border-[#0F5132] text-[#0F5132]"
        />
        <span>Zero Brokerage Only</span>
      </label>

      {/* Tenant Preference (Rent / PG) */}
      {(isRentMode || filters.subtypes.includes('pg')) && (
        <div>
          <p className="text-xs font-semibold text-[#142238] mb-2">Available for (Rent / PG)</p>
          <div className="flex flex-wrap gap-1.5">
            {(['boys-only', 'girls-only', 'family-only', 'students-only'] as TenantPreference[]).map((tp) => {
              const active = filters.tenantPreferences.includes(tp);
              return (
                <button
                  key={tp}
                  type="button"
                  onClick={() =>
                    applyFilters({
                      tenantPreferences: toggleArrayValue(filters.tenantPreferences, tp),
                    })
                  }
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors',
                    active
                      ? 'border-[#142238] bg-[#142238] text-white'
                      : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
                  )}
                >
                  {TENANT_PREFERENCE_LABELS[tp]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Construction status */}
      {(!activeCategory || activeCategory === 'residential' || activeCategory === 'commercial') && (
        <div>
          <p className="text-xs font-semibold text-[#142238] mb-2">Construction / status</p>
          <div className="space-y-1.5">
            {(
              [
                'ready-to-move',
                'under-construction',
                'new-booking',
                'resale',
              ] as ConstructionStatus[]
            ).map((val) => (
              <label key={val} className="flex cursor-pointer items-center gap-2 text-sm text-[#263445]">
                <input
                  type="checkbox"
                  checked={filters.constructionStatuses.includes(val)}
                  onChange={() =>
                    applyFilters({
                      constructionStatuses: toggleArrayValue(filters.constructionStatuses, val),
                    })
                  }
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
                />
                <span>{CONSTRUCTION_STATUS_LABELS[val]}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Furnishing */}
      {activeCategory !== 'industrial' && activeCategory !== 'land' && (
        <div>
          <p className="text-xs font-semibold text-[#142238] mb-2">Furnishing / fit-out</p>
          <div className="space-y-1.5">
            {(
              [
                ['furnished', 'Furnished'],
                ['semi-furnished', 'Semi-Furnished'],
                ['unfurnished', 'Unfurnished'],
                ['warm-shell', 'Warm Shell'],
                ['bare-shell', 'Bare Shell'],
              ] as [FurnishingStatus, string][]
            ).map(([val, label]) => (
              <label key={val} className="flex cursor-pointer items-center gap-2 text-sm text-[#263445]">
                <input
                  type="checkbox"
                  checked={filters.furnishing.includes(val)}
                  onChange={() =>
                    applyFilters({ furnishing: toggleArrayValue(filters.furnishing, val) })
                  }
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Posted By */}
      <div>
        <p className="text-xs font-semibold text-[#142238] mb-2">Posted by</p>
        <div className="space-y-1.5">
          {(
            [
              ['owner', 'Owner'],
              ['dealer', 'Dealer'],
            ] as [PostedByType, string][]
          ).map(([val, label]) => (
            <label key={val} className="flex cursor-pointer items-center gap-2 text-sm text-[#263445]">
              <input
                type="checkbox"
                checked={filters.postedBy.includes(val)}
                onChange={() =>
                  applyFilters({ postedBy: toggleArrayValue(filters.postedBy, val) })
                }
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {hasExtraFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="w-full rounded-lg border border-[#CBD5E1] py-2 text-xs font-semibold text-[#142238] hover:bg-[#F5F7FA]"
        >
          Reset all filters
        </button>
      )}
    </div>
  );

  const displayHeading = headingOverride ?? heading;
  const displaySubheading = subheadingOverride
    ? `${results.total} sample ${results.total === 1 ? 'listing' : 'listings'} found · ${subheadingOverride}`
    : `${results.total} sample ${results.total === 1 ? 'listing' : 'listings'} found · Illustrative demo data`;

  const bodyContent = (
    <>
      {!embedded && (
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Properties', href: '/properties' },
            ...(selectedCity ? [{ label: selectedCity.name, href: `/locations/${selectedCity.slug}` }] : []),
            ...(selectedLocality ? [{ label: selectedLocality.name }] : []),
          ]}
        />
      )}

      {/* Page Heading & Toolbar */}
      <div
        className={cn(
          'flex flex-col gap-4 border-b border-[#E1E7EF] pb-5 lg:flex-row lg:items-end lg:justify-between',
          !embedded && 'mt-2'
        )}
      >
        <div>
          {embedded ? (
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
              {displayHeading}
            </h2>
          ) : (
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
              {displayHeading}
            </h1>
          )}
          <p className="mt-1 text-sm text-[#667386] tabular-nums">
            {displaySubheading}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:flex-wrap">
          {/* Mobile filter button */}
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#142238] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeChips.length > 0 && (
              <span className="text-xs font-bold text-[#246BFD] tabular-nums">
                ({activeChips.length})
              </span>
            )}
          </button>

          {/* Sort select */}
          <div className="flex flex-1 min-w-0 sm:flex-none items-center gap-2">
            <label htmlFor="sort-select" className="hidden sm:inline text-xs font-semibold text-[#667386] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={filters.sort}
              onChange={(e) => applyFilters({ sort: e.target.value as SortOption })}
              className="h-10 w-full min-w-0 sm:w-auto rounded-lg border border-[#CBD5E1] bg-white pl-3 pr-8 text-sm font-medium text-[#142238] focus:border-[#246BFD] focus:outline-none truncate"
            >
              <option value="recommended">Recommended (Featured first)</option>
              <option value="newest">Newest updated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="area-asc">Area: Low to High</option>
              <option value="area-desc">Area: High to Low</option>
            </select>
          </div>

          {/* Grid / List Toggle */}
          <div className="hidden sm:inline-flex rounded-lg border border-[#E1E7EF] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                viewMode === 'grid' ? 'bg-[#142238] text-white' : 'text-[#667386] hover:text-[#142238]'
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                viewMode === 'list' ? 'bg-[#142238] text-white' : 'text-[#667386] hover:text-[#142238]'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7D9FF] bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#1857D6] hover:bg-[#DCE9FF] transition-colors capitalize"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {hasExtraFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="px-2 py-1 text-xs font-semibold text-[#667386] hover:text-[#142238] underline underline-offset-2"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* Main Split: Sidebar + Results */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Search filters"
          className="hidden lg:block lg:col-span-3 sticky top-20 rounded-xl border border-[#E1E7EF] bg-white p-5 max-h-[calc(100vh-6rem)] overflow-y-auto"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[#EEF2F7] pb-3">
            <h2 className="text-sm font-bold text-[#142238]">Filters</h2>
            {hasExtraFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-[#246BFD] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          {renderFilterControls()}
        </aside>

        {/* Results Grid / List */}
        <div className="lg:col-span-9 min-w-0">
          {results.pageItems.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E7EF] bg-white px-6 py-14 text-center">
              <h2 className="text-lg font-bold text-[#142238]">
                No sample properties match your current filters
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#667386]">
                Try widening your budget range, clearing a locality filter, or browsing another
                category across Gujarat.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-lg bg-[#246BFD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1857D6]"
                >
                  Clear all filters
                </button>
                <Link
                  href="/locations"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA]"
                >
                  Explore Gujarat cities
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  viewMode === 'list'
                    ? 'flex flex-col gap-4'
                    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'
                )}
              >
                {results.pageItems.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    variant={viewMode}
                  />
                ))}
              </div>

              {/* Pagination */}
              {results.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => applyFilters({ page: filters.page - 1 }, false)}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: results.totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={pageNum === filters.page ? 'page' : undefined}
                      onClick={() => applyFilters({ page: pageNum }, false)}
                      className={cn(
                        'h-10 w-10 rounded-lg border text-sm font-semibold tabular-nums transition-colors',
                        pageNum === filters.page
                          ? 'border-[#142238] bg-[#142238] text-white'
                          : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
                      )}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={filters.page >= results.totalPages}
                    onClick={() => applyFilters({ page: filters.page + 1 }, false)}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA] disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Full-Height Filter Sheet */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter properties"
        >
          <div
            className="absolute inset-0 bg-[#142238]/45"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 top-12 flex flex-col rounded-t-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E1E7EF] px-5 py-4">
              <h2 className="text-base font-bold text-[#142238]">
                Filters {activeChips.length > 0 ? `(${activeChips.length})` : ''}
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E7EF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {renderFilterControls()}
            </div>
            <div className="flex items-center gap-3 border-t border-[#E1E7EF] p-4 bg-white">
              <button
                type="button"
                onClick={() => {
                  clearAll();
                  setMobileSheetOpen(false);
                }}
                className="h-11 flex-1 rounded-lg border border-[#CBD5E1] text-sm font-semibold text-[#142238]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="h-11 flex-[2] rounded-lg bg-[#246BFD] text-sm font-semibold text-white tabular-nums"
              >
                Show {results.total} {results.total === 1 ? 'listing' : 'listings'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) {
    return <section aria-label={displayHeading}>{bodyContent}</section>;
  }

  return (
    <>
      <MarketSafetyBanners mode={isRentMode ? 'rent' : 'buy'} />
      <div className="container-page py-4 pb-16">{bodyContent}</div>
    </>
  );
}
