'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ExternalLink,
  GitCompareArrows,
  Heart,
  MapPin,
  Share2,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { PropertyRecord } from '@/types/property';
import type { ProjectRecord } from '@/types/project';
import type { LocalityInsightRecord } from '@/types/location';
import { formatExactINR, formatPricePerSqFt, formatPropertyPrice } from '@/lib/format/currency';
import { formatArea, getPrimaryAreaSqFt } from '@/lib/format/area';
import { hasConfiguredPhone, hasConfiguredWhatsApp, siteConfig } from '@/lib/config/site';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyCard } from '@/components/property/PropertyCard';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { EmiCalculator } from '@/components/finance/EmiCalculator';
import { PriceTrendChart } from '@/components/location/PriceTrendChart';
import { CarouselRail } from '@/components/ui/CarouselRail';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { cn } from '@/lib/utils';

interface PropertyDetailClientProps {
  property: PropertyRecord;
  project?: ProjectRecord;
  insight?: LocalityInsightRecord;
  similarProperties: PropertyRecord[];
}

export function PropertyDetailClient({
  property,
  project,
  insight,
  similarProperties,
}: PropertyDetailClientProps) {
  const {
    isFavorite,
    toggleFavorite,
    isCompared,
    toggleCompare,
    recordView,
    notify,
    hydrated,
  } = usePreferences();
  const [mobileEnquireOpen, setMobileEnquireOpen] = useState(false);

  useEffect(() => {
    recordView(property.id);
  }, [property.id, recordView]);

  useEffect(() => {
    if (mobileEnquireOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileEnquireOpen(false);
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
  }, [mobileEnquireOpen]);

  const fav = hydrated && isFavorite(property.id);
  const comp = hydrated && isCompared(property.id);

  const primarySqFt = getPrimaryAreaSqFt(property.area);
  const perSqFt =
    property.price.amount && property.price.frequency !== 'month'
      ? formatPricePerSqFt(property.price.amount, primarySqFt)
      : null;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: property.title, url: shareUrl });
        return;
      } catch {
        // user cancelled or unsupported fallback
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Property link copied to clipboard.', 'success');
    } catch {
      notify('Copy the link from your browser address bar.', 'warning');
    }
  };

  const formatFurnishing = (val: string) =>
    val
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('-');

  // Build key metric tiles strictly from populated category fields
  const keyTiles: { label: string; value: string }[] = [];
  keyTiles.push({
    label: 'Primary Area',
    value: formatArea(property.area.displayValue, property.area.displayUnit, property.area.primaryBasis),
  });
  if (property.category === 'residential' && property.residential) {
    if (property.residential.bhk) keyTiles.push({ label: 'Configuration', value: `${property.residential.bhk} BHK` });
    if (property.residential.bathrooms) keyTiles.push({ label: 'Bathrooms', value: String(property.residential.bathrooms) });
    if (property.residential.parking) keyTiles.push({ label: 'Parking', value: property.residential.parking });
    if (property.furnishing) keyTiles.push({ label: 'Furnishing', value: formatFurnishing(property.furnishing) });
  } else if (property.category === 'commercial' && property.commercial) {
    if (property.commercial.floorNumber !== undefined) {
      keyTiles.push({
        label: 'Floor',
        value: property.commercial.floorNumber === 0 ? 'Ground' : `${property.commercial.floorNumber}${property.commercial.totalFloors ? ` of ${property.commercial.totalFloors}` : ''}`,
      });
    }
    if (property.commercial.fitOut) keyTiles.push({ label: 'Fit-out', value: property.commercial.fitOut });
    if (property.commercial.frontageFt) keyTiles.push({ label: 'Frontage', value: `${property.commercial.frontageFt} ft` });
    if (property.commercial.parking) keyTiles.push({ label: 'Parking', value: property.commercial.parking });
  } else if (property.category === 'industrial' && property.industrial) {
    keyTiles.push({ label: 'Estate Type', value: property.industrial.gidcStatus });
    if (property.industrial.clearHeightFt) keyTiles.push({ label: 'Clear Height', value: `${property.industrial.clearHeightFt} ft` });
    if (property.industrial.powerCapacity) keyTiles.push({ label: 'Power', value: property.industrial.powerCapacity });
    if (property.industrial.truckAccess) keyTiles.push({ label: 'Truck Access', value: property.industrial.truckAccess });
  } else if (property.category === 'land' && property.land) {
    keyTiles.push({ label: 'Land Use', value: property.land.landUse });
    if (property.land.roadWidthFt) keyTiles.push({ label: 'Road Width', value: `${property.land.roadWidthFt} ft` });
    if (property.land.frontageFt) keyTiles.push({ label: 'Frontage', value: `${property.land.frontageFt} ft` });
    if (property.land.gidcStatus) keyTiles.push({ label: 'Classification', value: property.land.gidcStatus });
  }

  // Specification rows (only populated fields!)
  const specRows: { label: string; value: string }[] = [
    { label: 'Property Type', value: property.subtypeLabel },
    { label: 'Transaction Intent', value: property.intent === 'buy' ? 'For Sale' : property.intent === 'rent' ? 'For Rent' : 'For Lease' },
    { label: 'Posted By', value: property.advertiserLabel },
  ];
  if (property.area.carpetSqFt) specRows.push({ label: 'Carpet Area', value: formatArea(property.area.carpetSqFt, 'sqft') });
  if (property.area.builtUpSqFt) specRows.push({ label: 'Built-up Area', value: formatArea(property.area.builtUpSqFt, 'sqft') });
  if (property.area.superBuiltUpSqFt) specRows.push({ label: 'Super Built-up Area', value: formatArea(property.area.superBuiltUpSqFt, 'sqft') });
  if (property.area.usableSqFt) specRows.push({ label: 'Usable Area', value: formatArea(property.area.usableSqFt, 'sqft') });
  if (property.area.plotAreaSqFt) specRows.push({ label: 'Plot Area', value: formatArea(property.area.plotAreaSqFt, 'sqft') });
  if (property.price.maintenanceMonthly) specRows.push({ label: 'Maintenance (stated)', value: `${formatExactINR(property.price.maintenanceMonthly)} / month` });
  if (property.price.securityDeposit) specRows.push({ label: 'Security Deposit', value: formatExactINR(property.price.securityDeposit) });
  if (property.price.leaseDuration) specRows.push({ label: 'Lease Duration', value: property.price.leaseDuration });
  if (property.price.availableFrom) specRows.push({ label: 'Available From', value: property.price.availableFrom });
  if (property.residential) {
    if (property.residential.balconies !== undefined) specRows.push({ label: 'Balconies', value: String(property.residential.balconies) });
    if (property.residential.floorNumber !== undefined) specRows.push({ label: 'Floor / Total Floors', value: `${property.residential.floorNumber === 0 ? 'Ground' : property.residential.floorNumber} / ${property.residential.totalFloors ?? 'Not provided'}` });
    if (property.residential.propertyAge) specRows.push({ label: 'Property Age', value: property.residential.propertyAge });
    if (property.residential.facing) specRows.push({ label: 'Facing', value: property.residential.facing });
    if (property.residential.kitchenType) specRows.push({ label: 'Kitchen', value: property.residential.kitchenType });
    if (property.residential.flooring) specRows.push({ label: 'Flooring', value: property.residential.flooring });
  }
  if (property.commercial) {
    if (property.commercial.washrooms !== undefined) specRows.push({ label: 'Washrooms', value: String(property.commercial.washrooms) });
    if (property.commercial.powerBackup) specRows.push({ label: 'Power Backup', value: property.commercial.powerBackup });
    if (property.commercial.ceilingHeightFt) specRows.push({ label: 'Ceiling Height', value: `${property.commercial.ceilingHeightFt} ft` });
  }
  if (property.industrial) {
    if (property.industrial.estateName) specRows.push({ label: 'Industrial Estate', value: property.industrial.estateName });
    if (property.industrial.waterAvailability) specRows.push({ label: 'Water Supply', value: property.industrial.waterAvailability });
    if (property.industrial.gasConnection) specRows.push({ label: 'Gas Connection', value: property.industrial.gasConnection });
    if (property.industrial.roadWidthFt) specRows.push({ label: 'Road Width', value: `${property.industrial.roadWidthFt} ft` });
    if (property.industrial.loadingBays) specRows.push({ label: 'Loading Bays', value: property.industrial.loadingBays });
    if (property.industrial.floorLoading) specRows.push({ label: 'Floor Loading', value: property.industrial.floorLoading });
    if (property.industrial.craneProvision) specRows.push({ label: 'Crane Provision', value: property.industrial.craneProvision });
  }
  if (property.land) {
    if (property.land.facing) specRows.push({ label: 'Facing', value: property.land.facing });
    if (property.land.boundaryWall !== undefined) specRows.push({ label: 'Boundary Wall', value: property.land.boundaryWall ? 'Yes (stated)' : 'No' });
    if (property.land.cornerPlot !== undefined) specRows.push({ label: 'Corner Plot', value: property.land.cornerPlot ? 'Yes' : 'No' });
  }

  const amenityGroups = Object.entries(property.amenities);
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${property.locality}, ${property.city}, Gujarat, India`
  )}`;

  const sectionLinks = [
    { href: '#overview', label: 'Overview' },
    { href: '#specifications', label: 'Specifications' },
    ...(amenityGroups.length > 0 ? [{ href: '#amenities', label: 'Amenities' }] : []),
    { href: '#legal', label: 'Documents & Legal' },
    { href: '#location', label: 'Location' },
    ...(property.intent === 'buy' && property.price.amount ? [{ href: '#emi', label: 'EMI Estimate' }] : []),
  ];

  return (
    <div className="container-page pb-24 lg:pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          {
            label: property.intent === 'buy' ? 'Buy' : property.intent === 'rent' ? 'Rent' : 'Lease',
            href: property.intent === 'buy' ? '/buy' : '/rent',
          },
          { label: property.category.charAt(0).toUpperCase() + property.category.slice(1), href: `/properties?category=${property.category}` },
          { label: property.city, href: `/locations/${property.citySlug}` },
          { label: property.locality, href: `/locations/${property.citySlug}/${property.localitySlug}` },
          { label: property.title },
        ]}
      />

      {/* Property Header */}
      <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#667386]">
            {property.subtypeLabel}
            {' · '}
            {property.intent === 'buy' ? 'For Sale' : property.intent === 'rent' ? 'For Rent' : 'For Lease'}
            {property.possessionLabel ? ` · ${property.possessionLabel}` : ''}
            {' · '}
            Demo ID: {property.id}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            {property.title}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#667386]">
            <MapPin className="h-4 w-4 shrink-0 text-[#94A3B8]" />
            <span>{property.addressDisplay}</span>
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end shrink-0 gap-2">
          <div>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#142238] tabular-nums">
              {formatPropertyPrice(property.price)}
            </p>
            <p className="text-xs text-[#667386] md:text-right tabular-nums">
              {property.price.amount && property.price.frequency !== 'month'
                ? `${formatExactINR(property.price.amount)}${perSqFt ? ` · ${perSqFt}` : ''}`
                : property.price.securityDeposit
                  ? `Deposit: ${formatExactINR(property.price.securityDeposit)}`
                  : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id, property.title)}
              aria-pressed={fav}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors',
                fav
                  ? 'border-[#C03221] bg-[#FDEEEC] text-[#C03221]'
                  : 'border-[#CBD5E1] bg-white text-[#142238] hover:bg-[#F5F7FA]'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', fav && 'fill-current')} />
              <span>{fav ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(property.id, property.title)}
              aria-pressed={comp}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors',
                comp
                  ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                  : 'border-[#CBD5E1] bg-white text-[#142238] hover:bg-[#F5F7FA]'
              )}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              <span>{comp ? 'Comparing' : 'Compare'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#142238] hover:bg-[#F5F7FA]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Media Gallery */}
      <div className="mt-5">
        <PropertyGallery
          title={property.title}
          gallery={property.media.gallery}
          floorPlans={property.media.floorPlans}
        />
      </div>

      {/* Section anchor nav */}
      <nav
        aria-label="Property sections"
        className="mt-6 flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#E1E7EF] pb-2"
      >
        {sectionLinks.map((s) => (
          <a
            key={s.href}
            href={s.href}
            className="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-[#667386] hover:bg-[#EEF2F7] hover:text-[#142238] transition-colors"
          >
            {s.label}
          </a>
        ))}
      </nav>

      {/* Main Content + Sticky Enquiry Sidebar */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8 space-y-8 min-w-0">
          {/* Compact Key Spec Tiles */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {keyTiles.map((tile) => (
              <div key={tile.label} className="rounded-xl border border-[#E1E7EF] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#667386]">{tile.label}</p>
                <p className="mt-1 text-sm font-bold text-[#142238] capitalize tabular-nums leading-snug">
                  {tile.value}
                </p>
              </div>
            ))}
          </section>

          {/* Overview */}
          <section id="overview" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238]">About this property</h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#263445]">
              {property.description}
            </p>
            {property.highlights.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {property.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-2 text-sm text-[#263445]">
                    <Check className="h-4 w-4 shrink-0 mt-0.5 text-[#147D55]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Structured Specifications */}
          <section id="specifications" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238]">Specifications</h2>
            <dl className="mt-4 divide-y divide-[#EEF2F7]">
              {specRows.map((row) => (
                <div key={row.label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4 text-sm">
                  <dt className="text-[#667386] font-medium">{row.label}</dt>
                  <dd className="sm:col-span-2 font-semibold text-[#142238] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Amenities */}
          {amenityGroups.length > 0 && (
            <section id="amenities" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-[#142238]">Amenities & provisions</h2>
              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {amenityGroups.map(([groupName, items]) => (
                  <div key={groupName}>
                    <h3 className="text-xs font-semibold text-[#667386] mb-2.5">{groupName}</h3>
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm text-[#263445]">
                          <Check className="h-3.5 w-3.5 text-[#246BFD] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Linked Project */}
          {project && (
            <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#246BFD]">Part of demo project</p>
                <h2 className="mt-1 text-lg font-bold text-[#142238]">{project.name}</h2>
                <p className="mt-1 text-sm text-[#667386]">
                  {project.configurationsSummary} · {project.projectStatus}
                </p>
              </div>
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#142238] px-4 text-sm font-semibold text-[#142238] hover:bg-[#142238] hover:text-white transition-colors whitespace-nowrap"
              >
                View Project Details
              </Link>
            </section>
          )}

          {/* Legal & Documentation Disclosures */}
          <section id="legal" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[#142238]">
              <ShieldAlert className="h-5 w-5 text-[#9A6700]" />
              <h2 className="text-lg sm:text-xl font-bold">Documents & regulatory information</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#9A6700]">
              {property.legal.verificationNote}
            </p>
            <dl className="mt-4 divide-y divide-[#EEF2F7] text-sm">
              <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-[#667386]">GujRERA Status</dt>
                <dd className="sm:col-span-2 text-[#142238]">{property.legal.reraNote}</dd>
              </div>
              {property.legal.naStatus && (
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-[#667386]">NA Permission</dt>
                  <dd className="sm:col-span-2 text-[#142238]">{property.legal.naStatus}</dd>
                </div>
              )}
              {property.legal.buPermission && (
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-[#667386]">BU Permission</dt>
                  <dd className="sm:col-span-2 text-[#142238]">{property.legal.buPermission}</dd>
                </div>
              )}
              {property.legal.record712 && (
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-[#667386]">7/12 Extract</dt>
                  <dd className="sm:col-span-2 text-[#142238]">{property.legal.record712}</dd>
                </div>
              )}
              {property.legal.landUse && (
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-[#667386]">Land Use / Zoning</dt>
                  <dd className="sm:col-span-2 text-[#142238]">{property.legal.landUse}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#246BFD]">
              {siteConfig.officialLinks.slice(0, 4).map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </section>

          {/* Location */}
          <section id="location" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238]">Location context</h2>
            <p className="mt-2 text-sm text-[#263445]">
              Approximate locality: <strong className="text-[#142238]">{property.locality}, {property.city}, Gujarat</strong>.
              Exact street addresses and unverified map pins are intentionally omitted in this prototype.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F5F7FA] px-4 text-sm font-semibold text-[#142238] hover:border-[#246BFD] hover:text-[#246BFD] transition-colors"
              >
                <MapPin className="h-4 w-4" />
                <span>Search {property.locality} on Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                href={`/locations/${property.citySlug}/${property.localitySlug}`}
                className="inline-flex h-10 items-center rounded-lg border border-[#E1E7EF] px-4 text-sm font-semibold text-[#246BFD] hover:bg-[#EEF4FF]"
              >
                Explore {property.locality}
              </Link>
            </div>
          </section>

          {/* Illustrative Price Trend Chart */}
          {insight && (
            <PriceTrendChart insight={insight} />
          )}

          {/* Embedded EMI Calculator for Sale Properties */}
          {property.intent === 'buy' && property.price.amount && (
            <section id="emi" className="scroll-mt-24">
              <EmiCalculator defaultPropertyPrice={property.price.amount} />
            </section>
          )}
        </div>

        {/* Sticky Desktop Enquiry Panel */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-20 space-y-4">
          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 shadow-[0_8px_24px_rgba(20,34,56,0.06)]">
            <div className="mb-4 border-b border-[#EEF2F7] pb-3">
              <p className="text-xs font-semibold text-[#667386] capitalize">
                {property.postedByType} listing (sample data)
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#142238]">
                {property.advertiserLabel}
              </p>
            </div>

            {hasConfiguredPhone && (
              <a
                href={siteConfig.contact.phoneHref}
                className="mb-2 flex h-10 w-full items-center justify-center rounded-lg bg-[#142238] text-sm font-semibold text-white"
              >
                Call {siteConfig.contact.phoneDisplay}
              </a>
            )}
            {hasConfiguredWhatsApp && (
              <a
                href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-3 flex h-10 w-full items-center justify-center rounded-lg border border-[#147D55] text-sm font-semibold text-[#147D55]"
              >
                WhatsApp Enquiry
              </a>
            )}

            <EnquiryForm
              source={`property-${property.id}`}
              referenceId={property.id}
              heading="Request details or site visit"
              defaultMessage={`I would like details for "${property.title}" (${property.locality}, ${property.city}).`}
            />
          </div>
        </aside>
      </div>

      {/* Similar Properties Carousel */}
      {similarProperties.length > 0 && (
        <div className="mt-14">
          <CarouselRail
            title="Similar properties"
            subtitle="Matched deterministically by category, intent, city, locality, subtype, and budget proximity."
          >
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </CarouselRail>
        </div>
      )}

      {/* Mobile Compact Bottom Action Bar (<= 15% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E1E7EF] bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(20,34,56,0.08)] lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-[#142238] tabular-nums truncate">
              {formatPropertyPrice(property.price, true)}
            </p>
            <p className="text-[11px] text-[#667386] truncate">{property.locality}, {property.city}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileEnquireOpen(true)}
            className="h-11 shrink-0 rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6]"
          >
            Enquire Now
          </button>
        </div>
      </div>

      {/* Mobile Enquiry Modal */}
      {mobileEnquireOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property enquiry"
          className="fixed inset-0 z-[80] lg:hidden"
        >
          <div
            className="absolute inset-0 bg-[#142238]/50"
            onClick={() => setMobileEnquireOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <h2 className="text-base font-bold text-[#142238]">Enquire about property</h2>
              <button
                type="button"
                onClick={() => setMobileEnquireOpen(false)}
                aria-label="Close enquiry sheet"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E7EF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <EnquiryForm
              source={`property-mobile-${property.id}`}
              referenceId={property.id}
              heading=""
              defaultMessage={`I would like details for "${property.title}" (${property.locality}, ${property.city}).`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
