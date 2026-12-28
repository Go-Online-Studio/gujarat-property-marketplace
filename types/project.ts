import type { PropertyCategory, PropertyMediaItem, PropertyFloorPlan } from './property';

export interface ProjectConfiguration {
  label: string;
  category: string;
  areaRange: string;
  indicativePrice: string;
  statusNote: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  name: string;
  category: PropertyCategory;
  citySlug: string;
  city: string;
  localitySlug: string;
  locality: string;
  addressDisplay: string;
  developerLabel: string;
  projectStatus: 'New Launch' | 'Under Construction' | 'Ready to Move';
  possessionLabel: string;
  towers?: number;
  totalUnitsLabel?: string;
  configurationsSummary: string;
  priceRangeLabel: string;
  overview: string;
  highlights: string[];
  configurations: ProjectConfiguration[];
  amenities: Record<string, string[]>;
  reraNote: string;
  media: {
    gallery: PropertyMediaItem[];
    floorPlans?: PropertyFloorPlan[];
  };
  isDemoData: true;
}
