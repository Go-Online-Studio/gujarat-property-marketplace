import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { RentalYieldCalculator } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Rental Yield Calculator',
  description: 'Calculate gross and net annual rental yield percentages with editable operating expenses.',
};

export default function RentalYieldPage() {
  return (
    <ToolShell
      activeHref="/tools/rental-yield"
      title="Rental Yield Calculator"
      description="Compare gross and net annual rental yield percentages based on your purchase price and expected expenses."
    >
      <RentalYieldCalculator />
    </ToolShell>
  );
}
