import React from 'react';
import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Data & Property Disclaimer',
  description: 'Important disclaimers regarding sample listings, illustrative charts, Gujarat documentation, and calculator outputs.',
};

export default function DisclaimerPage() {
  return (
    <div className="container-page max-w-3xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Disclaimer' }]} />
      <article className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-10 space-y-5 text-sm leading-relaxed text-[#263445]">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Data & Property Information Disclaimer
        </h1>
        <p>{siteConfig.demoDisclosureLong}</p>
        <ul className="space-y-2.5 list-disc pl-5 text-[#263445]">
          <li>Photographs displayed across listings and projects are illustrative architectural images and do not depict actual properties for sale or lease.</li>
          <li>Price trend charts and indicative ranges are fictional sample series created for layout demonstration only.</li>
          <li>GujRERA, 7/12, 8A, Property Card, NA permission, BU permission, and GIDC disclosures are not independently verified by this platform.</li>
          <li>Bigha / Vigha land area definitions differ across Gujarat districts; verify official revenue records in square metres or hectares.</li>
          <li>Stamp duty and registration rates in the Purchase Cost Estimator are editable assumptions, not guaranteed current statutory rates.</li>
        </ul>
        <div className="border-t border-[#EEF2F7] pt-5">
          <h2 className="text-base font-bold text-[#142238] mb-3">Official reference portals</h2>
          <ul className="space-y-2">
            {siteConfig.officialLinks.map((link) => (
              <li key={link.url} className="flex flex-wrap items-center gap-2 text-sm">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#246BFD] hover:underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="text-xs text-[#667386]">— {link.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
