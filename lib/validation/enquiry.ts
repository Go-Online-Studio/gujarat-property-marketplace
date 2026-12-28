import { z } from 'zod';

export const indianMobileRegex = /^[6-9]\d{9}$/;

export function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.'),
  phone: z
    .string()
    .transform(normalizeIndianMobile)
    .refine((v) => indianMobileRegex.test(v), 'Enter a valid 10-digit Indian mobile number.'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address.'),
  message: z.string().trim().min(8, 'Please include a brief enquiry message (min 8 characters).'),
  consent: z.boolean().refine((v) => v === true, 'Please acknowledge the demo enquiry notice.'),
});

export type EnquiryFormData = z.input<typeof enquirySchema>;

export const sellEnquirySchema = enquirySchema.extend({
  intent: z.enum(['sell', 'rent', 'lease']),
  category: z.enum(['residential', 'commercial', 'industrial', 'land']),
  subtype: z.string().trim().min(2, 'Select a property type.'),
  city: z.string().trim().min(2, 'Please enter or select a city.'),
  locality: z.string().trim().min(2, 'Please enter the locality.'),
  expectedPrice: z.string().trim().optional(),
});

export type SellEnquiryFormData = z.input<typeof sellEnquirySchema>;

export const partnerEnquirySchema = enquirySchema.extend({
  businessType: z.enum(['agent', 'dealer', 'builder', 'developer', 'channel-partner']),
  companyName: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Please enter your operating city.'),
});

export type PartnerEnquiryFormData = z.input<typeof partnerEnquirySchema>;

/**
 * Replaceable frontend-only submission adapter.
 * Intentionally does NOT send network requests or persist personal data to LocalStorage.
 */
export async function submitDemoEnquiry(payload: {
  source: string;
  referenceId?: string;
}): Promise<{ ok: true; demoReference: string; message: string }> {
  await new Promise((resolve) => setTimeout(resolve, 260));
  const code = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
  void payload;
  return {
    ok: true,
    demoReference: code,
    message:
      'Your enquiry has been recorded in this demo. No email, SMS, or WhatsApp message was sent, and no personal contact details were saved in browser storage.',
  };
}
