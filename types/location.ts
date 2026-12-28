export interface LocalityRecord {
  slug: string;
  name: string;
  aliases?: string[];
  description: string;
  character: string;
  nearbySlugs: string[];
  isGidc?: boolean;
}

export interface CityRecord {
  slug: string;
  name: string;
  district: string;
  state: 'Gujarat';
  aliases?: string[];
  description: string;
  highlights: string[];
  heroImage: string;
  isPrimarySeed?: boolean;
  localities: LocalityRecord[];
}

export interface PriceTrendPoint {
  period: string;
  apartmentPerSqFt: number;
  villaPerSqFt: number;
  commercialPerSqFt: number;
}

export interface LocalityInsightRecord {
  citySlug: string;
  cityName: string;
  localitySlug?: string;
  title: string;
  overview: string;
  connectivity: string[];
  socialInfra: string[];
  considerations: string[];
  indicativeRanges: { label: string; range: string }[];
  trends: PriceTrendPoint[];
  isIllustrativeDemoData: true;
}
