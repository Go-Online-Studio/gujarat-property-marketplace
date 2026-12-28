import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { EmiCalculator } from '@/components/finance/EmiCalculator';

export const metadata: Metadata = {
  title: 'Home Loan EMI Calculator',
  description: 'Calculate monthly reducing-balance EMI, total interest, and principal split in INR.',
};

export default function EmiPage() {
  return (
    <ToolShell
      activeHref="/tools/emi-calculator"
      title="Home Loan EMI Calculator"
      description="Estimate monthly EMI, principal, and total interest using the standard reducing-balance formula."
    >
      <EmiCalculator defaultPropertyPrice={9500000} />
    </ToolShell>
  );
}
