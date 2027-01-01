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
