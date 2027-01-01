import type { PropertyRecord } from '@/types/property';
import { RESIDENTIAL_PROPERTIES } from './properties-residential';
import { COMMERCIAL_INDUSTRIAL_PROPERTIES } from './properties-commercial-industrial';
import { enrichProperty } from './properties-enrich';

export const ALL_PROPERTIES: PropertyRecord[] = [
  ...RESIDENTIAL_PROPERTIES,
  ...COMMERCIAL_INDUSTRIAL_PROPERTIES,
].map(enrichProperty);
