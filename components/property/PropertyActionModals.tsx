'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Flag,
  Lock,
  Phone,
  X,
} from 'lucide-react';
import type { PropertyRecord } from '@/types/property';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { usePreferences } from '@/components/providers/PreferencesProvider';
import { formatPropertyPrice } from '@/lib/format/currency';
import { formatPropertyPrimaryArea } from '@/lib/format/area';

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
}

interface EnquiryUnlockModalProps {
  property: PropertyRecord;
  open: boolean;
  onClose: () => void;
}

export function EnquiryUnlockModal({
  property,
  open,
  onClose,
}: EnquiryUnlockModalProps) {
  const { isPropertyUnlocked, hydrated } = usePreferences();
  const unlocked = hydrated && isPropertyUnlocked(property.id);
  useEscapeClose(open, onClose);

  if (!open) return null;

  const roleLabel = property.postedByType === 'owner' ? 'Owner' : 'Dealer';

  const advertiserName =
    property.advertiserProfile?.company ??
    property.advertiserProfile?.name ??
    property.advertiserLabel;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Contact ${roleLabel} for ${property.title}`}
      className="fixed inset-0 z-[92] flex items-center justify-center bg-[#0F1B2D]/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 shadow-[0_24px_56px_-18px_rgba(20,34,56,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2F7] pb-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#246BFD]">
              {roleLabel} Enquiry · Linked to Listing
            </p>
            <h3 className="mt-0.5 truncate text-base font-bold text-[#142238]">
              {property.title}
            </h3>
            <p className="text-xs text-[#667386]">
              {property.locality}, {property.city} · {advertiserName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#526277] hover:bg-[#E2E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {unlocked ? (
          <div className="mt-4 rounded-xl border border-[#B9E2CE] bg-[#EAF7F1] p-4 text-[#0F5132]">
            <p className="flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Demo contact unlocked for this listing
            </p>
            <p className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#B9E2CE] bg-white px-3 py-2 text-sm font-bold text-[#142238] tabular-nums">
              <Phone className="h-4 w-4 text-[#0F766E]" />
              +91 ••••• ••000 (Demo Placeholder)
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#0F5132]/90">
              In production, this reveals the advertiser&apos;s real phone number after recording your enquiry linked to listing ID <strong className="font-mono">{property.id}</strong>.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#E7ECF2] bg-[#F5F7FA] px-3 py-2 text-xs text-[#526277]">
            <Lock className="h-4 w-4 shrink-0 text-[#246BFD]" />
            <span>
              Phone number stays hidden until you submit the enquiry form connected to this property.
            </span>
          </div>
        )}

        <div className="mt-4">
          <EnquiryForm
            source={`modal-${property.id}`}
            referenceId={property.id}
            heading={unlocked ? 'Send another message' : `Fill details to reveal ${roleLabel} contact`}
            submitLabel={unlocked ? 'Send Follow-up' : `Submit & Reveal ${roleLabel} Number`}
            defaultMessage={`I am interested in "${property.title}" (${property.locality}, ${property.city}). Please share visit timings and details.`}
            propertyContext={{
              id: property.id,
              title: property.title,
              slug: property.slug,
              locality: property.locality,
              city: property.city,
              roleLabel,
            }}
          />
        </div>
      </div>
    </div>
  );
}

const REPORT_REASONS = [
  'Property already sold / rented out',
  'Incorrect price, deposit, or area details',
  'Suspicious advance payment / UPI scam request',
  'Duplicate or misleading photos',
  'Wrong locality / map pin',
  'Other data issue',
];

interface ReportPropertyModalProps {
  property: PropertyRecord;
  open: boolean;
  onClose: () => void;
}

export function ReportPropertyModal({
  property,
  open,
  onClose,
}: ReportPropertyModalProps) {
  const { recordPropertyReport } = usePreferences();
  const [selected, setSelected] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEscapeClose(open, onClose);

  if (!open) return null;

  const toggleReason = (r: string) => {
    setSelected((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selected.length === 0) return;
    recordPropertyReport({
      propertyId: property.id,
      propertyTitle: property.title,
      reasons: selected,
      details: details.trim() || undefined,
    });
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setSelected([]);
    setDetails('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report incorrect listing"
      className="fixed inset-0 z-[94] flex items-center justify-center bg-[#0F1B2D]/60 p-4 backdrop-blur-[2px]"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E1E7EF] bg-white p-6 shadow-[0_24px_56px_-18px_rgba(20,34,56,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3F2] border border-[#F2C7C2] text-[#C03221]">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#142238]">Report Listing</h3>
              <p className="text-xs text-[#667386] line-clamp-1">{property.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close report dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#526277] hover:bg-[#E2E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF7F1] text-[#0F5132]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#142238]">Report recorded (Demo)</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#667386]">
                Your feedback for <strong className="text-[#142238]">{property.title}</strong> ({property.id}) has been logged for this browser session. No backend ticket is sent in this frontend-only prototype.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="h-10 w-full rounded-lg bg-[#142238] text-sm font-semibold text-white hover:bg-[#243857]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <p className="text-xs text-[#526277]">
              Select all issues observed with listing <span className="font-mono font-semibold text-[#142238]">{property.id}</span>:
            </p>
            <div className="space-y-2">
              {REPORT_REASONS.map((r) => (
                <label
                  key={r}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E7ECF2] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#142238] hover:border-[#CBD5E1]"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(r)}
                    onChange={() => toggleReason(r)}
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#C03221] focus:ring-[#C03221]"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
            <div>
              <label htmlFor="report-details" className="block text-xs font-semibold text-[#142238] mb-1">
                Additional notes (optional)
              </label>
              <textarea
                id="report-details"
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share briefly what looks incorrect or suspicious..."
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#142238] focus:border-[#246BFD] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="h-10 rounded-lg border border-[#CBD5E1] px-4 text-xs font-semibold text-[#263445] hover:bg-[#F5F7FA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={selected.length === 0}
                className="h-10 rounded-lg bg-[#C03221] px-4 text-xs font-semibold text-white hover:bg-[#A32719] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface BrochureModalProps {
  property: PropertyRecord;
  open: boolean;
  onClose: () => void;
}

export function BrochureModal({ property, open, onClose }: BrochureModalProps) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  const handleDownloadSummary = () => {
    const lines = [
      `${property.title} — Illustrative Fact Sheet (Demo)`,
      `Listing ID: ${property.id}`,
      `Location: ${property.addressDisplay}`,
      `Price: ${formatPropertyPrice(property.price)}`,
      `Area: ${formatPropertyPrimaryArea(property.area)}`,
      `Posted By: ${property.advertiserProfile?.name ?? property.advertiserLabel}`,
      property.legal.reraNumber ? `Demo RERA Ref: ${property.legal.reraNumber}` : '',
      '',
      'Highlights:',
      ...property.highlights.map((h) => `- ${h}`),
      '',
      'Notice: Frontend prototype only. Verify all official documents on GujRERA / state portals before transacting.',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${property.slug}-demo-fact-sheet.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Property Brochure Summary"
      className="fixed inset-0 z-[93] flex items-center justify-center bg-[#0F1B2D]/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E1E7EF] bg-white p-6 shadow-[0_24px_56px_-18px_rgba(20,34,56,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#246BFD]">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#142238]">Property Fact Sheet</h3>
              <p className="text-xs text-[#667386]">Illustrative demo brochure summary</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brochure preview"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#526277] hover:bg-[#E2E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs text-[#263445]">
          <p className="text-sm font-bold text-[#142238]">{property.title}</p>
          <p className="text-[#667386]">{property.addressDisplay}</p>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E7ECF2] bg-[#F8FAFC] p-3">
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#667386]">Price</p>
              <p className="font-bold text-[#142238] tabular-nums">{formatPropertyPrice(property.price)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#667386]">Area</p>
              <p className="font-bold text-[#142238] tabular-nums">{formatPropertyPrimaryArea(property.area)}</p>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-[#667386]">
            Demo listings do not include copyrighted PDF brochures. You can download a plain-text illustrative summary sheet below.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-[#CBD5E1] px-4 text-xs font-semibold text-[#263445] hover:bg-[#F5F7FA]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#246BFD] px-4 text-xs font-semibold text-white hover:bg-[#1857D6]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Fact Sheet
          </button>
        </div>
      </div>
    </div>
  );
}
