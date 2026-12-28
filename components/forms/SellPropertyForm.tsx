'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Info } from 'lucide-react';
import {
  sellEnquirySchema,
  submitDemoEnquiry,
  type SellEnquiryFormData,
} from '@/lib/validation/enquiry';
import { SUBTYPE_OPTIONS_BY_CATEGORY } from '@/components/search/PropertySearch';
import type { PropertyCategory } from '@/types/property';

const FIELD_CLASS =
  'h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none';

export function SellPropertyForm({
  defaultIntent = 'sell',
  defaultCategory = 'residential',
}: {
  defaultIntent?: 'sell' | 'rent' | 'lease';
  defaultCategory?: PropertyCategory;
}) {
  const [confirmation, setConfirmation] = useState<{ demoReference: string; message: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SellEnquiryFormData>({
    resolver: zodResolver(sellEnquirySchema),
    defaultValues: {
      intent: defaultIntent,
      category: defaultCategory,
      subtype: SUBTYPE_OPTIONS_BY_CATEGORY[defaultCategory][0]?.label ?? 'Apartment',
      city: 'Vadodara',
      locality: '',
      expectedPrice: '',
      name: '',
      phone: '',
      email: '',
      message: '',
      consent: false,
    },
  });

  const selectedCategory = watch('category') ?? 'residential';
  const subtypes = SUBTYPE_OPTIONS_BY_CATEGORY[selectedCategory];

  const onSubmit = async () => {
    const res = await submitDemoEnquiry({ source: 'sell-owner-enquiry' });
    setConfirmation({ demoReference: res.demoReference, message: res.message });
    reset();
  };

  if (confirmation) {
    return (
      <div role="status" className="rounded-2xl border border-[#B9E2CE] bg-[#EAF7F1] p-6 text-[#115E40]">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h2 className="text-lg font-bold">Owner enquiry recorded in demo ({confirmation.demoReference})</h2>
            <p className="text-sm leading-relaxed">{confirmation.message}</p>
            <p className="text-xs font-medium">
              Note: This frontend prototype does NOT publish listings to the website.
            </p>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="mt-2 inline-block text-sm font-semibold underline underline-offset-2"
            >
              Submit another owner enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-intent" className="block text-xs font-semibold text-[#142238] mb-1.5">I want to *</label>
          <select id="sell-intent" {...register('intent')} className={FIELD_CLASS}>
            <option value="sell">Sell my property</option>
            <option value="rent">Rent out my property</option>
            <option value="lease">Lease commercial / industrial space</option>
          </select>
        </div>

        <div>
          <label htmlFor="sell-category" className="block text-xs font-semibold text-[#142238] mb-1.5">Property category *</label>
          <select id="sell-category" {...register('category')} className={FIELD_CLASS}>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
            <option value="land">Plots / Land</option>
          </select>
        </div>

        <div>
          <label htmlFor="sell-subtype" className="block text-xs font-semibold text-[#142238] mb-1.5">Property subtype *</label>
          <select id="sell-subtype" {...register('subtype')} className={FIELD_CLASS}>
            {subtypes.map((opt) => (
              <option key={opt.value} value={opt.label}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.subtype && <p className="mt-1 text-xs text-[#C03221]">{errors.subtype.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-price" className="block text-xs font-semibold text-[#142238] mb-1.5">Expected price / rent (optional)</label>
          <input id="sell-price" type="text" {...register('expectedPrice')} placeholder="e.g. ₹85 Lakh or ₹30,000/month" className={FIELD_CLASS} />
        </div>

        <div>
          <label htmlFor="sell-city" className="block text-xs font-semibold text-[#142238] mb-1.5">City *</label>
          <input id="sell-city" type="text" {...register('city')} placeholder="Vadodara, Ahmedabad, Surat..." className={FIELD_CLASS} />
          {errors.city && <p className="mt-1 text-xs text-[#C03221]">{errors.city.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-locality" className="block text-xs font-semibold text-[#142238] mb-1.5">Locality / GIDC Estate *</label>
          <input id="sell-locality" type="text" {...register('locality')} placeholder="e.g. Gotri, Alkapuri, Makarpura GIDC" className={FIELD_CLASS} />
          {errors.locality && <p className="mt-1 text-xs text-[#C03221]">{errors.locality.message}</p>}
        </div>
      </div>

      <div className="border-t border-[#EEF2F7] pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sell-name" className="block text-xs font-semibold text-[#142238] mb-1.5">Owner / representative name *</label>
          <input id="sell-name" type="text" {...register('name')} placeholder="Full name" className={FIELD_CLASS} />
          {errors.name && <p className="mt-1 text-xs text-[#C03221]">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="sell-phone" className="block text-xs font-semibold text-[#142238] mb-1.5">Indian mobile (+91) *</label>
          <input id="sell-phone" type="tel" {...register('phone')} placeholder="98XXXXXXXX" className={`${FIELD_CLASS} tabular-nums`} />
          {errors.phone && <p className="mt-1 text-xs text-[#C03221]">{errors.phone.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sell-email" className="block text-xs font-semibold text-[#142238] mb-1.5">Email (optional)</label>
          <input id="sell-email" type="email" {...register('email')} placeholder="name@example.com" className={FIELD_CLASS} />
          {errors.email && <p className="mt-1 text-xs text-[#C03221]">{errors.email.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="sell-msg" className="block text-xs font-semibold text-[#142238] mb-1.5">Property summary & notes *</label>
          <textarea
            id="sell-msg"
            rows={4}
            {...register('message')}
            placeholder="Area (carpet / plot / built-up), furnishing, parking, possession status..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
          />
          {errors.message && <p className="mt-1 text-xs text-[#C03221]">{errors.message.message}</p>}
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#667386] cursor-pointer">
        <input type="checkbox" {...register('consent')} className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]" />
        <span>
          I acknowledge this phase collects a demo enquiry only, does not publish listings, and I have read the{' '}
          <Link href="/privacy-policy" className="underline hover:text-[#142238]">draft privacy policy</Link>.
        </span>
      </label>
      {errors.consent && <p className="text-xs text-[#C03221]">{errors.consent.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-11 rounded-lg bg-[#246BFD] px-6 text-sm font-semibold text-white hover:bg-[#1857D6] transition-colors disabled:opacity-60"
      >
        {isSubmitting ? 'Recording enquiry...' : 'Submit Owner Enquiry (Demo)'}
      </button>

      <p className="flex items-start gap-1.5 text-xs text-[#667386]">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>Do not enter Aadhaar, PAN, bank account numbers, or sensitive documents. Nothing entered here is saved to LocalStorage.</span>
      </p>
    </form>
  );
}
