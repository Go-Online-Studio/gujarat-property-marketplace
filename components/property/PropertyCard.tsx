'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  GitCompareArrows,
  Heart,
  MapPin,
  Phone,
  Sparkles,
  UserRound,
  Video,
} from 'lucide-react';
import type { PropertyRecord } from '@/types/property';
import { formatPropertyPrice, formatPricePerSqFt } from '@/lib/format/currency';
import { getPrimaryAreaSqFt } from '@/lib/format/area';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { SafeImage } from '@/components/ui/SafeImage';
import { ReraBadgePopup } from '@/components/ui/ReraBadgePopup';
import { AreaConversionDropdown } from '@/components/ui/AreaConversionDropdown';
import {
  BrochureModal,
  EnquiryUnlockModal,
} from '@/components/property/PropertyActionModals';
import {
  formatRelativeUploadDate,
  TENANT_PREFERENCE_LABELS,
} from '@/lib/embeds/url-converters';
import { CONSTRUCTION_STATUS_LABELS } from '@/lib/search/search-engine';
import { cn } from '@/lib/utils';

interface PropertyCardProps {
  property: PropertyRecord;
  variant?: 'grid' | 'list';
}

export function PropertyCard({ property, variant = 'grid' }: PropertyCardProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, isPropertyUnlocked, hydrated } =
    usePreferences();
  const fav = hydrated && isFavorite(property.id);
  const comp = hydrated && isCompared(property.id);
  const unlocked = hydrated && isPropertyUnlocked(property.id);

  const [imgIdx, setImgIdx] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);

  const gallery = property.media.gallery;
  const activeImg = gallery[imgIdx] ?? gallery[0];
  const hasMultipleImages = gallery.length > 1;
  const hasVideo = Boolean(
    (property.media.instagramVideos && property.media.instagramVideos.length > 0) ||
      (property.media.youtubeVideos && property.media.youtubeVideos.length > 0)
  );
  const isPg = property.subtype === 'pg';
  const isRentOrLease = property.intent === 'rent' || property.intent === 'lease';

  const priceText = formatPropertyPrice(property.price, variant === 'grid');
  const perSqFt =
    property.price.amount &&
    property.price.frequency !== 'month' &&
    property.price.frequency !== 'bed'
      ? formatPricePerSqFt(property.price.amount, getPrimaryAreaSqFt(property.area))
      : null;

  const postedLabel = property.postedByType === 'owner' ? 'Owner' : 'Dealer';

  const advertiserName =
    property.advertiserProfile?.company ??
    property.advertiserProfile?.name ??
    postedLabel;

  const advertiserInitials = advertiserName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const relativeDate = formatRelativeUploadDate(property.updatedDate || property.postedDate);

  const allAmenities = Object.values(property.amenities).flat();
  const tenantPrefs = property.residential?.tenantPreference ?? [];
  const primaryTenantTag =
    tenantPrefs.includes('boys-only')
      ? TENANT_PREFERENCE_LABELS['boys-only']
      : tenantPrefs.includes('girls-only')
        ? TENANT_PREFERENCE_LABELS['girls-only']
        : tenantPrefs.includes('family-only') && isRentOrLease
          ? TENANT_PREFERENCE_LABELS['family-only']
          : null;

  const specChips: string[] = [];
  if (isPg) {
    if (property.residential?.bathrooms) specChips.push(`${property.residential.bathrooms} Bath`);
    if (property.furnishing) {
      specChips.push(
        property.furnishing === 'furnished'
          ? 'Furnished'
          : property.furnishing === 'semi-furnished'
            ? 'Semi-Furnished'
            : 'Unfurnished'
      );
    }
  } else if (property.category === 'residential' && property.residential) {
    if (property.residential.bhk) specChips.push(`${property.residential.bhk} BHK`);
    if (property.residential.bathrooms) specChips.push(`${property.residential.bathrooms} Bath`);
    if (property.residential.parking) specChips.push(property.residential.parking);
  } else if (property.category === 'commercial' && property.commercial) {
    if (property.commercial.floorNumber !== undefined) {
      specChips.push(
        property.commercial.floorNumber === 0
          ? 'Ground Floor'
          : `Floor ${property.commercial.floorNumber}`
      );
    }
    if (property.commercial.fitOut) specChips.push(property.commercial.fitOut);
  } else if (property.category === 'industrial' && property.industrial) {
    specChips.push(property.industrial.gidcStatus);
    if (property.industrial.clearHeightFt) specChips.push(`${property.industrial.clearHeightFt} ft Height`);
  } else if (property.category === 'land' && property.land) {
    specChips.push(`${property.land.landUse} Land`);
    if (property.land.roadWidthFt) specChips.push(`${property.land.roadWidthFt} ft Road`);
  }

  const nearbyList = property.nearbyLocations ?? [];
  const showBrochure = Boolean(property.brochureUrl || property.brochureTitle || property.has3DFloorPlan);

  const handlePrevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
  };

  const handleNextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i + 1) % gallery.length);
  };

  return (
    <>
      <article
        className={cn(
          'group flex h-full flex-col overflow-visible rounded-xl border border-[#E1E7EF] bg-white transition-all duration-200 hover:border-[#C2CEDD] hover:shadow-[0_12px_30px_rgba(20,34,56,0.09)]',
          variant === 'list' && 'md:flex-row'
        )}
      >
        {/* Image frame with mini carousel */}
        <div
          className={cn(
            'relative shrink-0 overflow-hidden bg-[#EEF2F7]',
            variant === 'list'
              ? 'aspect-[4/3] w-full rounded-t-xl md:rounded-l-xl md:rounded-tr-none md:aspect-auto md:w-[300px] lg:w-[320px]'
              : 'aspect-[4/3] w-full rounded-t-xl'
          )}
        >
          <Link
            href={`/property/${property.slug}`}
            className="block h-full w-full"
            aria-label={property.title}
          >
            <SafeImage
              src={activeImg?.url ?? ''}
              alt={activeImg?.alt ?? property.title}
              focalClass={activeImg?.focalClass}
              className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142238]/75 via-[#142238]/25 to-transparent"
            />
          </Link>

          {/* Top-left non-interactive tags (no Verified badge, no paid tiers) */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 max-w-[68%]">
            {primaryTenantTag && (
              <span className="rounded bg-[#142238]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {primaryTenantTag}
              </span>
            )}
            {property.zeroBrokerage && (
              <span className="rounded bg-[#EAF7F1]/95 border border-[#B9E2CE] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0F5132]">
                Zero Brokerage
              </span>
            )}
            {property.has3DFloorPlan && (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#142238]/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                <Box className="h-2.5 w-2.5" />
                3D
              </span>
            )}
          </div>

          {/* Save & Compare */}
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleCompare(property.id, property.title)}
              aria-pressed={comp}
              aria-label={comp ? `Remove ${property.title} from comparison` : `Add ${property.title} to comparison`}
              title={comp ? 'In comparison' : 'Compare property'}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors backdrop-blur-sm',
                comp
                  ? 'border-[#246BFD] bg-[#246BFD] text-white'
                  : 'border-white/60 bg-white/90 text-[#142238] hover:bg-white'
              )}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(property.id, property.title)}
              aria-pressed={fav}
              aria-label={fav ? `Remove ${property.title} from saved properties` : `Save ${property.title}`}
              title={fav ? 'Saved' : 'Save property'}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors backdrop-blur-sm',
                fav
                  ? 'border-[#C03221] bg-[#C03221] text-white'
                  : 'border-white/60 bg-white/90 text-[#142238] hover:bg-white'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', fav && 'fill-current')} />
            </button>
          </div>

          {/* Carousel arrows */}
          {hasMultipleImages && (
            <>
              <button
                type="button"
                aria-label="Previous property photo"
                onClick={handlePrevImg}
                className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#142238] shadow hover:bg-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next property photo"
                onClick={handleNextImg}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#142238] shadow hover:bg-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Bottom photo bar */}
          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-white">
            <span className="truncate">
              {property.intent === 'buy'
                ? property.constructionStatus
                  ? CONSTRUCTION_STATUS_LABELS[property.constructionStatus]
                  : 'For Sale'
                : `${property.intent === 'rent' ? 'For Rent' : 'For Lease'}${
                    property.furnishing === 'furnished' ? ' · Furnished' : ''
                  }`}
            </span>
            <div className="flex items-center gap-2 shrink-0 tabular-nums">
              {hasVideo && (
                <span className="inline-flex items-center gap-0.5 rounded bg-black/45 px-1.5 py-0.5 text-[10px]">
                  <Video className="h-3 w-3" />
                  Video
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 text-[10px]">
                <Camera className="h-3 w-3" />
                {imgIdx + 1}/{gallery.length}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-4 min-w-0">
          <div className="space-y-2.5 pb-3">
            {/* Tag row including interactive RERA hover QR popup */}
            <div className="flex min-h-[24px] flex-wrap items-center gap-1.5">
              {property.legal.reraNumber && (
                <ReraBadgePopup
                  reraNumber={property.legal.reraNumber}
                  reraPhase={property.legal.reraPhase}
                  reraPortalUrl={property.legal.reraPortalUrl}
                  reraNote={property.legal.reraNote}
                  compact
                />
              )}
              {property.furnishing === 'furnished' && (
                <span className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#263445]">
                  <Sparkles className="h-2.5 w-2.5 text-[#246BFD]" />
                  Furnished
                </span>
              )}
              {isPg && property.residential?.roomType && (
                <span className="rounded border border-[#D8E2F0] bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1857D6]">
                  {property.residential.roomType === 'private' ? 'Private Room' : 'Shared Room'}
                </span>
              )}
              <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                Demo
              </span>
            </div>

            {/* Title & Location */}
            <div>
              <Link href={`/property/${property.slug}`} className="block">
                <h3 className="text-[15px] sm:text-base font-bold leading-snug text-[#142238] transition-colors group-hover:text-[#246BFD] line-clamp-1">
                  {property.title}
                </h3>
              </Link>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#667386] min-w-0">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                <span className="truncate">
                  {property.subtypeLabel} in {property.locality}, {property.city}
                </span>
              </p>
            </div>

            {/* Price | Area Conversion Dropdown | Spec */}
            {variant === 'list' ? (
              <div className="flex flex-wrap md:flex-nowrap items-start gap-x-4 gap-y-2 border-y border-[#EEF2F7] py-2">
                <div className="min-w-0 shrink-0">
                  <p className="font-display text-[17px] font-bold tracking-tight text-[#142238] tabular-nums leading-tight whitespace-nowrap">
                    {priceText}
                  </p>
                  <p className="mt-0.5 min-h-[14px] text-[11px] font-medium text-[#667386] tabular-nums leading-tight whitespace-nowrap">
                    {isRentOrLease && property.price.depositLabel
                      ? `+ ${property.price.depositLabel}`
                      : perSqFt ?? '\u00A0'}
                  </p>
                </div>

                <div className="min-w-0 border-l border-[#E7ECF2] pl-3.5">
                  <AreaConversionDropdown area={property.area} compact />
                </div>

                {specChips.length > 0 && (
                  <div className="min-w-0 border-l border-[#E7ECF2] pl-3.5">
                    <p className="text-[13px] font-bold text-[#142238] leading-tight truncate">
                      {specChips[0]}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#667386] leading-tight truncate">
                      {specChips[1] ?? '\u00A0'}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5 border-y border-[#EEF2F7] py-2">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 shrink-0">
                    <p className="font-display text-[16px] font-bold tracking-tight text-[#142238] tabular-nums leading-tight whitespace-nowrap">
                      {priceText}
                    </p>
                    <p className="mt-0.5 min-h-[14px] text-[11px] font-medium text-[#667386] tabular-nums leading-tight truncate">
                      {isRentOrLease && property.price.depositLabel
                        ? `+ ${property.price.depositLabel}`
                        : perSqFt ?? '\u00A0'}
                    </p>
                  </div>

                  <div className="min-w-0 flex-1 border-l border-[#E7ECF2] pl-3">
                    <AreaConversionDropdown area={property.area} compact />
                  </div>
                </div>

                <div className="flex min-h-[18px] items-center gap-1.5 text-[12px] font-semibold text-[#263445] min-w-0">
                  {specChips.length > 0 ? (
                    specChips.slice(0, 2).map((chip, i) => (
                      <React.Fragment key={chip}>
                        {i > 0 && (
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            •
                          </span>
                        )}
                        <span className="truncate">{chip}</span>
                      </React.Fragment>
                    ))
                  ) : (
                    <span className="text-[#94A3B8] font-medium">{property.subtypeLabel}</span>
                  )}
                </div>
              </div>
            )}

            {/* Nearby Locations (for non-PG) or Amenities Chips (for PG/Rent) — strict single line */}
            {isPg && allAmenities.length > 0 ? (
              <div className="flex min-h-[24px] flex-nowrap items-center gap-1.5 min-w-0">
                <span className="shrink-0 text-[11px] font-semibold text-[#667386]">
                  Includes:
                </span>
                <div className="flex flex-1 min-w-0 items-center gap-1.5 overflow-hidden">
                  {allAmenities.slice(0, 2).map((item) => (
                    <span
                      key={item}
                      title={item}
                      className="min-w-0 truncate rounded border border-[#E7ECF2] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#526277]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                {allAmenities.length > 2 && (
                  <span className="shrink-0 rounded border border-[#E7ECF2] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-semibold text-[#667386] tabular-nums">
                    +{allAmenities.length - 2}
                  </span>
                )}
              </div>
            ) : nearbyList.length > 0 ? (
              <div className="flex min-h-[24px] flex-nowrap items-center gap-1.5 min-w-0">
                <span className="shrink-0 text-[11px] font-semibold text-[#667386]">
                  Nearby:
                </span>
                <div className="flex flex-1 min-w-0 items-center gap-1.5 overflow-hidden">
                  {nearbyList.slice(0, 2).map((loc) => (
                    <span
                      key={loc.name}
                      title={loc.name}
                      className="min-w-0 truncate rounded bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#263445]"
                    >
                      {loc.name}
                    </span>
                  ))}
                </div>
                {nearbyList.length > 2 && (
                  <span className="shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#667386] tabular-nums">
                    +{nearbyList.length - 2}
                  </span>
                )}
              </div>
            ) : (
              <div className="min-h-[24px]" aria-hidden="true" />
            )}

            <p className="min-h-[19px] text-xs leading-relaxed text-[#667386] line-clamp-1">
              {property.summary}
            </p>
          </div>

          {/* Advertiser Profile (EQUAL — NO tiers, NO verified tag) + Action Buttons */}
          <div
            className={cn(
              'mt-auto flex flex-col gap-2.5 border-t border-[#EEF2F7] pt-3',
              variant === 'list' && 'md:flex-row md:items-center md:justify-between'
            )}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] text-[11px] font-bold text-[#142238]"
              >
                {advertiserInitials || <UserRound className="h-4 w-4 text-[#526277]" />}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-[#667386] leading-tight">
                  {postedLabel} · {relativeDate}
                </p>
                <p
                  className={cn(
                    'truncate text-xs font-semibold text-[#142238]',
                    variant === 'list' ? 'max-w-[180px]' : 'max-w-full'
                  )}
                >
                  {advertiserName}
                </p>
              </div>
            </div>

            <div
              className={cn(
                'flex items-center gap-1.5',
                variant === 'list' ? 'shrink-0' : 'w-full'
              )}
            >
              {showBrochure && (
                <button
                  type="button"
                  onClick={() => setBrochureOpen(true)}
                  aria-label="Download brochure"
                  title="Brochure"
                  className={cn(
                    'inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#263445] hover:border-[#246BFD] hover:text-[#246BFD] transition-colors shrink-0',
                    variant === 'grid' && 'px-2'
                  )}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className={variant === 'list' ? 'hidden sm:inline' : 'sr-only'}>
                    Brochure
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className={cn(
                  'inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#246BFD] bg-white px-2.5 text-xs font-semibold text-[#246BFD] hover:bg-[#EEF4FF] transition-colors whitespace-nowrap',
                  variant === 'grid' && 'flex-1'
                )}
              >
                {unlocked ? 'View Demo No.' : 'View Number'}
              </button>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className={cn(
                  'inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[#246BFD] px-3 text-xs font-semibold text-white hover:bg-[#1857D6] transition-colors whitespace-nowrap',
                  variant === 'grid' && 'flex-1'
                )}
              >
                <Phone className="h-3 w-3" />
                <span>Contact</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      <EnquiryUnlockModal
        property={property}
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />
      <BrochureModal
        property={property}
        open={brochureOpen}
        onClose={() => setBrochureOpen(false)}
      />
    </>
  );
}
