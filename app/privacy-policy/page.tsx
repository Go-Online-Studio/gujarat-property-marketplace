import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Privacy Policy (Draft)',
  description: 'Editable draft privacy policy for the Kshetra frontend prototype.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container-page max-w-3xl pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy (Draft)' }]} />
      <article className="mt-2 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-10 space-y-5 text-sm leading-relaxed text-[#263445]">
        <div className="rounded-xl border border-[#F0D59B] bg-[#FEF6E4] p-4 text-xs font-medium text-[#7A5000]">
          Developer draft notice: This privacy policy is placeholder copy for the frontend prototype and requires formal business and legal review before public launch.
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Privacy Policy (Draft)
        </h1>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">1. Frontend-only prototype data handling</h2>
          <p>
            This application operates without a connected backend server, database, analytics tracker, or messaging API. Form submissions on enquiry pages validate locally inside your browser and display a demo confirmation without transmitting personal contact details to external servers.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">2. Browser LocalStorage</h2>
          <p>
            Non-sensitive preference items — saved property IDs, comparison IDs, recently viewed property IDs, recent search query strings, and preferred city slug — are stored locally in your browser&apos;s LocalStorage so you can revisit them on this device. Names, phone numbers, email addresses, and enquiry messages are not stored in LocalStorage.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#142238]">3. Optional browser APIs</h2>
          <p>
            Browser geolocation and voice search run strictly upon user click when supported by your device and browser permission settings.
          </p>
        </section>
      </article>
    </div>
  );
}
