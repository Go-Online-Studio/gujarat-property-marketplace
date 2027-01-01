'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CarouselRailProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  slideClassName?: string;
}

export function CarouselRail({
  title,
  subtitle,
  action,
  children,
  className,
  slideClassName = 'flex-[0_0_84%] sm:flex-[0_0_46%] lg:flex-[0_0_32%] xl:flex-[0_0_31%] min-w-0',
}: CarouselRailProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: false,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    queueMicrotask(syncButtons);
    emblaApi.on('init', syncButtons);
    emblaApi.on('select', syncButtons);
    emblaApi.on('reInit', syncButtons);
    return () => {
      emblaApi.off('init', syncButtons);
      emblaApi.off('select', syncButtons);
      emblaApi.off('reInit', syncButtons);
    };
  }, [emblaApi, syncButtons]);

  const items = React.Children.toArray(children);
  if (items.length === 0) return null;

  return (
    <section className={cn('w-full', className)} aria-label={title}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-[#667386]">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {action}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canPrev}
              aria-label={`Previous ${title}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E7EF] bg-white text-[#142238] transition-colors hover:border-[#CBD5E1] hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              disabled={!canNext}
              aria-label={`Next ${title}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E7EF] bg-white text-[#142238] transition-colors hover:border-[#CBD5E1] hover:bg-[#EEF2F7] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex items-stretch gap-4 sm:gap-5">
          {items.map((child, idx) => (
            <div key={idx} className={cn('flex flex-col', slideClassName)}>
              {child}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
