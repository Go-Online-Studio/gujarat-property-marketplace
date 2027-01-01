import type {
  ConstructionStatus,
  FurnishingStatus,
  PostedByType,
  PropertyCategory,
  PropertyRecord,
  PropertySubtype,
  TenantPreference,
  TransactionIntent,
} from '@/types/property';
import type { SearchFilters, SortOption } from '@/types/search';
import { getPrimaryAreaSqFt } from '@/lib/format/area';

export const DEFAULT_PAGE_SIZE = 9;

export const CONSTRUCTION_STATUS_LABELS: Record<ConstructionStatus, string> = {
  'ready-to-move': 'Ready to Move',
  'under-construction': 'Under Construction',
  'new-booking': 'New Launch',
  'resale': 'Resale',
};

export function createEmptyFilters(overrides?: Partial<SearchFilters>): SearchFilters {
  return {
    subtypes: [],
    bhk: [],
    constructionStatuses: [],
    furnishing: [],
    postedBy: [],
    amenities: [],
    tenantPreferences: [],
    sort: 'recommended',
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    ...overrides,
  };
}

function splitParam(value: string | string[] | null | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(',') : value;
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function numParam(value: string | string[] | null | undefined): number | undefined {
  if (!value) return undefined;
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function strParam(value: string | string[] | null | undefined): string | undefined {
  if (!value) return undefined;
  const raw = (Array.isArray(value) ? value[0] : value).trim();
  return raw.length > 0 ? raw : undefined;
}

export function parseSearchParams(
  input: URLSearchParams | Record<string, string | string[] | undefined>
): SearchFilters {
  const get = (key: string): string | string[] | undefined => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    return input[key];
  };

  const intentRaw = strParam(get('intent'))?.toLowerCase();
  const intent: TransactionIntent | undefined =
    intentRaw === 'buy' || intentRaw === 'rent' || intentRaw === 'lease' ? intentRaw : undefined;

  const categoryRaw = strParam(get('category'))?.toLowerCase();
  const category: PropertyCategory | undefined =
    categoryRaw === 'residential' ||
    categoryRaw === 'commercial' ||
    categoryRaw === 'industrial' ||
    categoryRaw === 'land'
      ? categoryRaw
      : undefined;

  const sortRaw = strParam(get('sort'))?.toLowerCase();
  const validSorts: SortOption[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'area-asc', 'area-desc'];
  const sort: SortOption = validSorts.includes(sortRaw as SortOption)
    ? (sortRaw as SortOption)
    : 'recommended';

  const pageNum = Math.max(1, Math.floor(numParam(get('page')) ?? 1));

  return {
    intent,
    category,
    subtypes: splitParam(get('type')) as PropertySubtype[],
    city: strParam(get('city'))?.toLowerCase(),
    locality: strParam(get('locality'))?.toLowerCase(),
    query: strParam(get('q')),
    minPrice: numParam(get('minPrice')),
    maxPrice: numParam(get('maxPrice')),
    minArea: numParam(get('minArea')),
    maxArea: numParam(get('maxArea')),
    bhk: splitParam(get('bhk'))
      .map((b) => Number(b))
      .filter((n) => Number.isFinite(n) && n > 0),
    bathrooms: numParam(get('bath')),
    constructionStatuses: splitParam(get('status')) as ConstructionStatus[],
    furnishing: splitParam(get('furnishing')) as FurnishingStatus[],
    postedBy: splitParam(get('postedBy')) as PostedByType[],
    amenities: splitParam(get('amenities')),
    gidcOnly: strParam(get('gidc')) === 'true',
    zeroBrokerageOnly: strParam(get('zeroBrokerage')) === 'true',
    tenantPreferences: splitParam(get('tenant')) as TenantPreference[],
    sort,
    page: pageNum,
    pageSize: DEFAULT_PAGE_SIZE,
  };
}

export function buildSearchParams(filters: Partial<SearchFilters>): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.intent) params.set('intent', filters.intent);
  if (filters.category) params.set('category', filters.category);
  if (filters.subtypes && filters.subtypes.length > 0) params.set('type', filters.subtypes.join(','));
  if (filters.city) params.set('city', filters.city.toLowerCase());
  if (filters.locality) params.set('locality', filters.locality.toLowerCase());
  if (filters.query && filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.minPrice !== undefined && filters.minPrice > 0) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined && filters.maxPrice > 0) params.set('maxPrice', String(filters.maxPrice));
  if (filters.minArea !== undefined && filters.minArea > 0) params.set('minArea', String(filters.minArea));
  if (filters.maxArea !== undefined && filters.maxArea > 0) params.set('maxArea', String(filters.maxArea));
  if (filters.bhk && filters.bhk.length > 0) params.set('bhk', filters.bhk.join(','));
  if (filters.bathrooms !== undefined && filters.bathrooms > 0) params.set('bath', String(filters.bathrooms));
  if (filters.constructionStatuses && filters.constructionStatuses.length > 0) {
    params.set('status', filters.constructionStatuses.join(','));
  }
  if (filters.furnishing && filters.furnishing.length > 0) {
    params.set('furnishing', filters.furnishing.join(','));
  }
  if (filters.postedBy && filters.postedBy.length > 0) params.set('postedBy', filters.postedBy.join(','));
  if (filters.amenities && filters.amenities.length > 0) params.set('amenities', filters.amenities.join(','));
  if (filters.gidcOnly) params.set('gidc', 'true');
  if (filters.zeroBrokerageOnly) params.set('zeroBrokerage', 'true');
  if (filters.tenantPreferences && filters.tenantPreferences.length > 0) {
    params.set('tenant', filters.tenantPreferences.join(','));
  }
  if (filters.sort && filters.sort !== 'recommended') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function filterProperties(properties: PropertyRecord[], filters: SearchFilters): PropertyRecord[] {
  return properties.filter((p) => {
    if (filters.intent) {
      // Allow rent and lease to match smoothly when user picks rent on commercial/industrial
      if (filters.intent === 'rent' && (p.intent === 'rent' || p.intent === 'lease')) {
        // matches
      } else if (p.intent !== filters.intent) {
        return false;
      }
    }

    if (filters.category && p.category !== filters.category) return false;

    if (filters.subtypes.length > 0 && !filters.subtypes.includes(p.subtype)) return false;

    if (filters.city && p.citySlug !== filters.city && p.city.toLowerCase() !== filters.city) {
      return false;
    }

    if (
      filters.locality &&
      p.localitySlug !== filters.locality &&
      !p.locality.toLowerCase().includes(filters.locality)
    ) {
      return false;
    }

    if (filters.query && filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      const haystack = [
        p.title,
        p.summary,
        p.city,
        p.locality,
        p.subLocality ?? '',
        p.subtypeLabel,
        p.category,
        p.industrial?.estateName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      const matchesAll = tokens.every((tok) => haystack.includes(tok));
      if (!matchesAll) return false;
    }

    if (filters.minPrice !== undefined) {
      if (p.price.amount === undefined || p.price.amount < filters.minPrice) return false;
    }
    if (filters.maxPrice !== undefined) {
      if (p.price.amount === undefined || p.price.amount > filters.maxPrice) return false;
    }

    const areaSqFt = getPrimaryAreaSqFt(p.area);
    if (filters.minArea !== undefined && areaSqFt < filters.minArea) return false;
    if (filters.maxArea !== undefined && areaSqFt > filters.maxArea) return false;

    if (filters.bhk.length > 0) {
      // Only match properties that genuinely have BHK
      const propBhk = p.residential?.bhk;
      if (propBhk === undefined) return false;
      const matches = filters.bhk.some((b) => (b >= 4 ? propBhk >= 4 : propBhk === b));
      if (!matches) return false;
    }

    if (filters.bathrooms !== undefined && filters.bathrooms > 0) {
      const baths = p.residential?.bathrooms ?? p.commercial?.washrooms;
      if (baths === undefined || baths < filters.bathrooms) return false;
    }

    if (filters.constructionStatuses.length > 0) {
      if (!p.constructionStatus || !filters.constructionStatuses.includes(p.constructionStatus)) {
        return false;
      }
    }

    if (filters.furnishing.length > 0) {
      if (!p.furnishing || !filters.furnishing.includes(p.furnishing)) return false;
    }

    if (filters.postedBy.length > 0 && !filters.postedBy.includes(p.postedByType)) {
      return false;
    }

    if (filters.gidcOnly) {
      const status = p.industrial?.gidcStatus ?? p.land?.gidcStatus;
      if (status !== 'GIDC') return false;
    }

    if (filters.zeroBrokerageOnly && !p.zeroBrokerage) {
      return false;
    }

    if (filters.tenantPreferences.length > 0) {
      const prefs = p.residential?.tenantPreference ?? [];
      const matchesTenant = filters.tenantPreferences.some((tp) => prefs.includes(tp));
      if (!matchesTenant) return false;
    }

    if (filters.amenities.length > 0) {
      const propAmenities = Object.values(p.amenities)
        .flat()
        .map((a) => a.toLowerCase());
      const allFound = filters.amenities.every((a) =>
        propAmenities.some((pa) => pa.includes(a.toLowerCase()))
      );
      if (!allFound) return false;
    }

    return true;
  });
}

export function sortProperties(properties: PropertyRecord[], sort: SortOption): PropertyRecord[] {
  const list = [...properties];
  switch (sort) {
    case 'newest':
      return list.sort((a, b) => b.updatedDate.localeCompare(a.updatedDate));
    case 'price-asc':
      return list.sort(
        (a, b) => (a.price.amount ?? Number.MAX_SAFE_INTEGER) - (b.price.amount ?? Number.MAX_SAFE_INTEGER)
      );
    case 'price-desc':
      return list.sort((a, b) => (b.price.amount ?? -1) - (a.price.amount ?? -1));
    case 'area-asc':
      return list.sort((a, b) => getPrimaryAreaSqFt(a.area) - getPrimaryAreaSqFt(b.area));
    case 'area-desc':
      return list.sort((a, b) => getPrimaryAreaSqFt(b.area) - getPrimaryAreaSqFt(a.area));
    case 'recommended':
    default:
      // Deterministic ranking: featured flag first, then richest media, then newest update date
      return list.sort((a, b) => {
        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
        const mediaDiff = b.media.gallery.length - a.media.gallery.length;
        if (mediaDiff !== 0) return mediaDiff;
        return b.updatedDate.localeCompare(a.updatedDate);
      });
  }
}

export function buildSearchHeading(
  filters: SearchFilters,
  cityName?: string,
  localityName?: string
): string {
  const bhkPart =
    filters.bhk.length > 0 && (!filters.category || filters.category === 'residential')
      ? `${filters.bhk.map((b) => (b >= 4 ? '4+' : b)).join(', ')} BHK `
      : '';

  const categoryMap: Record<PropertyCategory, string> = {
    residential: 'homes',
    commercial: 'commercial properties',
    industrial: 'industrial properties',
    land: 'plots & land',
  };
  const isPgOnly = filters.subtypes.length === 1 && filters.subtypes[0] === 'pg';
  const noun = isPgOnly
    ? 'PG & student rooms'
    : filters.category
      ? categoryMap[filters.category]
      : 'properties';

  const intentPart =
    filters.intent === 'buy'
      ? 'for sale'
      : filters.intent === 'rent'
        ? 'for rent'
        : filters.intent === 'lease'
          ? 'for lease'
          : 'in Gujarat';

  const placePart = localityName
    ? `in ${localityName}${cityName ? `, ${cityName}` : ''}`
    : cityName
      ? `in ${cityName}`
      : filters.intent
        ? 'across Gujarat'
        : '';

  return `${bhkPart}${noun.charAt(0).toUpperCase() + noun.slice(1)} ${intentPart}${placePart ? ` ${placePart}` : ''}`.trim();
}
