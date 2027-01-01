'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Building,
  ChevronDown,
  GitCompareArrows,
  Heart,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MEGA_MENUS, type MegaMenuSection } from './menu-data';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { cn } from '@/lib/utils';

export function SiteHeader() {
  const pathname = usePathname();
  const { favorites, compareIds, hydrated } = usePreferences();
  const [openMenuId, setOpenMenuId] = useState<MegaMenuSection['id'] | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>('buyers');
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const activeMenu = MEGA_MENUS.find((m) => m.id === openMenuId) ?? null;

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpenMenuId(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const scheduleOpen = (id: MegaMenuSection['id']) => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setOpenMenuId(id), 90);
  };

  const scheduleClose = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setOpenMenuId(null), 150);
  };

  const cancelClose = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
  };

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={scheduleClose}
        className={cn(
          'sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-md transition-colors duration-200',
          scrolled ? 'border-[#CBD5E1] shadow-[0_2px_10px_rgba(20,34,56,0.06)]' : 'border-[#E1E7EF]'
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2 text-[#142238] whitespace-nowrap shrink-0 focus-visible:outline-offset-4"
            aria-label="Kshetra home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#142238] text-white">
              <Building className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Kshetra</span>
          </Link>

          {/* Zone 2: Desktop Mega-Menu Triggers */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1"
          >
            {MEGA_MENUS.map((menu) => {
              const isOpen = openMenuId === menu.id;
              return (
                <button
                  key={menu.id}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mega-menu-${menu.id}`}
                  onMouseEnter={() => scheduleOpen(menu.id)}
                  onFocus={() => cancelClose()}
                  onClick={() => setOpenMenuId(isOpen ? null : menu.id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors',
                    isOpen
                      ? 'bg-[#EEF4FF] text-[#246BFD]'
                      : 'text-[#263445] hover:bg-[#F5F7FA] hover:text-[#142238]'
                  )}
                >
                  <span>{menu.label}</span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 transition-transform duration-150',
                      isOpen && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Saved / Compare / Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/favorites"
              aria-label={`Saved properties (${hydrated ? favorites.length : 0})`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[#263445] hover:bg-[#F5F7FA] hover:text-[#142238] transition-colors whitespace-nowrap shrink-0"
            >
              <Heart className="h-4 w-4" />
              <span className="hidden xl:inline">Saved</span>
              {hydrated && favorites.length > 0 && (
                <span className="text-xs font-semibold tabular-nums text-[#246BFD]">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link
              href="/compare"
              aria-label={`Compare properties (${hydrated ? compareIds.length : 0})`}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[#263445] hover:bg-[#F5F7FA] hover:text-[#142238] transition-colors whitespace-nowrap shrink-0"
            >
              <GitCompareArrows className="h-4 w-4" />
              <span className="hidden xl:inline">Compare</span>
              {hydrated && compareIds.length > 0 && (
                <span className="text-xs font-semibold tabular-nums text-[#246BFD]">
                  {compareIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/admin"
              aria-label="Main Admin Console"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E1E7EF] px-2.5 text-sm font-medium text-[#263445] hover:bg-[#F5F7FA] hover:text-[#142238] transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-4 w-4 text-[#246BFD]" />
              <span className="hidden xl:inline">Admin</span>
            </Link>

            <Link
              href="/sell"
              className="hidden md:inline-flex h-9 items-center justify-center rounded-lg bg-[#246BFD] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1857D6] whitespace-nowrap shrink-0"
            >
              Sell / Rent Property
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E1E7EF] text-[#142238] hover:bg-[#F5F7FA] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Desktop 3-Column Mega Menu Panel */}
        {activeMenu && (
          <div
            id={`mega-menu-${activeMenu.id}`}
            role="region"
            aria-label={`${activeMenu.label} menu`}
            onMouseEnter={cancelClose}
            className="hidden lg:block absolute left-0 right-0 top-full z-50 border-b border-[#CBD5E1] bg-white shadow-[0_18px_40px_rgba(20,34,56,0.12)]"
            style={{ animation: 'megaDrop 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <div className="container-page grid grid-cols-12 gap-8 py-7">
              {/* Left Column */}
              <div className="col-span-3 border-r border-[#E1E7EF] pr-6">
                <p className="mb-3 text-xs font-semibold text-[#667386]">
                  {activeMenu.leftTitle}
                </p>
                <ul className="space-y-1">
                  {activeMenu.leftLinks.map((item) => (
                    <li key={item.href + item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenuId(null)}
                        className="block rounded-md px-2.5 py-1.5 text-sm font-medium text-[#142238] transition-colors hover:bg-[#EEF4FF] hover:text-[#246BFD]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Middle Column */}
              <div className="col-span-5 grid grid-cols-2 gap-6">
                {activeMenu.middleGroups.map((group) => (
                  <div key={group.heading}>
                    <p className="mb-3 text-xs font-semibold text-[#667386]">
                      {group.heading}
                    </p>
                    <ul className="space-y-1.5">
                      {group.links.map((item) => (
                        <li key={item.href + item.label}>
                          <Link
                            href={item.href}
                            onClick={() => setOpenMenuId(null)}
                            className="block text-sm text-[#263445] transition-colors hover:text-[#246BFD]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Right Featured Panel */}
              <div className="col-span-4 rounded-xl bg-[#F5F7FA] border border-[#E1E7EF] p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#246BFD]">
                    {activeMenu.featured.kicker}
                  </p>
                  <h3 className="mt-1.5 text-base font-bold text-[#142238]">
                    {activeMenu.featured.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#667386]">
                    {activeMenu.featured.body}
                  </p>
                  {activeMenu.featured.links.length > 0 && (
                    <ul className="mt-4 space-y-1.5">
                      {activeMenu.featured.links.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setOpenMenuId(null)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#142238] hover:text-[#246BFD]"
                          >
                            <span>{item.label}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <Link
                  href={activeMenu.featured.ctaHref}
                  onClick={() => setOpenMenuId(null)}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#142238] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#246BFD]"
                >
                  <span>{activeMenu.featured.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Subtle backdrop overlay when desktop mega menu is open */}
      {activeMenu && (
        <div
          aria-hidden="true"
          onClick={() => setOpenMenuId(null)}
          className="hidden lg:block fixed inset-0 top-16 z-40 bg-[#142238]/20 backdrop-blur-[1px]"
        />
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="absolute inset-0 bg-[#142238]/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E1E7EF] px-5">
              <span className="font-display text-lg font-bold text-[#142238]">Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E1E7EF] text-[#142238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="mb-4 grid grid-cols-2 gap-2">
                <Link
                  href="/favorites"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#E1E7EF] py-2.5 text-sm font-medium text-[#142238]"
                >
                  <Heart className="h-4 w-4" />
                  <span>Saved ({hydrated ? favorites.length : 0})</span>
                </Link>
                <Link
                  href="/compare"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#E1E7EF] py-2.5 text-sm font-medium text-[#142238]"
                >
                  <GitCompareArrows className="h-4 w-4" />
                  <span>Compare ({hydrated ? compareIds.length : 0})</span>
                </Link>
              </div>

              <div className="divide-y divide-[#E1E7EF] border-y border-[#E1E7EF]">
                {MEGA_MENUS.map((section) => {
                  const expanded = mobileExpandedId === section.id;
                  return (
                    <div key={section.id}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setMobileExpandedId(expanded ? null : section.id)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-base font-semibold text-[#142238]"
                      >
                        <span>{section.label}</span>
                        <ChevronDown
                          className={cn(
                            'h-4 w-4 text-[#667386] transition-transform',
                            expanded && 'rotate-180'
                          )}
                        />
                      </button>
                      {expanded && (
                        <div className="pb-4 pl-2 space-y-1">
                          {section.leftLinks.map((link) => (
                            <Link
                              key={link.href + link.label}
                              href={link.href}
                              onClick={() => setMobileOpen(false)}
                              className="block rounded-md px-3 py-2 text-sm text-[#263445] hover:bg-[#F5F7FA]"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 px-1 text-sm text-[#667386]">
                <Link href="/locations" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">Locations</Link>
                <Link href="/properties" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">All Listings</Link>
                <Link href="/about" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">About</Link>
                <Link href="/contact" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">Contact</Link>
                <Link href="/faq" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">FAQ</Link>
                <Link href="/admin" onClick={() => setMobileOpen(false)} className="font-semibold text-[#246BFD] hover:text-[#1857D6]">Main Admin</Link>
                <Link href="/services" onClick={() => setMobileOpen(false)} className="hover:text-[#142238]">Services</Link>
              </div>
            </div>

            <div className="border-t border-[#E1E7EF] p-4">
              <Link
                href="/sell"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-lg bg-[#246BFD] text-sm font-semibold text-white hover:bg-[#1857D6]"
              >
                Sell / Rent Property Enquiry
              </Link>
              <p className="mt-2 text-center text-xs text-[#667386]">
                Demo prototype — enquiries are not published.
              </p>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes megaDrop {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
