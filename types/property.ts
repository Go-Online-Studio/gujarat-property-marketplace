export type TransactionIntent = 'buy' | 'rent' | 'lease';

export type PropertyCategory = 'residential' | 'commercial' | 'industrial' | 'land';

export type PropertySubtype =
  | 'apartment'
  | 'independent-floor'
  | 'studio'
  | 'independent-house'
  | 'villa'
  | 'row-house'
  | 'duplex'
  | 'penthouse'
  | 'residential-plot'
  | 'farmhouse'
  | 'office'
  | 'shop'
  | 'showroom'
  | 'commercial-building'
  | 'commercial-plot'
  | 'factory'
  | 'warehouse'
  | 'godown'
  | 'industrial-shed'
  | 'industrial-plot'
  | 'industrial-building'
  | 'pg';

export type TenantPreference = 'boys-only' | 'girls-only' | 'family-only' | 'students-only' | 'working-professionals' | 'any';

export type RoomType = 'private' | 'shared';

export type NearbyLocationType =
  | 'school'
  | 'college'
  | 'hospital'
  | 'transit'
  | 'highway'
  | 'market'
  | 'park'
  | 'mall'
  | 'industrial'
  | 'airport';

export interface NearbyLocation {
  name: string;
  distance: string;
  type: NearbyLocationType;
}

export interface AdvertiserProfile {
  name: string;
  company?: string;
  roleLabel: string;
  localitiesServed?: string[];
  propertiesListed?: number;
  bio?: string;
}

export type ListingStatus = 'available' | 'under-offer' | 'coming-soon';

export type ConstructionStatus = 'ready-to-move' | 'under-construction' | 'new-booking' | 'resale';

export type FurnishingStatus = 'unfurnished' | 'semi-furnished' | 'furnished' | 'bare-shell' | 'warm-shell';

export type PostedByType = 'owner' | 'dealer';

export type UserRole = 'buyer' | 'owner' | 'dealer' | 'admin';

export type AreaUnit = 'sqft' | 'sqyd' | 'sqm' | 'acre' | 'guntha';

export type AreaBasis = 'carpet' | 'built-up' | 'super-built-up' | 'plot' | 'usable' | 'generic';

export interface PropertyArea {
  carpetSqFt?: number;
  builtUpSqFt?: number;
  superBuiltUpSqFt?: number;
  plotAreaSqFt?: number;
  usableSqFt?: number;
  displayValue: number;
  displayUnit: AreaUnit;
  primaryBasis: AreaBasis;
}

export interface PropertyPrice {
  amount?: number; // Total sale price in INR (for buy) or monthly rent in INR (for rent/lease)
  currency: 'INR';
  frequency?: 'total' | 'month' | 'bed';
  negotiable?: boolean;
  priceOnRequest?: boolean;
  maintenanceMonthly?: number;
  securityDeposit?: number;
  depositLabel?: string;
  availableFrom?: string;
  leaseDuration?: string;
}

export interface PropertyMediaItem {
  url: string;
  alt: string;
  caption?: string;
  focalClass?: string;
}

export interface PropertyFloorPlan {
  label: string;
  configuration: string;
  areaText: string;
  rooms: { name: string; dimensions: string }[];
}

export interface PropertyLegalInfo {
  reraStatus: 'registered-demo-note' | 'not-provided' | 'not-applicable';
  reraNote: string;
  reraNumber?: string;
  reraPhase?: string;
  reraPortalUrl?: string;
  naStatus?: string;
  record712?: string;
  record8A?: string;
  propertyCard?: string;
  approvedPlan?: string;
  buPermission?: string;
  landUse?: string;
  verificationNote: string;
}

export interface ResidentialSpecs {
  bhk?: number;
  bathrooms?: number;
  balconies?: number;
  floorNumber?: number;
  totalFloors?: number;
  parking?: string;
  propertyAge?: string;
  facing?: string;
  kitchenType?: string;
  flooring?: string;
  roomType?: RoomType;
  tenantPreference?: TenantPreference[];
}

export interface CommercialSpecs {
  floorNumber?: number;
  totalFloors?: number;
  frontageFt?: number;
  washrooms?: number;
  parking?: string;
  fitOut?: string;
  powerBackup?: string;
  ceilingHeightFt?: number;
  pantry?: boolean;
}

export interface IndustrialSpecs {
  gidcStatus: 'GIDC' | 'Non-GIDC';
  estateName?: string;
  clearHeightFt?: number;
  powerCapacity?: string;
  waterAvailability?: string;
  gasConnection?: string;
  roadWidthFt?: number;
  truckAccess?: string;
  loadingBays?: string;
  floorLoading?: string;
  craneProvision?: string;
}

export interface LandSpecs {
  landUse: 'Residential' | 'Commercial' | 'Industrial' | 'Agricultural';
  facing?: string;
  roadWidthFt?: number;
  frontageFt?: number;
  boundaryWall?: boolean;
  cornerPlot?: boolean;
  gidcStatus?: 'GIDC' | 'Non-GIDC';
}

export interface PropertyRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  intent: TransactionIntent;
  category: PropertyCategory;
  subtype: PropertySubtype;
  subtypeLabel: string;
  listingStatus: ListingStatus;
  constructionStatus?: ConstructionStatus;
  possessionLabel?: string;
  citySlug: string;
  city: string;
  district?: string;
  localitySlug: string;
  locality: string;
  subLocality?: string;
  addressDisplay: string;
  approxCoordinates?: { lat: number; lng: number };
  price: PropertyPrice;
  area: PropertyArea;
  furnishing?: FurnishingStatus;
  postedByType: PostedByType;
  advertiserLabel: string;
  advertiserProfile?: AdvertiserProfile;
  zeroBrokerage?: boolean;
  has3DFloorPlan?: boolean;
  brochureUrl?: string;
  brochureTitle?: string;
  highlights: string[];
  furnishingItems?: string[];
  nearbyLocations?: NearbyLocation[];
  amenities: Record<string, string[]>;
  residential?: ResidentialSpecs;
  commercial?: CommercialSpecs;
  industrial?: IndustrialSpecs;
  land?: LandSpecs;
  legal: PropertyLegalInfo;
  media: {
    gallery: PropertyMediaItem[];
    floorPlans?: PropertyFloorPlan[];
    youtubeVideos?: string[];
    instagramVideos?: string[];
    instagramVideoOrientations?: Record<string, 'vertical' | 'horizontal'>;
    mapUrl?: string;
  };
  postedDate: string;
  updatedDate: string;
  featured?: boolean;
  isDemoData: true;
}
