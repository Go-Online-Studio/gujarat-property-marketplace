import React from 'react';
import type { Metadata } from 'next';
import { ToolShell } from '@/components/tools/ToolShell';
import { AreaConverter } from '@/components/finance/CalculatorsSuite';

export const metadata: Metadata = {
  title: 'Gujarat Area Converter (Sq.ft., Sq.yd., Guntha, Bigha)',
  description: 'Convert between sq.ft., sq.yd. (Vaar), sq.m., Guntha, Acre, and configurable Gujarat Bigha/Vigha.',
};

export default function AreaConverterPage() {
  return (
    <ToolShell
      activeHref="/tools/area-converter"
      title="Area Converter"
      description="Convert standard Indian & Gujarat land measurement units with an explicit Bigha / Vigha regional assumption selector."
    >
      <AreaConverter />
    </ToolShell>
  );
}
