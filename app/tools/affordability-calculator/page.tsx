import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { AffordabilityCalculator } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Home Affordability Calculator',
  description: 'Estimate an indicative property budget based on household income, existing EMIs, and down payment.',
};

export default function AffordabilityPage() {
  return (
    <ToolShell
      activeHref="/tools/affordability-calculator"
      title="Home Affordability Calculator"
      description="Estimate your indicative property budget using editable income-to-EMI assumptions."
    >
      <AffordabilityCalculator />
    </ToolShell>
  );
}
