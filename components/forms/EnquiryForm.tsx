'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Info } from 'lucide-react';
import {
  enquirySchema,
  submitDemoEnquiry,
  type EnquiryFormData,
} from '@/lib/validation/enquiry';

interface EnquiryFormProps {
  source: string;
  referenceId?: string;
  defaultMessage?: string;
  heading?: string;
  submitLabel?: string;
}

export function EnquiryForm({
  source,
  referenceId,
  defaultMessage = '',
  heading = 'Send an enquiry',
  submitLabel = 'Submit Demo Enquiry',
}: EnquiryFormProps) {
  const [confirmation, setConfirmation] = useState<{
    demoReference: string;
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormData>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      message: defaultMessage,
      consent: false,
    },
  });

  const onSubmit = async () => {
    const res = await submitDemoEnquiry({ source, referenceId });
    setConfirmation({ demoReference: res.demoReference, message: res.message });
    reset({ name: '', phone: '', email: '', message: defaultMessage, consent: false });
  };

  if (confirmation) {
    return (
      <div
        role="status"
        className="rounded-xl border border-[#B9E2CE] bg-[#EAF7F1] p-5 text-[#115E40]"
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="text-sm font-bold">Enquiry recorded in demo ({confirmation.demoReference})</p>
            <p className="text-xs leading-relaxed text-[#145B3E]">{confirmation.message}</p>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="mt-2 inline-block text-xs font-semibold underline underline-offset-2"
            >
              Submit another demo enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {heading && (
        <h3 className="text-base font-bold text-[#142238]">{heading}</h3>
      )}

      <div>
        <label htmlFor={`enq-name-${source}`} className="block text-xs font-semibold text-[#263445] mb-1">
          Full name *
        </label>
        <input
          id={`enq-name-${source}`}
          type="text"
          {...register('name')}
          placeholder="Your name"
          className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-[#C03221]">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor={`enq-phone-${source}`} className="block text-xs font-semibold text-[#263445] mb-1">
          Indian mobile number (+91) *
        </label>
        <input
          id={`enq-phone-${source}`}
          type="tel"
          {...register('phone')}
          placeholder="98XXXXXXXX"
          className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] tabular-nums focus:border-[#246BFD] focus:outline-none"
        />
        {errors.phone && (
          <p className="mt-1 text-xs text-[#C03221]">{errors.phone.message}</p>
        )}
      </div>

      <div>
        <label htmlFor={`enq-email-${source}`} className="block text-xs font-semibold text-[#263445] mb-1">
          Email (optional)
        </label>
        <input
          id={`enq-email-${source}`}
          type="email"
          {...register('email')}
          placeholder="name@example.com"
          className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-[#C03221]">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor={`enq-msg-${source}`} className="block text-xs font-semibold text-[#263445] mb-1">
          Message *
        </label>
        <textarea
          id={`enq-msg-${source}`}
          rows={3}
          {...register('message')}
          placeholder="Share preferred visit time or questions about carpet area / pricing..."
          className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#142238] focus:border-[#246BFD] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-[#C03221]">{errors.message.message}</p>
        )}
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#667386] cursor-pointer">
        <input
          type="checkbox"
          {...register('consent')}
          className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#246BFD]"
        />
        <span>
          I understand this is a frontend demo (<Link href="/privacy-policy" className="underline hover:text-[#142238]">draft privacy policy</Link>) and no message will actually be dispatched.
        </span>
      </label>
      {errors.consent && (
        <p className="text-xs text-[#C03221]">{errors.consent.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[#246BFD] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1857D6] disabled:opacity-60"
      >
        {isSubmitting ? 'Recording demo enquiry...' : submitLabel}
      </button>

      <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#667386]">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <span>Contact details are validated locally and never stored in browser LocalStorage.</span>
      </p>
    </form>
  );
}
