import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { RentVsBuyCalculator } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Rent vs Buy Calculator',
  description: 'Compare cumulative rent outflow against home ownership cash outlay and estimated equity.',
};

export default function RentVsBuyPage() {
  return (
    <ToolShell
      activeHref="/tools/rent-vs-buy"
      title="Rent vs Buy Calculator"
      description="Review a transparent multi-year comparison of renting versus buying with editable assumptions."
    >
      <RentVsBuyCalculator />
    </ToolShell>
  );
}
