'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  Layers,
  Loader2,
  Maximize2,
  Play,
  Video,
  X,
} from 'lucide-react';
import type { PropertyFloorPlan, PropertyMediaItem } from '@/types/property';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  parseYouTubeUrl,
  sanitizePhotoUrl,
  toInstagramEmbedUrl,
  type YouTubeEmbedResult,
} from '@/lib/embeds/url-converters';
import { cn } from '@/lib/utils';

type MediaType = 'photos' | 'youtube' | 'instagram';

interface NormalizedPhoto {
  url: string;
  alt: string;
  caption?: string;
  focalClass?: string;
}

interface NormalizedInstagramItem {
  rawUrl: string;
  kind: 'reel' | 'p' | 'tv';
  shortcode: string;
  embedUrl: string;
  permalink: string;
  orientation: 'vertical' | 'horizontal';
}

export interface PropertyGalleryProps {
  title: string;
  gallery?: PropertyMediaItem[];
  photos?: string[];
  youtubeVideos?: string[];
  instagramVideos?: string[];
  instagramVideoOrientations?: Record<string, 'vertical' | 'horizontal'>;
  floorPlans?: PropertyFloorPlan[];
  isDemoData?: boolean;
  /** 'auto' (default: deferred after page load & viewport intersection, no load button) or 'click'. */
  instagramLoadMode?: 'auto' | 'click';
}

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

function SlideBadge({
  label,
  current,
  total,
}: {
  label: string;
  current: number;
  total: number;
}) {
  return (
    <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 flex items-center gap-1.5 rounded-full bg-[#142238]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
      <span>{label}</span>
      <span className="tabular-nums text-white/75">
        {current + 1}/{total}
      </span>
    </div>
  );
}

function SlideArrows({
  label,
  count,
  onPrev,
  onNext,
}: {
  label: string;
  count: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (count <= 1) return null;
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label={`Previous ${label}`}
        className="absolute left-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E1E7EF]/80 bg-white/95 text-[#142238] shadow-sm transition-colors hover:bg-white hover:text-[#246BFD]"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label={`Next ${label}`}
        className="absolute right-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E1E7EF]/80 bg-white/95 text-[#142238] shadow-sm transition-colors hover:bg-white hover:text-[#246BFD]"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </>
  );
}

function SlideDots({
  label,
  count,
  current,
  onSelect,
  tone = 'dark',
}: {
  label: string;
  count: number;
  current: number;
  onSelect: (index: number) => void;
  tone?: 'dark' | 'light';
}) {
  if (count <= 1 || count > 10) return null;
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-full px-2 py-1 backdrop-blur-sm',
        tone === 'dark' ? 'bg-[#142238]/55' : 'border border-[#E1E7EF] bg-white/90'
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Go to ${label} ${i + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(i);
          }}
          className={cn(
            'h-1.5 rounded-full transition-all',
            i === current
              ? tone === 'dark'
                ? 'w-4 bg-white'
                : 'w-4 bg-[#246BFD]'
              : tone === 'dark'
                ? 'w-1.5 bg-white/55 hover:bg-white/80'
                : 'w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
          )}
        />
      ))}
    </div>
  );
}

export function PropertyGallery({
  title,
  gallery,
  photos,
  youtubeVideos,
  instagramVideos,
  instagramVideoOrientations,
  floorPlans,
  isDemoData = true,
  instagramLoadMode = 'auto',
}: PropertyGalleryProps) {
  const [sectionView, setSectionView] = useState<'media' | 'floorplans'>('media');
  const [isDesktop, setIsDesktop] = useState(true);

  const [photoIdx, setPhotoIdx] = useState(0);
  const [ytIdx, setYtIdx] = useState(0);
  const [igIdx, setIgIdx] = useState(0);

  const [ytLoaded, setYtLoaded] = useState(false);
  const [igLoaded, setIgLoaded] = useState(false);
  const [igIframeReady, setIgIframeReady] = useState(false);
  const [ytThumbReady, setYtThumbReady] = useState<Record<string, boolean>>({});

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lightboxTouchXRef = useRef<number | null>(null);
  const igFacadeRef = useRef<HTMLDivElement | null>(null);
  const ytThumbImgRef = useRef<HTMLImageElement | null>(null);

  // Filter and normalize all 3 optional media arrays
  const validPhotos = useMemo<NormalizedPhoto[]>(() => {
    const items: NormalizedPhoto[] = [];
    if (gallery && gallery.length > 0) {
      for (const item of gallery) {
        const cleanUrl = sanitizePhotoUrl(item.url);
        if (cleanUrl) {
          items.push({
            url: cleanUrl,
            alt: item.alt || title,
            caption: item.caption,
            focalClass: item.focalClass,
          });
        }
      }
    } else if (photos && photos.length > 0) {
      photos.forEach((raw, i) => {
        const cleanUrl = sanitizePhotoUrl(raw);
        if (cleanUrl) {
          items.push({ url: cleanUrl, alt: `${title} photo ${i + 1}` });
        }
      });
    }
    return items;
  }, [gallery, photos, title]);

  const validYouTube = useMemo<YouTubeEmbedResult[]>(() => {
    return (youtubeVideos ?? [])
      .map((raw) => parseYouTubeUrl(raw))
      .filter((item): item is YouTubeEmbedResult => item !== null);
  }, [youtubeVideos]);

  const validInstagram = useMemo<NormalizedInstagramItem[]>(() => {
    const items: NormalizedInstagramItem[] = [];
    for (const raw of instagramVideos ?? []) {
      const res = toInstagramEmbedUrl(raw);
      if (res.valid && res.embedUrl && res.permalink && res.kind && res.shortcode) {
        const orientation =
          instagramVideoOrientations?.[raw] ??
          instagramVideoOrientations?.[res.permalink] ??
          'vertical';
        items.push({
          rawUrl: raw,
          kind: res.kind,
          shortcode: res.shortcode,
          embedUrl: res.embedUrl,
          permalink: res.permalink,
          orientation,
        });
      }
    }
    return items;
  }, [instagramVideos, instagramVideoOrientations]);

  const availableTypes = useMemo<MediaType[]>(() => {
    const list: MediaType[] = [];
    if (validPhotos.length > 0) list.push('photos');
    if (validYouTube.length > 0) list.push('youtube');
    if (validInstagram.length > 0) list.push('instagram');
    return list;
  }, [validPhotos.length, validYouTube.length, validInstagram.length]);

  const [activeTab, setActiveTab] = useState<MediaType | null>(null);
  const resolvedActiveTab: MediaType | null =
    activeTab && availableTypes.includes(activeTab) ? activeTab : availableTypes[0] ?? null;

  const hasFloorPlans = Boolean(floorPlans && floorPlans.length > 0);
  const hasP = validPhotos.length > 0;
  const hasY = validYouTube.length > 0;
  const hasI = validInstagram.length > 0;
  const ytAllVertical = hasY && validYouTube.every((v) => v.orientation === 'vertical');
  const igAllVertical = hasI && validInstagram.every((v) => v.orientation === 'vertical');

  const safePhotoIdx = hasP ? photoIdx % validPhotos.length : 0;
  const safeYtIdx = hasY ? ytIdx % validYouTube.length : 0;
  const safeIgIdx = hasI ? igIdx % validInstagram.length : 0;

  const activeYt = validYouTube[safeYtIdx];
  const activeIg = validInstagram[safeIgIdx];

  // Track desktop (>= 1024px) vs mobile (< 1024px) breakpoint cleanly
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Reveal YouTube thumbnail only when it genuinely loaded (> 120px placeholder width)
  useEffect(() => {
    const img = ytThumbImgRef.current;
    if (!img || !activeYt) return;
    if (img.complete && img.naturalWidth > 120) {
      setYtThumbReady((prev) => (prev[activeYt.id] ? prev : { ...prev, [activeYt.id]: true }));
    }
  }, [activeYt, ytLoaded, isDesktop, resolvedActiveTab]);

  // Deferred automatic load for Instagram: wait for viewport intersection + page load + browser idle
  // so initial render & hero photos stay instant without showing a manual "Load" button.
  useEffect(() => {
    if (
      instagramLoadMode !== 'auto' ||
      igLoaded ||
      sectionView !== 'media' ||
      !hasI ||
      (!isDesktop && resolvedActiveTab !== 'instagram')
    ) {
      return;
    }

    const target = igFacadeRef.current;
    if (!target) return;

    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let timerId: number | null = null;
    let idleId: number | null = null;
    let onWindowLoad: (() => void) | null = null;

    const triggerIdleMount = () => {
      if (cancelled) return;
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(() => {
          if (!cancelled) setIgLoaded(true);
        }, { timeout: 1200 });
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setIgLoaded(true);
        }, 400);
      }
    };

    const scheduleAfterPageLoad = () => {
      if (cancelled) return;
      if (document.readyState === 'complete') {
        timerId = window.setTimeout(triggerIdleMount, 250);
      } else {
        onWindowLoad = () => {
          timerId = window.setTimeout(triggerIdleMount, 250);
        };
        window.addEventListener('load', onWindowLoad, { once: true });
      }
    };

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            observer = null;
            scheduleAfterPageLoad();
          }
        },
        { rootMargin: '150px 0px' }
      );
      observer.observe(target);
    } else {
      scheduleAfterPageLoad();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (onWindowLoad) window.removeEventListener('load', onWindowLoad);
      if (timerId !== null) window.clearTimeout(timerId);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [instagramLoadMode, igLoaded, sectionView, hasI, isDesktop, resolvedActiveTab, safeIgIdx]);

  // Lightbox keyboard navigation & scroll lock
  useEffect(() => {
    if (lightboxIndex === null || !hasP) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % validPhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + validPhotos.length) % validPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, hasP, validPhotos.length]);

  const stepPhotos = (delta: number) => {
    if (validPhotos.length <= 1) return;
    setPhotoIdx((prev) => (prev + delta + validPhotos.length) % validPhotos.length);
  };

  // Unmount only the YouTube iframe when changing slides so sibling media stays undisturbed
  const stepYouTube = (delta: number) => {
    if (validYouTube.length <= 1) return;
    setYtLoaded(false);
    setYtIdx((prev) => (prev + delta + validYouTube.length) % validYouTube.length);
  };

  // Unmount only the Instagram iframe when changing slides so sibling media stays undisturbed
  const stepInstagram = (delta: number) => {
    if (validInstagram.length <= 1) return;
    setIgIframeReady(false);
    setIgLoaded(false);
    setIgIdx((prev) => (prev + delta + validInstagram.length) % validInstagram.length);
  };

  // Switching mobile tabs unmounts active video iframes to stop background audio
  const handleSelectMobileTab = (next: MediaType) => {
    if (next === resolvedActiveTab) return;
    setYtLoaded(false);
    setIgIframeReady(false);
    setIgLoaded(false);
    setActiveTab(next);
  };

  // Switching between Media and Floor Plans unmounts active video iframes too
  const handleSectionView = (next: 'media' | 'floorplans') => {
    if (next === sectionView) return;
    if (next === 'floorplans') {
      setYtLoaded(false);
      setIgIframeReady(false);
      setIgLoaded(false);
    }
    setSectionView(next);
  };

  const handlePhotoTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handlePhotoTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || validPhotos.length <= 1) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepPhotos(dx < 0 ? 1 : -1);
    }
  };

  const handleLightboxTouchStart = (e: React.TouchEvent) => {
    lightboxTouchXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (e: React.TouchEvent) => {
    if (lightboxTouchXRef.current === null || validPhotos.length <= 1 || lightboxIndex === null) {
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? lightboxTouchXRef.current;
    const delta = endX - lightboxTouchXRef.current;
    if (delta < -45) setLightboxIndex((lightboxIndex + 1) % validPhotos.length);
    if (delta > 45) setLightboxIndex((lightboxIndex - 1 + validPhotos.length) % validPhotos.length);
    lightboxTouchXRef.current = null;
  };

  const renderPhotosCard = (sizeClass: string) => {
    const activePhoto = validPhotos[safePhotoIdx];
    return (
      <div
        data-slot="photos"
        onTouchStart={handlePhotoTouchStart}
        onTouchEnd={handlePhotoTouchEnd}
        className={cn(
          'relative overflow-hidden rounded-2xl border border-[#E1E7EF] bg-[#EEF2F7]',
          sizeClass
        )}
      >
        <div
          data-photos-track
          className="flex h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${safePhotoIdx * 100}%)` }}
        >
          {validPhotos.map((photo, i) => (
            <button
              key={`${photo.url}-${i}`}
              type="button"
              onClick={() => setLightboxIndex(i)}
              aria-label={`Open fullscreen gallery for photo ${i + 1}`}
              className="group relative h-full w-full shrink-0 text-left focus-visible:outline-offset-[-2px]"
            >
              <SafeImage
                src={photo.url}
                alt={photo.alt}
                focalClass={photo.focalClass}
                priority={i === 0}
                className="transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142238]/75 via-[#142238]/20 to-transparent"
              />
            </button>
          ))}
        </div>

        <SlideBadge label="Photos" current={safePhotoIdx} total={validPhotos.length} />

        <SlideArrows
          label="photo"
          count={validPhotos.length}
          onPrev={() => stepPhotos(-1)}
          onNext={() => stepPhotos(1)}
        />

        {/* Caption & fullscreen expand button */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2">
          {activePhoto?.caption ? (
            <span className="max-w-[60%] truncate rounded-lg bg-[#142238]/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {activePhoto.caption}
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setLightboxIndex(safePhotoIdx)}
            aria-label="View fullscreen photos"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-lg bg-[#142238]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#142238]"
          >
            <Maximize2 className="h-3 w-3" />
            <span className="hidden sm:inline">View all</span>
          </button>
        </div>

        {/* Dots */}
        {validPhotos.length > 1 && (
          <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
            <SlideDots
              label="photo"
              count={validPhotos.length}
              current={safePhotoIdx}
              onSelect={setPhotoIdx}
              tone="dark"
            />
          </div>
        )}
      </div>
    );
  };

  const renderYouTubeCard = (sizeClass: string) => {
    if (!activeYt) return null;
    const label = activeYt.orientation === 'vertical' ? 'YouTube Short' : 'YouTube';
    const thumbReady = Boolean(ytThumbReady[activeYt.id]);

    return (
      <div
        data-slot="youtube"
        className={cn(
          'relative overflow-hidden rounded-2xl border border-[#E1E7EF] bg-[#142238]',
          sizeClass
        )}
      >
        <div className="h-full w-full">
          {ytLoaded ? (
            <iframe
              key={activeYt.embedUrl}
              src={activeYt.embedUrl}
              title={`${title} ${label} ${safeYtIdx + 1}`}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
            />
          ) : (
            <button
              type="button"
              data-action="load-youtube"
              onClick={() => setYtLoaded(true)}
              aria-label={`Play ${label}: ${title}`}
              className="group relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#142238] via-[#1B2F4D] to-[#0F1B2E] p-4 text-center"
            >
              <img
                ref={ytThumbImgRef}
                src={activeYt.thumbnailUrl}
                alt={`${title} ${label} preview`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  if (e.currentTarget.naturalWidth > 120) {
                    setYtThumbReady((prev) => ({ ...prev, [activeYt.id]: true }));
                  }
                }}
                onError={() =>
                  setYtThumbReady((prev) => {
                    if (!prev[activeYt.id]) return prev;
                    const next = { ...prev };
                    delete next[activeYt.id];
                    return next;
                  })
                }
                className={cn(
                  'absolute inset-0 h-full w-full object-cover transition-all duration-300 group-hover:scale-[1.03]',
                  thumbReady ? 'opacity-80 group-hover:opacity-95' : 'opacity-0'
                )}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#142238]/35 transition-colors group-hover:bg-[#142238]/20"
              />
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-lg ring-4 ring-white/20 transition-transform duration-200 group-hover:scale-110">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="relative z-10 mt-3 rounded-full bg-[#142238]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                Click to play {label}
                {activeYt.startSeconds > 0 ? ` · from ${activeYt.startSeconds}s` : ''}
              </span>
            </button>
          )}
        </div>

        <SlideBadge label={label} current={safeYtIdx} total={validYouTube.length} />

        <SlideArrows
          label="YouTube video"
          count={validYouTube.length}
          onPrev={() => stepYouTube(-1)}
          onNext={() => stepYouTube(1)}
        />

        {/* Multi-video dots on facade */}
        {!ytLoaded && validYouTube.length > 1 && (
          <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
            <SlideDots
              label="YouTube video"
              count={validYouTube.length}
              current={safeYtIdx}
              onSelect={(index) => {
                if (index === safeYtIdx) return;
                setYtLoaded(false);
                setYtIdx(index);
              }}
              tone="dark"
            />
          </div>
        )}

        {/* Quick external link */}
        {!ytLoaded && (
          <a
            href={activeYt.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-lg bg-[#142238]/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#142238]"
          >
            <span>YouTube</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    );
  };

  const renderInstagramCard = (sizeClass: string) => {
    if (!activeIg) return null;
    const itemLabel = activeIg.kind === 'reel' ? 'Reel' : activeIg.kind === 'tv' ? 'Video' : 'Post';

    return (
      <div
        data-slot="instagram"
        className={cn(
          'relative flex flex-col overflow-hidden rounded-2xl border border-[#E1E7EF] bg-white',
          sizeClass
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col pt-10">
          {igLoaded ? (
            <>
              <div className="relative min-h-0 flex-1 bg-[#F8FAFC]">
                {!igIframeReady && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF4FF] p-5 text-center"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D8E2F0] bg-white text-[#246BFD] shadow-sm">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526277]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#246BFD]" />
                      <span>Loading Instagram {itemLabel}...</span>
                    </div>
                  </div>
                )}
                <iframe
                  key={activeIg.embedUrl}
                  src={activeIg.embedUrl}
                  title={`${title} Instagram ${itemLabel} ${safeIgIdx + 1}`}
                  onLoad={() => setIgIframeReady(true)}
                  className={cn(
                    'h-full w-full border-0 bg-[#F8FAFC] transition-opacity duration-300',
                    igIframeReady ? 'opacity-100' : 'opacity-0'
                  )}
                  loading="lazy"
                  scrolling="yes"
                  allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                />
              </div>
              <div className="shrink-0 border-t border-[#F0D59B] bg-[#FEF6E4] px-3 py-1.5 text-[11px] leading-snug text-[#7A5000]">
                If this post looks broken or unavailable, open it directly on Instagram.
              </div>
            </>
          ) : (
            <div
              ref={igFacadeRef}
              data-ig-facade
              className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF4FF] p-5 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8E2F0] bg-white text-[#246BFD] shadow-sm">
                <Instagram className="h-6 w-6" />
              </div>
              <div className="max-w-[240px] space-y-1">
                {instagramLoadMode === 'auto' ? (
                  <>
                    <p className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#142238]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#246BFD]" />
                      <span>Loading Instagram {itemLabel}...</span>
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#667386]">
                      Deferred briefly so page photos load first.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-[#142238]">
                      Instagram {itemLabel} Ready
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#667386]">
                      {isDemoData
                        ? 'Click to load embed on demand for faster browsing (sample link).'
                        : 'Loaded only on click to keep this page fast.'}
                    </p>
                  </>
                )}
              </div>
              {instagramLoadMode === 'click' && (
                <button
                  type="button"
                  data-action="load-instagram"
                  onClick={() => setIgLoaded(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#142238] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#246BFD]"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Load Instagram {itemLabel}</span>
                </button>
              )}
              {validInstagram.length > 1 && (
                <SlideDots
                  label="Instagram reel"
                  count={validInstagram.length}
                  current={safeIgIdx}
                  onSelect={(index) => {
                    if (index === safeIgIdx) return;
                    setIgIframeReady(false);
                    setIgLoaded(false);
                    setIgIdx(index);
                  }}
                  tone="light"
                />
              )}
            </div>
          )}

          {/* Footer link bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#E1E7EF] bg-[#F8FAFC] px-3 py-2 text-[11px]">
            <span className="truncate text-[#667386]">
              Instagram {itemLabel}
              {validInstagram.length > 1
                ? ` · ${safeIgIdx + 1} of ${validInstagram.length}`
                : activeIg.orientation === 'horizontal'
                  ? ' · 16:9'
                  : ''}
            </span>
            <a
              href={activeIg.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#246BFD] hover:underline"
            >
              <span>Open on Instagram</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <SlideBadge label="Instagram" current={safeIgIdx} total={validInstagram.length} />

        <SlideArrows
          label="Instagram embed"
          count={validInstagram.length}
          onPrev={() => stepInstagram(-1)}
          onNext={() => stepInstagram(1)}
        />
      </div>
    );
  };

  const renderDesktopGrid = () => {
    // 0 media types
    if (availableTypes.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-10 text-center text-sm font-medium text-[#667386]">
          No media added for this listing yet.
        </div>
      );
    }

    // All 3 media types present
    if (hasP && hasY && hasI) {
      if (ytAllVertical && igAllVertical) {
        // Vertical YouTube Shorts + Vertical Instagram Reels + Photos: 3 columns in 1 row on wide desktop (xl)
        // On lg (1024px–1279px), fall back to 2 columns stacked so Instagram stays >= 326px wide
        return (
          <div
            data-layout="bento-3col"
            className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(326px,370px)] xl:h-[540px] xl:grid-cols-[minmax(0,1.4fr)_minmax(250px,295px)_minmax(326px,360px)]"
          >
            {renderPhotosCard('min-h-[380px] lg:h-full')}
            <div className="flex flex-col gap-3 xl:contents">
              {renderYouTubeCard(
                'aspect-[9/16] max-h-[420px] w-full shrink-0 xl:aspect-auto xl:h-full xl:max-h-none'
              )}
              {renderInstagramCard('min-h-[380px] flex-1 xl:h-full xl:min-h-0')}
            </div>
          </div>
        );
      }

      // Any horizontal video (YouTube or Instagram) with all 3 types:
      // Keep the 2-column stacked layout (Photos hero left + stacked YouTube & Instagram right)
      return (
        <div
          data-layout="bento-2col-stacked"
          className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(326px,390px)] lg:items-stretch"
        >
          {renderPhotosCard('min-h-[380px] lg:h-full')}
          <div className="flex flex-col gap-3">
            {renderYouTubeCard(
              ytAllVertical ? 'aspect-[9/16] max-h-[420px] w-full shrink-0' : 'aspect-video w-full shrink-0'
            )}
            {renderInstagramCard(
              igAllVertical ? 'min-h-[380px] flex-1' : 'aspect-video min-h-[260px] w-full flex-1'
            )}
          </div>
        </div>
      );
    }

    // 2 media types present
    if (hasP && hasY) {
      return ytAllVertical ? (
        // Photos + vertical YouTube Shorts only: side by side (2 columns, 1 row)
        <div
          data-layout="side-by-side-yt-vert"
          className="grid grid-cols-1 gap-3 lg:h-[540px] lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]"
        >
          {renderPhotosCard('min-h-[340px] lg:h-full')}
          {renderYouTubeCard('aspect-[9/16] max-h-[540px] w-full lg:aspect-auto lg:h-full')}
        </div>
      ) : (
        // Photos + horizontal YouTube video: 2 rows, 1 column (full-width stacked)
        <div data-layout="rows-2-col-1" className="grid grid-cols-1 gap-3">
          {renderPhotosCard('aspect-[16/9] max-h-[520px] w-full')}
          {renderYouTubeCard('aspect-video max-h-[600px] w-full')}
        </div>
      );
    }

    if (hasP && hasI) {
      return igAllVertical ? (
        // Photos + vertical Instagram Reels/Posts only: side by side (2 columns, 1 row)
        <div
          data-layout="side-by-side-ig"
          className="grid grid-cols-1 gap-3 lg:h-[520px] lg:grid-cols-[minmax(0,1fr)_minmax(326px,380px)]"
        >
          {renderPhotosCard('min-h-[340px] lg:h-full')}
          {renderInstagramCard('min-h-[420px] lg:h-full')}
        </div>
      ) : (
        // Photos + horizontal Instagram video: 2 rows, 1 column (full-width stacked)
        <div data-layout="rows-2-col-1" className="grid grid-cols-1 gap-3">
          {renderPhotosCard('aspect-[16/9] max-h-[520px] w-full')}
          {renderInstagramCard('aspect-video min-h-[380px] max-h-[580px] w-full')}
        </div>
      );
    }

    if (hasY && hasI) {
      return ytAllVertical && igAllVertical ? (
        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-3 lg:h-[540px] lg:grid-cols-[minmax(260px,320px)_minmax(326px,360px)] lg:justify-center">
          {renderYouTubeCard('aspect-[9/16] max-h-[540px] w-full lg:aspect-auto lg:h-full')}
          {renderInstagramCard('min-h-[420px] lg:h-full')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:h-[500px] lg:grid-cols-[minmax(0,1.4fr)_minmax(326px,380px)]">
          {renderYouTubeCard('aspect-video w-full lg:aspect-auto lg:h-full')}
          {renderInstagramCard('min-h-[420px] lg:h-full')}
        </div>
      );
    }

    // Single media type (Photos expands full width, zero empty side strip)
    if (hasP) {
      return renderPhotosCard('aspect-[4/3] sm:aspect-[16/9] max-h-[540px] w-full');
    }

    if (hasY) {
      return ytAllVertical
        ? renderYouTubeCard('mx-auto aspect-[9/16] max-h-[600px] w-full max-w-[340px]')
        : renderYouTubeCard('mx-auto aspect-video w-full max-w-4xl');
    }

    return igAllVertical
      ? renderInstagramCard('mx-auto h-[540px] w-full max-w-[380px]')
      : renderInstagramCard('mx-auto aspect-video min-h-[420px] w-full max-w-3xl');
  };

  const renderMobileTabs = () => {
    if (availableTypes.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm font-medium text-[#667386]">
          No media added for this listing yet.
        </div>
      );
    }

    const tabLabels: Record<MediaType, string> = {
      photos: `Photos (${validPhotos.length})`,
      youtube: `YouTube (${validYouTube.length})`,
      instagram: `Instagram (${validInstagram.length})`,
    };

    const gridColsClass =
      availableTypes.length === 3 ? 'grid-cols-3' : availableTypes.length === 2 ? 'grid-cols-2' : 'grid-cols-1';

    return (
      <div>
        {availableTypes.length > 1 && (
          <div
            role="tablist"
            aria-label="Property media types"
            className={cn(
              'mb-2.5 grid gap-1 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-1',
              gridColsClass
            )}
          >
            {availableTypes.map((type) => {
              const active = resolvedActiveTab === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectMobileTab(type)}
                  className={cn(
                    'rounded-lg px-2 py-2 text-xs font-semibold transition-all',
                    active
                      ? 'bg-white text-[#142238] shadow-sm'
                      : 'text-[#667386] hover:text-[#142238]'
                  )}
                >
                  {tabLabels[type]}
                </button>
              );
            })}
          </div>
        )}

        {resolvedActiveTab === 'photos' && renderPhotosCard('aspect-[4/3] sm:aspect-[16/10] w-full')}

        {resolvedActiveTab === 'youtube' &&
          activeYt &&
          (activeYt.orientation === 'vertical'
            ? renderYouTubeCard('mx-auto aspect-[9/16] max-h-[560px] w-full max-w-[340px]')
            : renderYouTubeCard('aspect-video w-full'))}

        {resolvedActiveTab === 'instagram' &&
          activeIg &&
          (activeIg.orientation === 'horizontal'
            ? renderInstagramCard('aspect-video min-h-[300px] w-full')
            : renderInstagramCard('mx-auto h-[500px] w-full max-w-[400px]'))}
      </div>
    );
  };

  const totalVideos = validYouTube.length + validInstagram.length;

  return (
    <div className="space-y-3">
      {/* Optional switch to schematic floor plans */}
      {hasFloorPlans && (
        <div className="inline-flex rounded-lg border border-[#E1E7EF] bg-white p-1">
          <button
            type="button"
            onClick={() => handleSectionView('media')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors',
              sectionView === 'media'
                ? 'bg-[#142238] text-white'
                : 'text-[#667386] hover:text-[#142238]'
            )}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>
              Photos{totalVideos > 0 ? ' & Video' : ''} ({validPhotos.length}
              {totalVideos > 0 ? ` + ${totalVideos}` : ''})
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleSectionView('floorplans')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors',
              sectionView === 'floorplans'
                ? 'bg-[#142238] text-white'
                : 'text-[#667386] hover:text-[#142238]'
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Floor Plans ({floorPlans!.length})</span>
          </button>
        </div>
      )}

      {sectionView === 'media' ? (
        isDesktop ? (
          renderDesktopGrid()
        ) : (
          renderMobileTabs()
        )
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
                    className="flex min-h-[72px] flex-col justify-between rounded-lg border border-dashed border-[#94A3B8] bg-white p-3"
                  >
                    <span className="text-xs font-bold text-[#142238]">{room.name}</span>
                    <span className="text-[11px] font-medium tabular-nums text-[#667386]">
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

      {/* Fullscreen Photo Lightbox */}
      {lightboxIndex !== null && hasP && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property image gallery"
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
          className="fixed inset-0 z-[90] flex flex-col bg-[#0C1524]/95 text-white"
        >
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4 sm:px-6">
            <span className="text-sm font-medium tabular-nums">
              {lightboxIndex + 1} of {validPhotos.length} photos
              {isDemoData ? ' · Illustrative image' : ''}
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

          <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8">
            {validPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + validPhotos.length) % validPhotos.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <div className="flex max-h-full w-full max-w-5xl flex-col items-center">
              <img
                src={validPhotos[lightboxIndex].url}
                alt={validPhotos[lightboxIndex].alt}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto rounded-lg object-contain"
              />
              {validPhotos[lightboxIndex].caption && (
                <p className="mt-3 text-center text-sm text-[#CBD5E1]">
                  {validPhotos[lightboxIndex].caption}
                </p>
              )}
            </div>

            {validPhotos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % validPhotos.length)}
                aria-label="Next photo"
                className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-6"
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
