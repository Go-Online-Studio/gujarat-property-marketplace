import type {
  ConstructionStatus,
  FurnishingStatus,
  PostedByType,
  PropertyCategory,
  PropertySubtype,
  TenantPreference,
  TransactionIntent,
} from './property';

export type SearchTabKey =
  | 'buy'
  | 'rent'
  | 'commercial'
  | 'industrial'
  | 'land';

export type SortOption =
  | 'recommended'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'area-asc'
  | 'area-desc';

export interface SearchFilters {
  intent?: TransactionIntent;
  category?: PropertyCategory;
  subtypes: PropertySubtype[];
  city?: string;
  locality?: string;
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bhk: number[];
  bathrooms?: number;
  constructionStatuses: ConstructionStatus[];
  furnishing: FurnishingStatus[];
  postedBy: PostedByType[];
  amenities: string[];
  gidcOnly?: boolean;
  zeroBrokerageOnly?: boolean;
  tenantPreferences: TenantPreference[];
  sort: SortOption;
  page: number;
  pageSize: number;
}

export interface RecentSearchRecord {
  id: string;
  label: string;
  queryString: string;
  timestamp: number;
}
