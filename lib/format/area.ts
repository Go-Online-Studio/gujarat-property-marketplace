import type { AreaBasis, AreaUnit, PropertyArea } from '@/types/property';

export const SQFT_PER_UNIT: Record<AreaUnit, number> = {
  sqft: 1,
  sqyd: 9,
  sqm: 10.7639104,
  guntha: 1089,
  acre: 43560,
};

export const UNIT_LABELS: Record<AreaUnit, string> = {
  sqft: 'sq.ft.',
  sqyd: 'sq.yd.',
  sqm: 'sq.m.',
  guntha: 'Guntha',
  acre: 'Acre',
};

export const BASIS_LABELS: Record<AreaBasis, string> = {
  carpet: 'carpet area',
  'built-up': 'built-up area',
  'super-built-up': 'super built-up area',
  plot: 'plot area',
  usable: 'usable area',
  generic: 'area',
};

export function getPrimaryAreaSqFt(area: PropertyArea): number {
  switch (area.primaryBasis) {
    case 'carpet':
      return area.carpetSqFt ?? area.displayValue * SQFT_PER_UNIT[area.displayUnit];
    case 'built-up':
      return area.builtUpSqFt ?? area.displayValue * SQFT_PER_UNIT[area.displayUnit];
    case 'super-built-up':
      return area.superBuiltUpSqFt ?? area.displayValue * SQFT_PER_UNIT[area.displayUnit];
    case 'plot':
      return area.plotAreaSqFt ?? area.displayValue * SQFT_PER_UNIT[area.displayUnit];
    case 'usable':
      return area.usableSqFt ?? area.displayValue * SQFT_PER_UNIT[area.displayUnit];
    default:
      return area.displayValue * SQFT_PER_UNIT[area.displayUnit];
  }
}

const numFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function formatArea(value: number, unit: AreaUnit, basis?: AreaBasis): string {
  const formatted = numFmt.format(value);
  const basisPart = basis && basis !== 'generic' ? ` ${BASIS_LABELS[basis]}` : '';
  return `${formatted} ${UNIT_LABELS[unit]}${basisPart}`;
}

export function formatPropertyPrimaryArea(area: PropertyArea): string {
  return formatArea(area.displayValue, area.displayUnit, area.primaryBasis);
}

export type ConvertibleUnit = AreaUnit | 'bigha';

export function convertArea(
  value: number,
  fromUnit: ConvertibleUnit,
  toUnit: ConvertibleUnit,
  bighaSqFtAssumption = 17424
): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  const validBigha = bighaSqFtAssumption > 0 ? bighaSqFtAssumption : 17424;
  const fromFactor = fromUnit === 'bigha' ? validBigha : SQFT_PER_UNIT[fromUnit];
  const toFactor = toUnit === 'bigha' ? validBigha : SQFT_PER_UNIT[toUnit];
  return (value * fromFactor) / toFactor;
}
