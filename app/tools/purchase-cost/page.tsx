import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { PurchaseCostEstimator } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Purchase Cost Estimator',
  description: 'Estimate upfront property purchase funds using editable stamp-duty, registration, and legal cost assumptions.',
};

export default function PurchaseCostPage() {
  return (
    <ToolShell
      activeHref="/tools/purchase-cost"
      title="Purchase Cost Estimator"
      description="Estimate upfront acquisition costs with editable stamp-duty and registration assumptions."
    >
      <PurchaseCostEstimator />
    </ToolShell>
  );
}
