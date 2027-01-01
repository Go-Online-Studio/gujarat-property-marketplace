'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  X,
} from 'lucide-react';

interface MarketSafetyBannersProps {
  mode: 'rent' | 'buy';
  /** Show compact inline strip even if modal was already dismissed */
  forceStrip?: boolean;
}

const RENT_MODAL_KEY = 'kshetra_rent_scam_modal_dismissed';
const BUY_BANNER_KEY = 'kshetra_buy_rera_banner_dismissed';

export function MarketSafetyBanners({ mode, forceStrip = false }: MarketSafetyBannersProps) {
  const [rentModalOpen, setRentModalOpen] = useState(false);
  const [buyStripDismissed, setBuyStripDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const dismissRentModal = useCallback(() => {
    setRentModalOpen(false);
    try {
      sessionStorage.setItem(RENT_MODAL_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true);
      try {
        if (mode === 'rent' && !sessionStorage.getItem(RENT_MODAL_KEY)) {
          setRentModalOpen(true);
        }
        if (mode === 'buy' && sessionStorage.getItem(BUY_BANNER_KEY)) {
          setBuyStripDismissed(true);
        }
      } catch {
        // ignore storage errors in restricted browsers
      }
    });
  }, [mode]);

  useEffect(() => {
    if (!rentModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissRentModal();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [rentModalOpen, dismissRentModal]);

  const dismissBuyBanner = () => {
    setBuyStripDismissed(true);
    try {
      sessionStorage.setItem(BUY_BANNER_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (mode === 'rent') {
    return (
      <>
        {/* Persistent compact safety strip for renters & students */}
        <div className="border-b border-[#F2C7C2] bg-[#FEF3F2]">
          <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-[#7F1D1D]">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#C03221]" />
              <p className="leading-snug">
                <strong>Renter &amp; Student Safety Alert:</strong> Never pay advance token,
                booking, or gate-pass money via UPI/QR before visiting the property in person.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRentModalOpen(true)}
              className="shrink-0 font-bold text-[#991B1B] underline underline-offset-2 hover:text-[#7F1D1D]"
            >
              Read safety tips
            </button>
          </div>
        </div>

        {/* 99acres-inspired Advance-Fee Scam Alert Modal */}
        {mounted && rentModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rent-scam-alert-title"
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#0F1B2D]/60 p-4 backdrop-blur-[2px]"
          >
            <div className="w-full max-w-md rounded-2xl border border-[#F2C7C2] bg-white p-6 shadow-[0_24px_56px_-18px_rgba(20,34,56,0.45)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3F2] border border-[#F2C7C2] text-[#C03221]">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <div>
                    <h2
                      id="rent-scam-alert-title"
                      className="text-base font-bold text-[#142238]"
                    >
                      Stay Safe While Renting or Booking PG
                    </h2>
                    <p className="text-xs font-medium text-[#991B1B]">
                      Important Notice for Renters &amp; Students
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissRentModal}
                  aria-label="Close safety notice"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#526277] hover:bg-[#E2E8F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-[#263445]">
                <p className="text-xs leading-relaxed text-[#526277]">
                  Scammers often impersonate owners or Army/government officers offering below-market
                  flats or student PGs and request small refundable advance transfers.
                </p>
                <ul className="space-y-2 text-xs leading-relaxed">
                  {[
                    'Never pay a "visit charge", "gate pass", "QR scan deposit", or advance token before inspecting the flat or PG room in person.',
                    'Meet the owner or authorised caretaker directly at the property and verify ID plus ownership/utility bill records.',
                    'Always sign a written rent or PG agreement stating monthly rent, refundable deposit, notice period, and included meals/utilities.',
                    'Use the "Report Listing" button on any property page if details look suspicious or copied.',
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={dismissRentModal}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6] transition-colors"
                >
                  Ok, understood
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Buy mode — warm cream GujRERA advisory banner inspired by 99acres
  if (!forceStrip && buyStripDismissed) return null;

  return (
    <div className="border-b border-[#EED7A1] bg-[#FFF8E6]">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-[#6B4600]">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#9A6700]" />
          <p className="leading-snug">
            <strong>Buyer Advisory:</strong> Always verify project registration, RERA QR code,
            NA/BU permissions, and 7/12 title documents on the official{' '}
            <a
              href="https://gujrera.gujarat.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-bold text-[#7A5000] underline underline-offset-2 hover:text-[#142238]"
            >
              GujRERA Portal
              <ExternalLink className="h-3 w-3" />
            </a>{' '}
            before paying any booking amount. Listings in this demo use illustrative <code className="rounded bg-[#F5E4B8] px-1 py-0.5 font-mono text-[11px] font-semibold text-[#6B4600]">DEMO-</code> references.
          </p>
        </div>
        {!forceStrip && (
          <button
            type="button"
            onClick={dismissBuyBanner}
            aria-label="Dismiss buyer advisory banner"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#7A5000] hover:bg-[#F5E4B8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
