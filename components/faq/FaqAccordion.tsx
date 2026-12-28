'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqCategory } from '@/lib/data/repositories';
import { cn } from '@/lib/utils';

export function FaqAccordion({ categories }: { categories: FaqCategory[] }) {
  const [openKey, setOpenKey] = useState<string | null>('0-0');

  return (
    <div className="space-y-8">
      {categories.map((cat, ci) => (
        <section key={cat.category}>
          <h2 className="text-lg font-bold text-[#142238] mb-3">{cat.category}</h2>
          <div className="divide-y divide-[#E1E7EF] overflow-hidden rounded-2xl border border-[#E1E7EF] bg-white">
            {cat.items.map((item, ii) => {
              const key = `${ci}-${ii}`;
              const open = openKey === key;
              return (
                <div key={key}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenKey(open ? null : key)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-[15px] font-semibold text-[#142238] hover:bg-[#F9FBFD] transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-[#667386] transition-transform',
                        open && 'rotate-180'
                      )}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-[#667386]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
