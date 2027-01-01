'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  CheckCircle2,
  Download,
  ExternalLink,
  Flag,
  GitCompareArrows,
  Heart,
  Lock,
  MapPin,
  Phone,
  Share2,
  ShieldAlert,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import type { PropertyRecord } from '@/types/property';
import { formatExactINR, formatPricePerSqFt, formatPropertyPrice } from '@/lib/format/currency';
import { formatArea, getPrimaryAreaSqFt } from '@/lib/format/area';
import { siteConfig } from '@/lib/config/site';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyCard } from '@/components/property/PropertyCard';
import {
  BrochureModal,
  ReportPropertyModal,
} from '@/components/property/PropertyActionModals';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { EmiCalculator } from '@/components/finance/EmiCalculator';
import { CarouselRail } from '@/components/ui/CarouselRail';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ReraBadgePopup } from '@/components/ui/ReraBadgePopup';
import { AreaConversionDropdown } from '@/components/ui/AreaConversionDropdown';
import { MarketSafetyBanners } from '@/components/ui/MarketSafetyBanners';
import {
  formatRelativeUploadDate,
  TENANT_PREFERENCE_LABELS,
  toGoogleMapsEmbedUrl,
} from '@/lib/embeds/url-converters';
import { getFeatureIcon, getNearbyIcon } from '@/lib/icons/property-icons';
import { CONSTRUCTION_STATUS_LABELS } from '@/lib/search/search-engine';
import { cn } from '@/lib/utils';

interface PropertyDetailClientProps {
  property: PropertyRecord;
  similarProperties: PropertyRecord[];
}

export function PropertyDetailClient({
  property,
  similarProperties,
}: PropertyDetailClientProps) {
  const {
    isFavorite,
    toggleFavorite,
    isCompared,
    toggleCompare,
    isPropertyUnlocked,
    recordView,
    notify,
    hydrated,
  } = usePreferences();

  const [mobileEnquireOpen, setMobileEnquireOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);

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
  const unlocked = hydrated && isPropertyUnlocked(property.id);
  const isRentOrLease = property.intent === 'rent' || property.intent === 'lease';
  const isPg = property.subtype === 'pg';

  const roleLabel = property.postedByType === 'owner' ? 'Owner' : 'Dealer';

  const advertiserName =
    property.advertiserProfile?.company ??
    property.advertiserProfile?.name ??
    property.advertiserLabel;

  const advertiserInitials = advertiserName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const primarySqFt = getPrimaryAreaSqFt(property.area);
  const perSqFt =
    property.price.amount &&
    property.price.frequency !== 'month' &&
    property.price.frequency !== 'bed'
      ? formatPricePerSqFt(property.price.amount, primarySqFt)
      : null;

  const mapsInfo = useMemo(
    () =>
      toGoogleMapsEmbedUrl(
        property.media.mapUrl,
        `${property.locality}, ${property.city}, Gujarat, India`
      ),
    [property.media.mapUrl, property.locality, property.city]
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: property.title, url: shareUrl });
        return;
      } catch {
        // user cancelled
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

  const tenantPrefs = property.residential?.tenantPreference ?? [];
  const relativeUpload = formatRelativeUploadDate(property.updatedDate || property.postedDate);

  // Build key metric tiles strictly from populated fields
  const keyTiles: { label: string; value: string }[] = [];
  if (property.category === 'residential' && property.residential) {
    if (isPg && property.residential.roomType) {
      keyTiles.push({
        label: 'Room Type',
        value: property.residential.roomType === 'private' ? 'Private Room' : 'Shared Room',
      });
    } else if (property.residential.bhk) {
      keyTiles.push({ label: 'Configuration', value: `${property.residential.bhk} BHK` });
    }
    if (property.residential.bathrooms) keyTiles.push({ label: 'Bathrooms', value: String(property.residential.bathrooms) });
    if (property.residential.parking) keyTiles.push({ label: 'Parking', value: property.residential.parking });
    if (property.furnishing) keyTiles.push({ label: 'Furnishing', value: formatFurnishing(property.furnishing) });
  } else if (property.category === 'commercial' && property.commercial) {
    if (property.commercial.floorNumber !== undefined) {
      keyTiles.push({
        label: 'Floor',
        value:
          property.commercial.floorNumber === 0
            ? 'Ground'
            : `${property.commercial.floorNumber}${property.commercial.totalFloors ? ` of ${property.commercial.totalFloors}` : ''}`,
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

  // Specification rows
  const specRows: { label: string; value: string }[] = [
    { label: 'Property Type', value: property.subtypeLabel },
    { label: 'Transaction Intent', value: property.intent === 'buy' ? 'For Sale' : property.intent === 'rent' ? 'For Rent' : 'For Lease' },
    ...(property.constructionStatus
      ? [{ label: 'Construction Status', value: CONSTRUCTION_STATUS_LABELS[property.constructionStatus] }]
      : []),
    ...(property.possessionLabel
      ? [{ label: 'Possession / Availability', value: property.possessionLabel }]
      : []),
    { label: 'Posted By', value: `${roleLabel} · ${advertiserName}` },
    { label: 'Uploaded / Updated', value: `${property.updatedDate} (${relativeUpload})` },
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
    if (property.residential.roomType) specRows.push({ label: 'Room Arrangement', value: property.residential.roomType === 'private' ? 'Private Room' : 'Shared Room' });
    if (tenantPrefs.length > 0) {
      specRows.push({
        label: 'Tenant Preference',
        value: tenantPrefs.map((t) => TENANT_PREFERENCE_LABELS[t]).join(', '),
      });
    }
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
  const propertyContext = {
    id: property.id,
    title: property.title,
    slug: property.slug,
    locality: property.locality,
    city: property.city,
    roleLabel,
  };

  const sectionLinks = [
    { href: '#overview', label: 'Overview' },
    ...(property.furnishingItems && property.furnishingItems.length > 0
      ? [{ href: '#furnishing', label: 'Furnishing' }]
      : []),
    ...(amenityGroups.length > 0 ? [{ href: '#amenities', label: 'Amenities' }] : []),
    { href: '#specifications', label: 'Specifications' },
    { href: '#location', label: 'Location & Map' },
    { href: '#dealer', label: `${roleLabel} Details` },
    { href: '#legal', label: 'RERA & Legal' },
    ...(property.intent === 'buy' && property.price.amount ? [{ href: '#emi', label: 'EMI Estimate' }] : []),
  ];

  return (
    <>
      <MarketSafetyBanners mode={isRentOrLease ? 'rent' : 'buy'} forceStrip />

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
          <div className="min-w-0 space-y-2">
            {/* Badges — NO Verified badge, NO paid tiers */}
            <div className="flex flex-wrap items-center gap-2">
              {property.legal.reraNumber && (
                <ReraBadgePopup
                  reraNumber={property.legal.reraNumber}
                  reraPhase={property.legal.reraPhase}
                  reraPortalUrl={property.legal.reraPortalUrl}
                  reraNote={property.legal.reraNote}
                />
              )}
              {property.constructionStatus && (
                <span
                  className={cn(
                    'rounded border px-2.5 py-1 text-xs font-bold',
                    property.constructionStatus === 'ready-to-move'
                      ? 'border-[#B9E2CE] bg-[#EAF7F1] text-[#0F5132]'
                      : property.constructionStatus === 'under-construction'
                        ? 'border-[#F0D59B] bg-[#FEF6E4] text-[#7A5000]'
                        : property.constructionStatus === 'new-booking'
                          ? 'border-[#C7D9FF] bg-[#EEF4FF] text-[#1857D6]'
                          : 'border-[#E1E7EF] bg-[#F1F5F9] text-[#263445]'
                  )}
                >
                  {CONSTRUCTION_STATUS_LABELS[property.constructionStatus]}
                  {property.possessionLabel && property.possessionLabel !== CONSTRUCTION_STATUS_LABELS[property.constructionStatus]
                    ? ` · ${property.possessionLabel}`
                    : ''}
                </span>
              )}
              {property.zeroBrokerage && (
                <span className="rounded bg-[#EAF7F1] border border-[#B9E2CE] px-2.5 py-1 text-xs font-bold text-[#0F5132]">
                  No Brokerage
                </span>
              )}
              {property.has3DFloorPlan && (
                <span className="inline-flex items-center gap-1 rounded border border-[#D8E2F0] bg-[#EEF4FF] px-2.5 py-1 text-xs font-bold text-[#1857D6]">
                  <Box className="h-3.5 w-3.5" />
                  3D Floor Plans Available
                </span>
              )}
              {property.furnishing === 'furnished' && (
                <span className="inline-flex items-center gap-1 rounded border border-[#E1E7EF] bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#263445]">
                  <Sparkles className="h-3.5 w-3.5 text-[#246BFD]" />
                  Fully Furnished
                </span>
              )}
              {isPg && property.residential?.roomType && (
                <span className="rounded border border-[#D8E2F0] bg-[#142238] px-2.5 py-1 text-xs font-bold text-white">
                  {property.residential.roomType === 'private' ? 'Private Room' : 'Shared Room'}
                </span>
              )}
              {tenantPrefs.map((tp) => (
                <span
                  key={tp}
                  className="rounded border border-[#E1E7EF] bg-[#F1F5F9] px-2.5 py-1 text-xs font-bold text-[#142238]"
                >
                  {TENANT_PREFERENCE_LABELS[tp]}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
              {property.title}
            </h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#667386]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                {property.addressDisplay}
              </span>
              <span aria-hidden="true">·</span>
              <span>Posted {relativeUpload}</span>
              <span aria-hidden="true">·</span>
              <span>ID: {property.id}</span>
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 gap-2.5">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#142238] tabular-nums">
                {formatPropertyPrice(property.price)}
              </p>
              <p className="text-xs text-[#667386] md:text-right tabular-nums">
                {property.price.amount &&
                property.price.frequency !== 'month' &&
                property.price.frequency !== 'bed'
                  ? `${formatExactINR(property.price.amount)}${perSqFt ? ` · ${perSqFt}` : ''}`
                  : property.price.depositLabel
                    ? `+ ${property.price.depositLabel}`
                    : property.price.securityDeposit
                      ? `+ Deposit ${formatExactINR(property.price.securityDeposit)}`
                      : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBrochureOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#142238] hover:border-[#246BFD] hover:text-[#246BFD]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Brochure</span>
              </button>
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

        {/* FLEXIBLE MEDIA GALLERY: Photos + YouTube (16:9 / Shorts) + Instagram (orientation-aware bento on desktop, tabbed on mobile) */}
        <div className="mt-5">
          <PropertyGallery
            title={property.title}
            gallery={property.media.gallery}
            floorPlans={property.media.floorPlans}
            youtubeVideos={property.media.youtubeVideos}
            instagramVideos={property.media.instagramVideos}
            instagramVideoOrientations={property.media.instagramVideoOrientations}
            isDemoData={property.isDemoData}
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
          <div className="lg:col-span-8 space-y-6 min-w-0">
            {/* Key Metric Tiles with Inline Area Conversion Dropdown (col-span-2 inside md:grid-cols-6) */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              <div className="col-span-2 rounded-xl border border-[#D8E2F0] bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-medium text-[#667386] mb-1">Area (Convert)</p>
                <AreaConversionDropdown area={property.area} compact />
              </div>
              {keyTiles.map((tile) => (
                <div key={tile.label} className="rounded-xl border border-[#E1E7EF] bg-white p-3.5">
                  <p className="text-[11px] font-medium text-[#667386]">{tile.label}</p>
                  <p className="mt-1 text-sm font-bold text-[#142238] capitalize tabular-nums leading-snug">
                    {tile.value}
                  </p>
                </div>
              ))}
            </section>

            {/* About + Highlights Icon Grid */}
            <section id="overview" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-[#142238]">About this property</h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#263445]">
                {property.description}
              </p>

              {property.highlights.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667386] mb-3">
                    Key Highlights
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {property.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-center gap-3 rounded-xl border border-[#EEF2F7] bg-[#F8FAFC] p-3"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E1E7EF] text-[#246BFD]">
                          {getFeatureIcon(h)}
                        </span>
                        <span className="text-sm font-medium text-[#142238] leading-snug">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Report Incorrect Listing Row (99acres style) */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2C7C2] bg-[#FEF3F2] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#7F1D1D]">
                  <Flag className="h-4 w-4 shrink-0 text-[#C03221]" />
                  <span>Property rented out or sold? Incorrect details or suspicious payment request?</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C03221] bg-white px-3 py-1.5 text-xs font-bold text-[#C03221] hover:bg-[#C03221] hover:text-white transition-colors"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report Listing
                </button>
              </div>
            </section>

            {/* Furnishing & Provided Facilities Icon Grid */}
            {property.furnishingItems && property.furnishingItems.length > 0 && (
              <section id="furnishing" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-[#142238]">
                    Furnishing &amp; Provided Facilities
                  </h2>
                  {property.furnishing && (
                    <span className="text-xs font-semibold text-[#526277]">
                      {formatFurnishing(property.furnishing)} · {property.furnishingItems.length} items listed
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {property.furnishingItems.map((item) => (
                    <div
                      key={item}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3.5 text-center transition-colors hover:border-[#CBD5E1] hover:bg-white"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E1E7EF] text-[#142238]">
                        {getFeatureIcon(item)}
                      </span>
                      <span className="text-xs font-semibold text-[#263445] leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Amenities & Top Facilities Icon Tile Grid */}
            {amenityGroups.length > 0 && (
              <section id="amenities" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-[#142238]">
                  Amenities &amp; Top Facilities
                </h2>
                <div className="mt-4 space-y-5">
                  {amenityGroups.map(([groupName, items]) => (
                    <div key={groupName}>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#667386] mb-3">
                        {groupName}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {items.map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2.5 rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] px-3 py-2.5"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E1E7EF] text-[#246BFD]">
                              {getFeatureIcon(item)}
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-[#142238] leading-snug">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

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

            {/* Location Advantages (Nearby Icons) + Embedded Google Map */}
            <section id="location" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#142238]">
                  Location Advantages &amp; Map
                </h2>
                <p className="mt-1 text-sm text-[#667386]">
                  Approximate locality: <strong className="text-[#142238]">{property.locality}, {property.city}, Gujarat</strong>
                </p>
              </div>

              {property.nearbyLocations && property.nearbyLocations.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {property.nearbyLocations.map((loc) => (
                    <div
                      key={loc.name}
                      className="flex items-center gap-3 rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E1E7EF] text-[#0F766E]">
                        {getNearbyIcon(loc.type)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#142238] truncate">{loc.name}</p>
                        <p className="text-[11px] text-[#667386] tabular-nums">{loc.distance}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Embedded Google Map (auto-converted from standard Maps URL) */}
              <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#EEF2F7]">
                <iframe
                  src={mapsInfo.embedUrl}
                  title={`Map for ${property.locality}, ${property.city}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[300px] sm:h-[340px] w-full border-0"
                />
              </div>

              {mapsInfo.isShortLinkFallback && (
                <p className="text-xs text-[#7A5000] bg-[#FEF6E4] border border-[#F0D59B] rounded-lg px-3 py-2">
                  The owner supplied a shortened Google Maps link, so this preview centers on the locality name. Use the button below to open the exact shortened pin directly in Google Maps.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <a
                  href={mapsInfo.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F5F7FA] px-4 text-sm font-semibold text-[#142238] hover:border-[#246BFD] hover:text-[#246BFD] transition-colors"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open in Google Maps</span>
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

            {/* Equal Owner / Dealer Profile Card (No Tiers, No Verified Badge, Phone Locked) */}
            <section id="dealer" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-[#142238]">
                {roleLabel} Details
              </h2>
              <div className="mt-4 flex flex-col sm:flex-row gap-4 items-start justify-between">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] text-base font-bold text-[#142238]">
                    {advertiserInitials || <UserRound className="h-6 w-6 text-[#526277]" />}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#142238]">{advertiserName}</h3>
                      <span className="rounded bg-[#F1F5F9] border border-[#E1E7EF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#526277]">
                        {roleLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#667386]">
                      Operating in {property.advertiserProfile?.localitiesServed?.join(', ') ?? `${property.locality}, ${property.city}`}
                      {property.advertiserProfile?.propertiesListed
                        ? ` · ${property.advertiserProfile.propertiesListed} sample ${property.advertiserProfile.propertiesListed === 1 ? 'listing' : 'listings'}`
                        : ''}
                    </p>
                    <p className="text-xs leading-relaxed text-[#526277] pt-1 max-w-xl">
                      {property.advertiserProfile?.bio ??
                        'All owners and dealers are displayed equally with no paid tier badges in this prototype.'}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-auto shrink-0">
                  {unlocked ? (
                    <div className="rounded-xl border border-[#B9E2CE] bg-[#EAF7F1] px-4 py-3 text-left">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F5132]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Unlocked via enquiry (Demo)
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#142238] tabular-nums">
                        <Phone className="h-4 w-4 text-[#0F766E]" />
                        +91 ••••• ••000 (Demo)
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-left space-y-1.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#526277]">
                        <Lock className="h-3.5 w-3.5 text-[#246BFD]" />
                        Phone number hidden
                      </p>
                      <p className="text-xs font-semibold text-[#142238] tabular-nums">
                        +91 ••••• •••••
                      </p>
                      <a
                        href="#enquiry-sidebar"
                        className="inline-block text-xs font-bold text-[#246BFD] hover:underline"
                      >
                        Fill enquiry form to reveal →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Legal & RERA Disclosures */}
            <section id="legal" className="scroll-mt-24 rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#142238]">
                  <ShieldAlert className="h-5 w-5 text-[#9A6700]" />
                  <h2 className="text-lg sm:text-xl font-bold">Documents &amp; RERA Information</h2>
                </div>
                {property.legal.reraNumber && (
                  <ReraBadgePopup
                    reraNumber={property.legal.reraNumber}
                    reraPhase={property.legal.reraPhase}
                    reraPortalUrl={property.legal.reraPortalUrl}
                    reraNote={property.legal.reraNote}
                    label="RERA QR"
                  />
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#9A6700]">
                {property.legal.verificationNote}
              </p>
              <dl className="mt-4 divide-y divide-[#EEF2F7] text-sm">
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-[#667386]">GujRERA Status</dt>
                  <dd className="sm:col-span-2 text-[#142238]">
                    {property.legal.reraNumber ? (
                      <span className="block font-mono text-xs font-bold mb-1">
                        {property.legal.reraNumber}
                      </span>
                    ) : null}
                    <span className="text-xs text-[#526277]">{property.legal.reraNote}</span>
                  </dd>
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

            {/* Embedded EMI Calculator for Sale Properties */}
            {property.intent === 'buy' && property.price.amount && (
              <section id="emi" className="scroll-mt-24">
                <EmiCalculator defaultPropertyPrice={property.price.amount} />
              </section>
            )}
          </div>

          {/* Sticky Desktop Enquiry Panel — Linked directly to THIS property */}
          <aside id="enquiry-sidebar" className="hidden lg:block lg:col-span-4 sticky top-20 space-y-4">
            <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 shadow-[0_8px_24px_rgba(20,34,56,0.06)]">
              <div className="mb-4 flex items-center gap-3 border-b border-[#EEF2F7] pb-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] text-xs font-bold text-[#142238]">
                  {advertiserInitials || <UserRound className="h-5 w-5 text-[#526277]" />}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#667386]">
                    {roleLabel} · Uploaded {relativeUpload}
                  </p>
                  <p className="truncate text-sm font-bold text-[#142238]">
                    {advertiserName}
                  </p>
                </div>
              </div>

              {unlocked ? (
                <div className="mb-4 rounded-xl border border-[#B9E2CE] bg-[#EAF7F1] p-3.5 text-[#0F5132]">
                  <p className="flex items-center gap-1.5 text-xs font-bold">
                    <CheckCircle2 className="h-4 w-4" />
                    Contact unlocked for this property
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#142238] tabular-nums">
                    <Phone className="h-4 w-4 text-[#0F766E]" />
                    +91 ••••• ••000 (Demo)
                  </p>
                </div>
              ) : (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] px-3 py-2 text-xs text-[#526277]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#246BFD]" />
                  <span>Phone hidden. Submit enquiry below to unlock demo contact.</span>
                </div>
              )}

              <EnquiryForm
                source={`property-${property.id}`}
                referenceId={property.id}
                heading={`Enquire with ${roleLabel}`}
                submitLabel={unlocked ? 'Send Another Enquiry' : `Submit & Reveal ${roleLabel} Number`}
                defaultMessage={`I would like details for "${property.title}" (${property.locality}, ${property.city}).`}
                propertyContext={propertyContext}
              />

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7ECF2] py-2 text-xs font-semibold text-[#667386] hover:border-[#F2C7C2] hover:bg-[#FEF3F2] hover:text-[#C03221] transition-colors"
              >
                <Flag className="h-3.5 w-3.5" />
                Report incorrect listing data
              </button>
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

        {/* Mobile Compact Bottom Action Bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E1E7EF] bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(20,34,56,0.08)] lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-[#142238] tabular-nums truncate">
                {formatPropertyPrice(property.price, true)}
              </p>
              <p className="text-[11px] text-[#667386] truncate">
                {property.locality}, {property.city}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileEnquireOpen(true)}
              className="h-11 shrink-0 rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6]"
            >
              {unlocked ? 'View Demo Contact' : `Contact ${roleLabel}`}
            </button>
          </div>
        </div>

        {/* Mobile Enquiry Drawer */}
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
            <div className="absolute inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
              <div className="mb-3 flex items-center justify-between border-b border-[#EEF2F7] pb-3">
                <h2 className="text-base font-bold text-[#142238]">
                  Enquire with {roleLabel}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileEnquireOpen(false)}
                  aria-label="Close enquiry drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E7EF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {unlocked && (
                <div className="mb-4 rounded-xl border border-[#B9E2CE] bg-[#EAF7F1] p-3 text-[#0F5132]">
                  <p className="text-xs font-bold">Unlocked (Demo): +91 ••••• ••000</p>
                </div>
              )}
              <EnquiryForm
                source={`mobile-property-${property.id}`}
                referenceId={property.id}
                heading=""
                submitLabel={unlocked ? 'Send Another Enquiry' : `Submit & Reveal ${roleLabel} Number`}
                defaultMessage={`I would like details for "${property.title}" (${property.locality}, ${property.city}).`}
                propertyContext={propertyContext}
              />
              <button
                type="button"
                onClick={() => {
                  setMobileEnquireOpen(false);
                  setReportOpen(true);
                }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#F2C7C2] bg-[#FEF3F2] py-2.5 text-xs font-semibold text-[#C03221]"
              >
                <Flag className="h-3.5 w-3.5" />
                Report Listing
              </button>
            </div>
          </div>
        )}
      </div>

      <ReportPropertyModal
        property={property}
        open={reportOpen}
        onClose={() => setReportOpen(false)}
      />
      <BrochureModal
        property={property}
        open={brochureOpen}
        onClose={() => setBrochureOpen(false)}
      />
    </>
  );
}
