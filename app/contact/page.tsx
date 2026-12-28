import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { hasConfiguredEmail, hasConfiguredPhone, siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Contact & Partner Enquiries',
  description: 'Submit a general contact, dealer, builder, commercial, or industrial enquiry to Kshetra.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const topicLabels: Record<string, string> = {
    dealer: 'Agent / dealer enquiry',
    builder: 'Builder / developer enquiry',
    project: 'Project showcase enquiry',
    commercial: 'Commercial inventory enquiry',
    industrial: 'Industrial inventory enquiry',
  };
  const label = topic ? topicLabels[topic] : undefined;

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      <div className="mt-2 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            {label ?? 'Contact Kshetra'}
          </h1>
          <p className="text-sm leading-relaxed text-[#667386]">
            Use this form for general questions, buyer/tenant assistance requests, or dealer and
            developer partnership enquiries. No email, SMS, WhatsApp API, or CRM backend is connected
            in this frontend prototype.
          </p>

          <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 space-y-3 text-sm">
            <h2 className="font-bold text-[#142238]">Configuration status</h2>
            <p className="text-[#667386]">
              Phone:{' '}
              <span className="font-medium text-[#142238]">
                {hasConfiguredPhone ? siteConfig.contact.phoneDisplay : 'Not configured (demo placeholder)'}
              </span>
            </p>
            <p className="text-[#667386]">
              Email:{' '}
              <span className="font-medium text-[#142238]">
                {hasConfiguredEmail ? siteConfig.contact.email : 'Not configured (demo placeholder)'}
              </span>
            </p>
            <p className="text-[#667386]">
              Office address:{' '}
              <span className="font-medium text-[#142238]">
                {siteConfig.contact.officeAddress || 'Not configured'}
              </span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8">
          <EnquiryForm
            source={`contact-${topic ?? 'general'}`}
            heading={label ? `Submit ${label.toLowerCase()}` : 'General enquiry form'}
            defaultMessage={label ? `Enquiry topic: ${label}. ` : ''}
          />
        </div>
      </div>
    </div>
  );
}
