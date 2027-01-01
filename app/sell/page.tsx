import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SellPropertyForm } from '@/components/forms/SellPropertyForm';
import type { PostedByType, PropertyCategory } from '@/types/property';

export const metadata: Metadata = {
  title: 'Post Property Listing Intake (Owner & Dealer)',
  description:
    'Listing intake form for owners and dealers across Gujarat with image uploads, Instagram reel links (no video files), Google Maps embed conversion, RERA details, and PG/rental tags.',
};

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; category?: string; role?: string }>;
}) {
  const sp = await searchParams;
  const defaultIntent =
    sp.intent === 'rent' || sp.intent === 'lease' || sp.intent === 'sell' ? sp.intent : 'sell';
  const defaultCategory: PropertyCategory =
    sp.category === 'commercial' || sp.category === 'industrial' || sp.category === 'land'
      ? sp.category
      : 'residential';
  const defaultRole: PostedByType =
    sp.role === 'dealer' || sp.role === 'owner' ? sp.role : 'owner';

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Listing Intake' }]} />

      <div className="mt-2 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#246BFD]">
              Equal listing intake · No tiers or paid badges
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
              Sell, rent out, or lease your property
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#667386]">
              Open equally to Owners and Dealers. Add photos, Instagram reel links
              (auto-converted to embeds), and a Google Maps URL. In this frontend-only prototype,
              submissions preview your live listing card locally and appear in the Main Admin session console.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-[#142238]">Media &amp; embed guidelines</h2>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#526277]">
              <li>
                <strong className="text-[#142238]">Photos:</strong> Add image URLs or pick local
                images for instant browser preview.
              </li>
              <li>
                <strong className="text-[#142238]">Instagram videos only:</strong> Paste standard
                Instagram Reel or Post links. Direct video files (.mp4, .mov, .webm) are blocked.
              </li>
              <li>
                <strong className="text-[#142238]">Google Maps link:</strong> Paste any standard
                Maps place URL, coordinates link, or iframe embed snippet — it converts automatically.
              </li>
              <li>
                <strong className="text-[#142238]">Privacy protection:</strong> Phone numbers stay
                hidden on cards and detail pages until a buyer submits an enquiry linked to your listing.
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
          <SellPropertyForm
            defaultIntent={defaultIntent}
            defaultCategory={defaultCategory}
            defaultRole={defaultRole}
          />
        </div>
      </div>
    </div>
  );
}
