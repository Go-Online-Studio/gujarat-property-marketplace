'use client';

import React from 'react';
import Link from 'next/link';
import { Camera, GitCompareArrows, Heart, MapPin } from 'lucide-react';
import type { PropertyRecord } from '@/types/property';
import { formatPropertyPrice, formatPricePerSqFt } from '@/lib/format/currency';
import { formatPropertyPrimaryArea, getPrimaryAreaSqFt } from '@/lib/format/area';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { SafeImage } from '@/components/ui/SafeImage';
import { cn } from '@/lib/utils';

interface PropertyCardProps {
  property: PropertyRecord;
  variant?: 'grid' | 'list';
}

export function PropertyCard({ property, variant = 'grid' }: PropertyCardProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, hydrated } = usePreferences();
  const fav = hydrated && isFavorite(property.id);
  const comp = hydrated && isCompared(property.id);

  const cover = property.media.gallery[0];
  const primaryAreaText = formatPropertyPrimaryArea(property.area);
  const priceText = formatPropertyPrice(property.price, variant === 'grid');
  const perSqFt =
    property.price.amount && property.price.frequency !== 'month'
      ? formatPricePerSqFt(property.price.amount, getPrimaryAreaSqFt(property.area))
      : null;

  // Build category-specific spec line strictly from actual populated fields
  const specParts: string[] = [];
  if (property.category === 'residential' && property.residential) {
    if (property.residential.bhk) specParts.push(`${property.residential.bhk} BHK`);
    if (property.residential.bathrooms) specParts.push(`${property.residential.bathrooms} Bath`);
    if (property.residential.parking) specParts.push(`${property.residential.parking} Parking`);
  } else if (property.category === 'commercial' && property.commercial) {
    if (property.commercial.floorNumber !== undefined) {
      specParts.push(
        property.commercial.floorNumber === 0
          ? 'Ground Floor'
          : `Floor ${property.commercial.floorNumber}`
      );
    }
    if (property.commercial.fitOut) specParts.push(property.commercial.fitOut);
    if (property.commercial.frontageFt) specParts.push(`${property.commercial.frontageFt} ft Frontage`);
  } else if (property.category === 'industrial' && property.industrial) {
    specParts.push(property.industrial.gidcStatus);
    if (property.industrial.clearHeightFt) specParts.push(`${property.industrial.clearHeightFt} ft Height`);
    if (property.industrial.powerCapacity) {
      specParts.push(property.industrial.powerCapacity.split('(')[0].trim());
    }
  } else if (property.category === 'land' && property.land) {
    specParts.push(`${property.land.landUse} Land`);
    if (property.land.roadWidthFt) specParts.push(`${property.land.roadWidthFt} ft Road`);
    if (property.land.cornerPlot) specParts.push('Corner Plot');
  }

  const intentLabel =
    property.intent === 'buy'
      ? 'For Sale'
      : property.intent === 'rent'
        ? 'For Rent'
        : 'For Lease';

  const statusLabel = property.possessionLabel
    ? property.possessionLabel
    : property.constructionStatus === 'ready-to-move'
      ? 'Ready to Move'
      : property.constructionStatus === 'under-construction'
        ? 'Under Construction'
        : property.constructionStatus === 'resale'
          ? 'Resale'
          : property.constructionStatus === 'new-booking'
            ? 'New Booking'
            : null;

  const postedLabel =
    property.postedByType === 'owner'
      ? 'Owner'
      : property.postedByType === 'builder'
        ? 'Builder'
        : 'Dealer';

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-[#E1E7EF] bg-white transition-all duration-200 hover:border-[#C2CEDD] hover:shadow-[0_10px_28px_rgba(20,34,56,0.08)]',
        variant === 'list' && 'md:flex-row'
      )}
    >
      {/* Image frame */}
      <div
        className={cn(
          'relative shrink-0 overflow-hidden bg-[#EEF2F7]',
          variant === 'list' ? 'aspect-[4/3] w-full md:aspect-auto md:w-[300px] lg:w-[330px]' : 'aspect-[4/3] w-full'
        )}
      >
        <Link href={`/property/${property.slug}`} className="block h-full w-full" aria-label={property.title}>
          <SafeImage
            src={cover?.url ?? ''}
            alt={cover?.alt ?? property.title}
            focalClass={cover?.focalClass}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142238]/65 via-[#142238]/20 to-transparent"
          />
        </Link>

        {/* Bottom quiet metadata on photo */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
          <span>
            {intentLabel}
            {statusLabel ? ` · ${statusLabel}` : ''}
          </span>
          {property.media.gallery.length > 1 && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              {property.media.gallery.length}
            </span>
          )}
        </div>

        {/* Save & Compare interactive icon buttons */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleCompare(property.id, property.title)}
            aria-pressed={comp}
            aria-label={comp ? `Remove ${property.title} from comparison` : `Add ${property.title} to comparison`}
            title={comp ? 'In comparison' : 'Compare property'}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors backdrop-blur-sm',
              comp
                ? 'border-[#246BFD] bg-[#246BFD] text-white'
                : 'border-white/60 bg-white/90 text-[#142238] hover:bg-white'
            )}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(property.id, property.title)}
            aria-pressed={fav}
            aria-label={fav ? `Remove ${property.title} from saved properties` : `Save ${property.title}`}
            title={fav ? 'Saved' : 'Save property'}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors backdrop-blur-sm',
              fav
                ? 'border-[#C03221] bg-[#C03221] text-white'
                : 'border-white/60 bg-white/90 text-[#142238] hover:bg-white'
            )}
          >
            <Heart className={cn('h-4 w-4', fav && 'fill-current')} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 min-w-0">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#667386]">
            <span className="truncate font-medium">
              {property.subtypeLabel}
              <span aria-hidden="true"> · </span>
              {postedLabel}
            </span>
            <span className="shrink-0">Demo</span>
          </div>

          <Link href={`/property/${property.slug}`} className="mt-1.5 block">
            <h3 className="text-base font-bold leading-snug text-[#142238] transition-colors group-hover:text-[#246BFD] line-clamp-2">
              {property.title}
            </h3>
          </Link>

          <p className="mt-1 flex items-center gap-1 text-sm text-[#667386] min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <span className="truncate">
              {property.locality}, {property.city}
            </span>
          </p>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="font-display text-lg font-bold tracking-tight text-[#142238] tabular-nums">
              {priceText}
            </span>
            {perSqFt && (
              <span className="text-xs text-[#667386] tabular-nums">{perSqFt}</span>
            )}
          </div>

          <p className="mt-2 text-sm text-[#263445] tabular-nums">{primaryAreaText}</p>

          {specParts.length > 0 && (
            <p className="mt-1 text-xs text-[#667386] truncate">
              {specParts.join(' · ')}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#EEF2F7] pt-3 gap-2">
          <span className="text-xs text-[#667386] truncate">
            {property.price.negotiable ? 'Negotiable' : property.price.maintenanceMonthly ? 'Maintenance extra' : 'Illustrative listing'}
          </span>
          <Link
            href={`/property/${property.slug}`}
            className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] transition-colors whitespace-nowrap shrink-0"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
