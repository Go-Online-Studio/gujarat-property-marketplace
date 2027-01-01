'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Ruler } from 'lucide-react';
import type { PropertyArea } from '@/types/property';
import {
  BASIS_LABELS,
  convertArea,
  getPrimaryAreaSqFt,
  type ConvertibleUnit,
} from '@/lib/format/area';

const CONVERSION_UNITS: { key: ConvertibleUnit; label: string }[] = [
  { key: 'sqft', label: 'sq.ft.' },
  { key: 'sqyd', label: 'sq.yd. (Var)' },
  { key: 'sqm', label: 'sq.m.' },
  { key: 'guntha', label: 'Guntha' },
  { key: 'acre', label: 'Acre' },
  { key: 'bigha', label: 'Bigha (std.)' },
];

const numFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

interface AreaConversionDropdownProps {
  area: PropertyArea;
  compact?: boolean;
}

export function AreaConversionDropdown({
  area,
  compact = false,
}: AreaConversionDropdownProps) {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<ConvertibleUnit>('sqft');
  const wrapRef = useRef<HTMLDivElement>(null);

  const sqFt = getPrimaryAreaSqFt(area);
  const convertedValue = convertArea(sqFt, 'sqft', unit);
  const sqmValue = Math.round(convertArea(sqFt, 'sqft', 'sqm'));
  const unitLabel = CONVERSION_UNITS.find((u) => u.key === unit)?.label ?? 'sq.ft.';
  const basisLabel = BASIS_LABELS[area.primaryBasis] ?? 'area';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative inline-flex flex-col items-start min-w-0 max-w-full">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label="Convert area units"
        className={`group inline-flex items-center gap-1 rounded text-left font-bold text-[#142238] hover:text-[#246BFD] transition-colors cursor-pointer max-w-full ${
          compact ? 'text-[13px] leading-tight' : 'text-sm leading-snug'
        }`}
      >
        <span className="truncate tabular-nums">
          {numFmt.format(convertedValue)} {unitLabel}
        </span>
        {!compact && unit === 'sqft' && (
          <span className="hidden sm:inline font-medium text-[#667386] text-[11px] whitespace-nowrap">
            ({numFmt.format(sqmValue)} sq.m.)
          </span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#667386] transition-transform ${
            open ? 'rotate-180 text-[#246BFD]' : ''
          }`}
        />
      </button>
      <span className="max-w-full truncate text-[11px] font-medium text-[#667386] leading-tight mt-0.5 tabular-nums">
        <span className="capitalize">{basisLabel}</span>
        {compact && unit === 'sqft' ? ` · ${numFmt.format(sqmValue)} sq.m.` : ''}
      </span>

      {open && (
        <div
          role="dialog"
          aria-label="Area unit conversions"
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full z-[60] mt-2 w-[235px] rounded-xl border border-[#CBD5E1] bg-white p-2.5 shadow-[0_14px_34px_-14px_rgba(20,34,56,0.28)]"
        >
          <div className="flex items-center gap-1.5 px-1.5 pb-2 border-b border-[#EEF2F7] text-[11px] font-bold text-[#526277]">
            <Ruler className="h-3.5 w-3.5 text-[#246BFD]" />
            <span>Convert {basisLabel}</span>
          </div>
          <ul className="mt-1.5 space-y-0.5">
            {CONVERSION_UNITS.map((u) => {
              const val = convertArea(sqFt, 'sqft', u.key);
              const active = unit === u.key;
              return (
                <li key={u.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setUnit(u.key);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF4FF] font-bold text-[#1857D6]'
                        : 'text-[#263445] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <span>{u.label}</span>
                    <span className="tabular-nums font-semibold">
                      {numFmt.format(val)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Link
            href="/tools/area-converter"
            className="mt-2 block border-t border-[#EEF2F7] pt-2 px-1.5 text-[11px] font-semibold text-[#246BFD] hover:underline"
          >
            Open full Area Converter →
          </Link>
        </div>
      )}
    </div>
  );
}
