import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { PricePerSqFtCalculator } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Price per sq.ft. Calculator',
  description: 'Calculate rate per sq.ft. clearly separating carpet, built-up, super built-up, usable, and plot areas.',
};

export default function PricePerSqFtPage() {
  return (
    <ToolShell
      activeHref="/tools/price-per-sqft"
      title="Price per sq.ft. Calculator"
      description="Compute INR per sq.ft. without mixing carpet, built-up, super built-up, or plot areas."
    >
      <PricePerSqFtCalculator />
    </ToolShell>
  );
}
