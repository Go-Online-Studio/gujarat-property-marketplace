'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  LocateFixed,
  Mic,
  Search,
  X,
} from 'lucide-react';
import type {
  ConstructionStatus,
  PostedByType,
  PropertyCategory,
  PropertySubtype,
  TransactionIntent,
} from '@/types/property';
import type { SearchTabKey } from '@/types/search';
import { getLocationSuggestions, type LocationSuggestion } from '@/lib/data/repositories';
import { buildSearchParams } from '@/lib/search/search-engine';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { cn } from '@/lib/utils';

export const SUBTYPE_OPTIONS_BY_CATEGORY: Record<
  PropertyCategory,
  { value: PropertySubtype; label: string }[]
> = {
  residential: [
    { value: 'apartment', label: 'Flat / Apartment' },
    { value: 'villa', label: 'Villa / Bungalow' },
    { value: 'independent-house', label: 'Independent House' },
    { value: 'row-house', label: 'Row House' },
    { value: 'duplex', label: 'Duplex' },
    { value: 'penthouse', label: 'Penthouse' },
    { value: 'studio', label: '1 RK / Studio' },
    { value: 'builder-floor', label: 'Builder Floor' },
  ],
  commercial: [
    { value: 'office', label: 'Office Space' },
    { value: 'shop', label: 'Retail Shop' },
    { value: 'showroom', label: 'Showroom' },
    { value: 'commercial-building', label: 'Commercial Building' },
    { value: 'commercial-plot', label: 'Commercial Plot' },
  ],
  industrial: [
    { value: 'factory', label: 'Factory' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'godown', label: 'Godown' },
    { value: 'industrial-shed', label: 'Industrial Shed' },
    { value: 'industrial-plot', label: 'Industrial Plot' },
  ],
  land: [
    { value: 'residential-plot', label: 'Residential Plot' },
    { value: 'commercial-plot', label: 'Commercial Plot' },
    { value: 'industrial-plot', label: 'Industrial Plot' },
    { value: 'farmhouse', label: 'Farmhouse / Land' },
  ],
};

const BUY_BUDGET_PRESETS = [
  { label: 'Any Budget', min: undefined, max: undefined },
  { label: 'Up to ₹50 L', min: undefined, max: 5000000 },
  { label: '₹50 L – ₹1 Cr', min: 5000000, max: 10000000 },
  { label: '₹1 Cr – ₹2 Cr', min: 10000000, max: 20000000 },
  { label: '₹2 Cr – ₹5 Cr', min: 20000000, max: 50000000 },
  { label: 'Above ₹5 Cr', min: 50000000, max: undefined },
];

const RENT_BUDGET_PRESETS = [
  { label: 'Any Rent', min: undefined, max: undefined },
  { label: 'Up to ₹25,000', min: undefined, max: 25000 },
  { label: '₹25k – ₹50k', min: 25000, max: 50000 },
  { label: '₹50k – ₹1.5 L', min: 50000, max: 150000 },
  { label: '₹1.5 L – ₹3 L', min: 150000, max: 300000 },
  { label: 'Above ₹3 L', min: 300000, max: undefined },
];

const TAB_CONFIG: {
  key: SearchTabKey;
  label: string;
  intent: TransactionIntent;
  category: PropertyCategory;
  placeholder: string;
}[] = [
  { key: 'buy', label: 'Buy', intent: 'buy', category: 'residential', placeholder: 'Search city, locality (e.g. Gotri, Ahmedabad)...' },
  { key: 'rent', label: 'Rent', intent: 'rent', category: 'residential', placeholder: 'Search rental locality or city...' },
  { key: 'projects', label: 'New Projects', intent: 'buy', category: 'residential', placeholder: 'Search new projects or Gujarat cities...' },
  { key: 'commercial', label: 'Commercial', intent: 'buy', category: 'commercial', placeholder: 'Search offices, showrooms, SG Highway...' },
  { key: 'industrial', label: 'Industrial', intent: 'buy', category: 'industrial', placeholder: 'Search GIDC estates, Makarpura, Changodar...' },
  { key: 'land', label: 'Plots / Land', intent: 'buy', category: 'land', placeholder: 'Search residential or industrial plots...' },
];

interface PropertySearchProps {
  initialTab?: SearchTabKey;
  initialCity?: string;
  compact?: boolean;
}

export function PropertySearch({
  initialTab = 'buy',
  initialCity = '',
  compact = false,
}: PropertySearchProps) {
  const router = useRouter();
  const { recordSearch, notify } = usePreferences();
  const rootRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<SearchTabKey>(initialTab);
  const [intent, setIntent] = useState<TransactionIntent>(
    TAB_CONFIG.find((t) => t.key === initialTab)?.intent ?? 'buy'
  );
  const [category, setCategory] = useState<PropertyCategory>(
    TAB_CONFIG.find((t) => t.key === initialTab)?.category ?? 'residential'
  );
  const [subtypes, setSubtypes] = useState<PropertySubtype[]>([]);
  const [inputText, setInputText] = useState(initialCity);
  const [selectedCity, setSelectedCity] = useState<string | undefined>(
    initialCity ? initialCity.toLowerCase() : undefined
  );
  const [selectedLocality, setSelectedLocality] = useState<string | undefined>(undefined);
  const [bhk, setBhk] = useState<number[]>([]);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [statuses, setStatuses] = useState<ConstructionStatus[]>([]);
  const [postedBy, setPostedBy] = useState<PostedByType[]>([]);
  const [gidcOnly, setGidcOnly] = useState(false);

  const [openPopover, setOpenPopover] = useState<
    null | 'type' | 'suggestions' | 'budget' | 'bhk' | 'status' | 'postedBy'
  >(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => {
    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    const supported = Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    queueMicrotask(() => setVoiceSupported(supported));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    const onPointer = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, []);

  const currentTabConfig = TAB_CONFIG.find((t) => t.key === activeTab) ?? TAB_CONFIG[0];
  const suggestions = useMemo(() => getLocationSuggestions(inputText, 8), [inputText]);
  const subtypeOptions = SUBTYPE_OPTIONS_BY_CATEGORY[category];
  const budgetPresets = intent === 'rent' || intent === 'lease' ? RENT_BUDGET_PRESETS : BUY_BUDGET_PRESETS;

  const handleTabChange = (tabKey: SearchTabKey) => {
    const cfg = TAB_CONFIG.find((t) => t.key === tabKey)!;
    setActiveTab(tabKey);
    setIntent(cfg.intent);
    setCategory(cfg.category);
    setSubtypes([]);
    setBhk([]);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setGidcOnly(false);
    setOpenPopover(null);
  };

  const toggleSubtype = (value: PropertySubtype) => {
    setSubtypes((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const toggleBhk = (num: number) => {
    setBhk((prev) => (prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]));
  };

  const toggleStatus = (val: ConstructionStatus) => {
    setStatuses((prev) => (prev.includes(val) ? prev.filter((s) => s !== val) : [...prev, val]));
  };

  const togglePostedBy = (val: PostedByType) => {
    setPostedBy((prev) => (prev.includes(val) ? prev.filter((p) => p !== val) : [...prev, val]));
  };

  const handleSuggestionPick = (s: LocationSuggestion) => {
    setInputText(s.label);
    setSelectedCity(s.citySlug);
    setSelectedLocality(s.localitySlug);
    setOpenPopover(null);
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      notify('Browser location is unavailable on this device. Please select a Gujarat city.', 'warning');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoLoading(false);
        setSelectedCity('vadodara');
        setSelectedLocality(undefined);
        setInputText('Vadodara');
        notify('Location permission received. Defaulted demo search to Vadodara (live reverse geocoding is disabled in this frontend demo).');
      },
      () => {
        setGeoLoading(false);
        notify('Location permission declined. Type any Gujarat city or locality manually.', 'warning');
      },
      { timeout: 6000 }
    );
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;
    try {
      const rec = new Rec();
      rec.lang = 'en-IN';
      rec.onresult = (e) => {
        const transcript = e.results[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setInputText(transcript);
          setSelectedCity(undefined);
          setSelectedLocality(undefined);
          setOpenPopover('suggestions');
        }
      };
      rec.onerror = () => notify('Voice input did not capture a query. Try typing instead.', 'warning');
      rec.start();
    } catch {
      notify('Voice input could not start on this browser.', 'warning');
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setOpenPopover(null);

    if (activeTab === 'projects') {
      const pParams = new URLSearchParams();
      if (selectedCity) pParams.set('city', selectedCity);
      if (inputText.trim() && !selectedCity) pParams.set('q', inputText.trim());
      const qs = pParams.toString();
      router.push(qs ? `/projects?${qs}` : '/projects');
      return;
    }

    const params = buildSearchParams({
      intent,
      category,
      subtypes,
      city: selectedCity,
      locality: selectedLocality,
      query: !selectedCity && inputText.trim() ? inputText.trim() : undefined,
      bhk: category === 'residential' ? bhk : [],
      minPrice,
      maxPrice,
      constructionStatuses: statuses,
      postedBy,
      gidcOnly: category === 'industrial' || category === 'land' ? gidcOnly : false,
    });
    const qs = params.toString();
    const labelParts = [
      currentTabConfig.label,
      selectedLocality || selectedCity || inputText.trim() || 'Gujarat',
      bhk.length > 0 ? `${bhk.join(',')} BHK` : '',
    ].filter(Boolean);
    recordSearch(labelParts.join(' · '), qs);
    router.push(qs ? `/properties?${qs}` : '/properties');
  };

  const activeBudgetLabel =
    budgetPresets.find((b) => b.min === minPrice && b.max === maxPrice)?.label ?? 'Budget';

  const typeLabel =
    subtypes.length === 0
      ? category === 'residential'
        ? 'All Residential'
        : category === 'commercial'
          ? 'All Commercial'
          : category === 'industrial'
            ? 'All Industrial'
            : 'All Plots & Land'
      : subtypes.length === 1
        ? subtypeOptions.find((o) => o.value === subtypes[0])?.label ?? '1 Type'
        : `${subtypes.length} Types`;

  return (
    <div
      ref={rootRef}
      className={cn(
        'w-full rounded-2xl border border-[#E1E7EF] bg-white shadow-[0_14px_40px_rgba(20,34,56,0.1)]',
        compact ? 'p-3 sm:p-4' : 'p-0'
      )}
    >
      {/* Intent Tabs */}
      <div className="relative">
        <div
          role="tablist"
          aria-label="Property search category"
          className={cn(
            'flex items-center overflow-x-auto no-scrollbar border-b border-[#E1E7EF] px-2 pr-8 sm:px-5 sm:pr-5',
            compact && 'mb-3 px-0'
          )}
        >
          {TAB_CONFIG.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.key)}
                className={cn(
                  'relative shrink-0 whitespace-nowrap px-3 sm:px-4 py-3.5 text-[13px] sm:text-sm font-semibold transition-colors',
                  active
                    ? 'text-[#246BFD]'
                    : 'text-[#667386] hover:text-[#142238]'
                )}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-t bg-[#246BFD]" />
                )}
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-tr-2xl bg-gradient-to-l from-white via-white/80 to-transparent sm:hidden"
        />
      </div>

      {/* Main Search Form */}
      <form onSubmit={handleSubmit} className={cn(compact ? 'space-y-3' : 'p-4 sm:p-5 space-y-3.5')}>
        <div className="flex flex-col md:flex-row md:items-stretch rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#246BFD] focus-within:ring-2 focus-within:ring-[#246BFD]/15">
          {/* Category / Property Type Selector */}
          {activeTab !== 'projects' && (
            <div className="relative md:w-[195px] shrink-0 border-b md:border-b-0 md:border-r border-[#E1E7EF]">
              <button
                type="button"
                aria-expanded={openPopover === 'type'}
                onClick={() => setOpenPopover(openPopover === 'type' ? null : 'type')}
                className="flex h-12 md:h-full w-full items-center justify-between gap-2 px-4 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA] rounded-t-xl md:rounded-tr-none md:rounded-l-xl transition-colors"
              >
                <span className="truncate">{typeLabel}</span>
                <ChevronDown
                  className={cn('h-4 w-4 shrink-0 text-[#667386] transition-transform', openPopover === 'type' && 'rotate-180')}
                />
              </button>

              {openPopover === 'type' && (
                <div className="absolute left-0 top-full z-40 mt-2 w-[min(92vw,420px)] rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#667386]">
                      Select {category} property types
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubtypes([])}
                      className="text-xs font-semibold text-[#246BFD] hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {subtypeOptions.map((opt) => {
                      const checked = subtypes.includes(opt.value);
                      return (
                        <label
                          key={opt.value}
                          className={cn(
                            'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors',
                            checked
                              ? 'border-[#246BFD] bg-[#EEF4FF] text-[#142238] font-medium'
                              : 'border-[#E1E7EF] text-[#263445] hover:bg-[#F5F7FA]'
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSubtype(opt.value)}
                            className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD] focus:ring-[#246BFD]"
                          />
                          <span className="truncate">{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setOpenPopover(null)}
                      className="rounded-lg bg-[#142238] px-4 py-2 text-xs font-semibold text-white hover:bg-[#246BFD]"
                    >
                      Apply Selection
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search Input & Autocomplete */}
          <div className="relative flex flex-1 items-center min-w-0">
            <Search className="ml-4 h-4 w-4 shrink-0 text-[#667386]" aria-hidden="true" />
            <input
              type="text"
              value={inputText}
              aria-label="Search Gujarat city, locality, or project"
              onFocus={() => setOpenPopover('suggestions')}
              onChange={(e) => {
                setInputText(e.target.value);
                setSelectedCity(undefined);
                setSelectedLocality(undefined);
                setOpenPopover('suggestions');
              }}
              placeholder={currentTabConfig.placeholder}
              className="h-12 md:h-13 w-full bg-transparent px-3 text-sm sm:text-[15px] text-[#142238] placeholder:text-[#7B8798] focus:outline-none min-w-0"
            />
            {inputText && (
              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setSelectedCity(undefined);
                  setSelectedLocality(undefined);
                }}
                aria-label="Clear search query"
                className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#667386] hover:bg-[#EEF2F7]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleGeolocation}
              disabled={geoLoading}
              aria-label="Use current location"
              title="Use current location"
              className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#667386] hover:bg-[#EEF4FF] hover:text-[#246BFD] transition-colors"
            >
              <LocateFixed className={cn('h-4 w-4', geoLoading && 'animate-pulse')} />
            </button>
            {voiceSupported && (
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label="Voice search"
                title="Voice search"
                className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#667386] hover:bg-[#EEF4FF] hover:text-[#246BFD] transition-colors"
              >
                <Mic className="h-4 w-4" />
              </button>
            )}

            {openPopover === 'suggestions' && suggestions.length > 0 && (
              <div
                role="listbox"
                aria-label="Location suggestions"
                className="absolute left-0 right-0 top-full z-40 mt-2 max-h-72 overflow-y-auto rounded-xl border border-[#CBD5E1] bg-white py-2 shadow-xl"
              >
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => handleSuggestionPick(item)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#EEF4FF] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#142238] truncate">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#667386] truncate">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-[#667386] capitalize">
                      {item.isGidc ? 'GIDC' : item.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search CTA */}
          <div className="p-2 md:p-1.5 shrink-0">
            <button
              type="submit"
              className="flex h-11 md:h-full w-full md:w-auto items-center justify-center gap-2 rounded-lg bg-[#246BFD] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#1857D6] whitespace-nowrap"
            >
              <span>Search</span>
            </button>
          </div>
        </div>

        {/* Category-Aware Filter Row */}
        {activeTab !== 'projects' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Commercial / Industrial Intent Switch */}
            {(category === 'commercial' || category === 'industrial') && (
              <div className="inline-flex rounded-lg border border-[#E1E7EF] bg-[#F5F7FA] p-0.5">
                {(['buy', 'lease'] as TransactionIntent[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setIntent(opt);
                      setMinPrice(undefined);
                      setMaxPrice(undefined);
                    }}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                      intent === opt
                        ? 'bg-white text-[#142238] shadow-sm'
                        : 'text-[#667386] hover:text-[#142238]'
                    )}
                  >
                    {opt === 'buy' ? 'Buy' : 'Rent / Lease'}
                  </button>
                ))}
              </div>
            )}

            {/* Budget Popover */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openPopover === 'budget'}
                onClick={() => setOpenPopover(openPopover === 'budget' ? null : 'budget')}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                  minPrice !== undefined || maxPrice !== undefined
                    ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                    : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
                )}
              >
                <span>{activeBudgetLabel}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openPopover === 'budget' && (
                <div className="absolute left-0 top-full z-40 mt-2 w-60 rounded-xl border border-[#CBD5E1] bg-white p-2 shadow-xl">
                  {budgetPresets.map((preset) => {
                    const selected = preset.min === minPrice && preset.max === maxPrice;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setMinPrice(preset.min);
                          setMaxPrice(preset.max);
                          setOpenPopover(null);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                          selected
                            ? 'bg-[#EEF4FF] font-semibold text-[#246BFD]'
                            : 'text-[#263445] hover:bg-[#F5F7FA]'
                        )}
                      >
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* BHK Popover (Residential only!) */}
            {category === 'residential' && (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openPopover === 'bhk'}
                  onClick={() => setOpenPopover(openPopover === 'bhk' ? null : 'bhk')}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                    bhk.length > 0
                      ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                      : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
                  )}
                >
                  <span>
                    {bhk.length > 0
                      ? `${bhk.map((b) => (b >= 4 ? '4+' : b)).join(', ')} BHK`
                      : 'Bedroom / BHK'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {openPopover === 'bhk' && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-64 rounded-xl border border-[#CBD5E1] bg-white p-3.5 shadow-xl">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#667386]">Select BHK</span>
                      <button
                        type="button"
                        onClick={() => setBhk([])}
                        className="text-xs font-semibold text-[#246BFD]"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4].map((num) => {
                        const active = bhk.includes(num);
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => toggleBhk(num)}
                            className={cn(
                              'rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
                              active
                                ? 'border-[#246BFD] bg-[#246BFD] text-white'
                                : 'border-[#E1E7EF] text-[#263445] hover:bg-[#F5F7FA]'
                            )}
                          >
                            {num >= 4 ? '4+ BHK' : `${num} BHK`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Construction Status (Buy residential/commercial) */}
            {intent === 'buy' && (category === 'residential' || category === 'commercial') && (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openPopover === 'status'}
                  onClick={() => setOpenPopover(openPopover === 'status' ? null : 'status')}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                    statuses.length > 0
                      ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                      : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
                  )}
                >
                  <span>
                    {statuses.length > 0 ? `Status (${statuses.length})` : 'Construction Status'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {openPopover === 'status' && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-60 rounded-xl border border-[#CBD5E1] bg-white p-3 shadow-xl space-y-1.5">
                    {(
                      [
                        ['ready-to-move', 'Ready to Move'],
                        ['under-construction', 'Under Construction'],
                        ['new-booking', 'New Booking'],
                        ['resale', 'Resale'],
                      ] as [ConstructionStatus, string][]
                    ).map(([val, label]) => (
                      <label
                        key={val}
                        className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-[#263445] hover:bg-[#F5F7FA]"
                      >
                        <input
                          type="checkbox"
                          checked={statuses.includes(val)}
                          onChange={() => toggleStatus(val)}
                          className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* GIDC Toggle for Industrial & Land */}
            {(category === 'industrial' || category === 'land') && (
              <button
                type="button"
                aria-pressed={gidcOnly}
                onClick={() => setGidcOnly(!gidcOnly)}
                className={cn(
                  'inline-flex h-9 items-center rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                  gidcOnly
                    ? 'border-[#1F2D3D] bg-[#1F2D3D] text-white'
                    : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
                )}
              >
                GIDC Estates Only
              </button>
            )}

            {/* Posted By Popover */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openPopover === 'postedBy'}
                onClick={() => setOpenPopover(openPopover === 'postedBy' ? null : 'postedBy')}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap',
                  postedBy.length > 0
                    ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                    : 'border-[#E1E7EF] bg-white text-[#263445] hover:border-[#CBD5E1]'
                )}
              >
                <span>{postedBy.length > 0 ? `Posted By (${postedBy.length})` : 'Posted By'}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openPopover === 'postedBy' && (
                <div className="absolute left-0 top-full z-40 mt-2 w-52 rounded-xl border border-[#CBD5E1] bg-white p-3 shadow-xl space-y-1.5">
                  {(
                    [
                      ['owner', 'Owner'],
                      ['builder', 'Builder'],
                      ['dealer', 'Dealer / Agent'],
                    ] as [PostedByType, string][]
                  ).map(([val, label]) => (
                    <label
                      key={val}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-[#263445] hover:bg-[#F5F7FA]"
                    >
                      <input
                        type="checkbox"
                        checked={postedBy.includes(val)}
                        onChange={() => togglePostedBy(val)}
                        className="h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
