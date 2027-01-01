'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Info, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface ReraBadgePopupProps {
  reraNumber?: string;
  reraPhase?: string;
  reraPortalUrl?: string;
  reraNote?: string;
  compact?: boolean;
  label?: string;
}

export function ReraBadgePopup({
  reraNumber,
  reraPhase = 'Phase 1',
  reraPortalUrl = 'https://gujrera.gujarat.gov.in/',
  reraNote,
  compact = false,
  label = 'RERA',
}: ReraBadgePopupProps) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDemoRef = reraNumber ? reraNumber.startsWith('DEMO-') : true;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  if (!reraNumber) return null;

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label="View RERA registration details and QR code"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const next = !pinned;
          setPinned(next);
          setOpen(next);
        }}
        onFocus={() => setOpen(true)}
        className={`inline-flex items-center gap-1 rounded font-bold tracking-wide transition-colors cursor-pointer ${
          compact
            ? 'bg-[#0F766E] px-1.5 py-0.5 text-[10px] text-white hover:bg-[#0D625C]'
            : 'bg-[#0F766E] px-2.5 py-1 text-xs text-white hover:bg-[#0D625C]'
        }`}
      >
        <ShieldCheck className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} />
        <span>{label}</span>
        <Info className={compact ? 'h-2.5 w-2.5 opacity-85' : 'h-3 w-3 opacity-85'} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="RERA Details"
          className="absolute left-0 top-full z-[65] mt-2 w-[290px] sm:w-[348px] rounded-xl border border-[#CBD5E1] bg-white p-4 text-left shadow-[0_18px_40px_-16px_rgba(20,34,56,0.32)]"
        >
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E7ECF2]">
            <div>
              <h4 className="text-sm font-bold text-[#142238]">RERA Details</h4>
              <p className="text-[11px] font-medium text-[#667386]">
                {isDemoRef ? 'Sample Demo Format — Verify Official Portal' : 'Gujarat RERA Reference'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close RERA popup"
              onClick={() => {
                setOpen(false);
                setPinned(false);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F1F5F9] text-[#526277] hover:bg-[#E2E8F0] hover:text-[#142238]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-[1fr_auto] gap-3 items-start">
            <div className="space-y-1.5 min-w-0">
              <div>
                <p className="text-xs font-bold text-[#142238]">{reraPhase}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0F766E]">
                  {isDemoRef ? 'Illustrative Ref.' : 'Registered'}
                </p>
              </div>
              <p className="break-all sm:break-normal sm:whitespace-nowrap font-mono text-[10px] font-semibold tracking-tight text-[#263445] bg-[#F5F7FA] border border-[#E7ECF2] rounded px-2 py-1">
                {reraNumber}
              </p>
            </div>

            <div className="shrink-0 rounded-lg border border-[#E7ECF2] bg-white p-1.5">
              <QRCodeSVG
                value={reraPortalUrl}
                size={76}
                level="M"
                includeMargin={false}
              />
            </div>
          </div>

          <a
            href={reraPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#D8E2F0] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#246BFD] hover:bg-[#EEF4FF] transition-colors"
          >
            <span className="truncate">{reraPortalUrl}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>

          {reraNote && (
            <p className="mt-2.5 text-[10px] leading-relaxed text-[#667386]">
              {reraNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
