'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Layers, X } from 'lucide-react';
import type { PropertyFloorPlan, PropertyMediaItem } from '@/types/property';
import { SafeImage } from '@/components/ui/SafeImage';
import { cn } from '@/lib/utils';

interface PropertyGalleryProps {
  title: string;
  gallery: PropertyMediaItem[];
  floorPlans?: PropertyFloorPlan[];
}

export function PropertyGallery({
  title,
  gallery,
  floorPlans,
}: PropertyGalleryProps) {
  const [activeTab, setActiveTab] = useState<'photos' | 'floorplans'>('photos');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const hasFloorPlans = Boolean(floorPlans && floorPlans.length > 0);
  const count = gallery.length;

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % count));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, count]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || lightboxIndex === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (delta < -45) setLightboxIndex((lightboxIndex + 1) % count);
    if (delta > 45) setLightboxIndex((lightboxIndex - 1 + count) % count);
    touchStartX.current = null;
  };

  return (
    <div className="space-y-3">
      {/* Tabs rendered only if >1 media type actually exists */}
      {hasFloorPlans && (
        <div className="inline-flex rounded-lg border border-[#E1E7EF] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'photos'
                ? 'bg-[#142238] text-white'
                : 'text-[#667386] hover:text-[#142238]'
            )}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Photos ({count})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('floorplans')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'floorplans'
                ? 'bg-[#142238] text-white'
                : 'text-[#667386] hover:text-[#142238]'
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Floor Plans ({floorPlans!.length})</span>
          </button>
        </div>
      )}

      {activeTab === 'photos' ? (
        <div className={cn('grid gap-2.5 overflow-hidden rounded-2xl', count >= 2 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1')}>
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            aria-label={`Open full gallery for ${title}`}
            className={cn(
              'group relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2F7] text-left focus-visible:outline-offset-[-2px]',
              count >= 2 && 'md:col-span-2 md:aspect-[16/10]'
            )}
          >
            <SafeImage
              src={gallery[0]?.url ?? ''}
              alt={gallery[0]?.alt ?? title}
              focalClass={gallery[0]?.focalClass}
              priority
              className="transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#142238]/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm tabular-nums">
              <Camera className="h-3.5 w-3.5" />
              <span>View {count} {count === 1 ? 'photo' : 'photos'}</span>
            </span>
          </button>

          {count >= 2 && (
            <div className="hidden md:flex flex-col gap-2.5">
              {gallery.slice(1, 3).map((img, i) => (
                <button
                  key={img.url + i}
                  type="button"
                  onClick={() => setLightboxIndex(i + 1)}
                  aria-label={`Open photo ${i + 2} of ${count}`}
                  className="group relative flex-1 overflow-hidden bg-[#EEF2F7]"
                >
                  <SafeImage
                    src={img.url}
                    alt={img.alt}
                    focalClass={img.focalClass}
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {floorPlans!.map((fp, idx) => (
            <div key={fp.label + idx} className="rounded-2xl border border-[#E1E7EF] bg-white p-5">
              <div className="mb-3">
                <h3 className="text-base font-bold text-[#142238]">{fp.label}</h3>
                <p className="text-xs text-[#667386]">
                  {fp.configuration} · {fp.areaText}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#CBD5E1] bg-[#F5F7FA] p-4">
                {fp.rooms.map((room) => (
                  <div
                    key={room.name}
                    className="flex flex-col justify-between rounded-lg border border-dashed border-[#94A3B8] bg-white p-3 min-h-[72px]"
                  >
                    <span className="text-xs font-bold text-[#142238]">{room.name}</span>
                    <span className="text-[11px] font-medium text-[#667386] tabular-nums">
                      {room.dimensions}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] text-[#667386]">
                Illustrative schematic room layout — not drawn to architectural scale.
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property image gallery"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[90] flex flex-col bg-[#0C1524]/95 text-white"
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 border-b border-white/10">
            <span className="text-sm font-medium tabular-nums">
              {lightboxIndex + 1} of {count} photos · Illustrative image
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center p-4 sm:p-8 min-h-0">
            {count > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex - 1 + count) % count)}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <div className="max-h-full max-w-5xl w-full flex flex-col items-center">
              <img
                src={gallery[lightboxIndex].url}
                alt={gallery[lightboxIndex].alt}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto rounded-lg object-contain"
              />
              {gallery[lightboxIndex].caption && (
                <p className="mt-3 text-sm text-[#CBD5E1] text-center">
                  {gallery[lightboxIndex].caption}
                </p>
              )}
            </div>

            {count > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % count)}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
