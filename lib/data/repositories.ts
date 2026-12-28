import { ALL_PROPERTIES } from '@/data/properties';
import projectsData from '@/data/projects.json';
import locationsData from '@/data/locations.json';
import insightsData from '@/data/locality-insights.json';
import faqData from '@/data/faq.json';
import type { PropertyRecord } from '@/types/property';
import type { ProjectRecord } from '@/types/project';
import type { CityRecord, LocalityInsightRecord, LocalityRecord } from '@/types/location';
import type { SearchFilters } from '@/types/search';
import { filterProperties, sortProperties } from '@/lib/search/search-engine';
import { getPrimaryAreaSqFt } from '@/lib/format/area';

const PROJECTS = projectsData as unknown as ProjectRecord[];
const CITIES = locationsData as unknown as CityRecord[];
const INSIGHTS = insightsData as unknown as LocalityInsightRecord[];

export interface FaqCategory {
  category: string;
  items: { q: string; a: string }[];
}

export function getAllProperties(): PropertyRecord[] {
  return ALL_PROPERTIES;
}

export function getPropertyBySlug(slug: string): PropertyRecord | undefined {
  return ALL_PROPERTIES.find((p) => p.slug === slug);
}

export function getPropertiesByIds(ids: string[]): PropertyRecord[] {
  const byId = new Map(ALL_PROPERTIES.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is PropertyRecord => Boolean(p));
}

export function searchProperties(filters: SearchFilters): {
  total: number;
  items: PropertyRecord[];
  pageItems: PropertyRecord[];
  totalPages: number;
} {
  const filtered = filterProperties(ALL_PROPERTIES, filters);
  const sorted = sortProperties(filtered, filters.sort);
  const total = sorted.length;
  const pageSize = Math.max(1, filters.pageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = sorted.slice(start, start + pageSize);

  return { total, items: sorted, pageItems, totalPages };
}

/**
 * Deterministic, explainable matching for similar properties.
 * Scores candidates by: same category/intent, same city, same locality,
 * similar BHK/subtype, price proximity, and area proximity.
 */
export function getSimilarProperties(target: PropertyRecord, limit = 6): PropertyRecord[] {
  const targetArea = getPrimaryAreaSqFt(target.area);
  const targetPrice = target.price.amount ?? 0;

  return ALL_PROPERTIES.filter((p) => p.id !== target.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === target.category) score += 40;
      if (candidate.intent === target.intent) score += 25;
      if (candidate.citySlug === target.citySlug) score += 20;
      if (candidate.localitySlug === target.localitySlug) score += 15;
      if (candidate.subtype === target.subtype) score += 12;
      if (
        target.residential?.bhk &&
        candidate.residential?.bhk &&
        target.residential.bhk === candidate.residential.bhk
      ) {
        score += 12;
      }

      const candPrice = candidate.price.amount ?? 0;
      if (targetPrice > 0 && candPrice > 0 && candidate.price.frequency === target.price.frequency) {
        const ratio = Math.min(targetPrice, candPrice) / Math.max(targetPrice, candPrice);
        score += Math.round(ratio * 15);
      }

      const candArea = getPrimaryAreaSqFt(candidate.area);
      if (targetArea > 0 && candArea > 0) {
        const ratio = Math.min(targetArea, candArea) / Math.max(targetArea, candArea);
        score += Math.round(ratio * 10);
      }

      return { candidate, score };
    })
    .filter((entry) => entry.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function getPropertiesByProject(projectId: string): PropertyRecord[] {
  return ALL_PROPERTIES.filter((p) => p.projectId === projectId);
}

export function getPropertiesByCity(citySlug: string): PropertyRecord[] {
  return ALL_PROPERTIES.filter((p) => p.citySlug === citySlug);
}

export function getPropertiesByLocality(citySlug: string, localitySlug: string): PropertyRecord[] {
  return ALL_PROPERTIES.filter((p) => p.citySlug === citySlug && p.localitySlug === localitySlug);
}

export function getCityCountMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const p of ALL_PROPERTIES) {
    map[p.citySlug] = (map[p.citySlug] ?? 0) + 1;
  }
  return map;
}

export function getAllProjects(): ProjectRecord[] {
  return PROJECTS;
}

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getProjectById(id: string): ProjectRecord | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function getAllCities(): CityRecord[] {
  return CITIES;
}

export function getCityBySlug(slug: string): CityRecord | undefined {
  const normalized = slug.toLowerCase().trim();
  return CITIES.find(
    (c) =>
      c.slug === normalized ||
      c.name.toLowerCase() === normalized ||
      c.aliases?.some((a) => a.toLowerCase() === normalized)
  );
}

export function getLocalitiesByCity(citySlug: string): LocalityRecord[] {
  return getCityBySlug(citySlug)?.localities ?? [];
}

export function getLocalityBySlug(citySlug: string, localitySlug: string): LocalityRecord | undefined {
  const normalized = localitySlug.toLowerCase().trim();
  return getLocalitiesByCity(citySlug).find(
    (l) =>
      l.slug === normalized ||
      l.name.toLowerCase() === normalized ||
      l.aliases?.some((a) => a.toLowerCase() === normalized)
  );
}

export function getInsightByCity(citySlug: string): LocalityInsightRecord | undefined {
  return INSIGHTS.find((i) => i.citySlug === citySlug);
}

export function getFaqCategories(): FaqCategory[] {
  return faqData as FaqCategory[];
}

export interface LocationSuggestion {
  id: string;
  label: string;
  subtitle: string;
  type: 'city' | 'locality' | 'project';
  citySlug: string;
  localitySlug?: string;
  query?: string;
  isGidc?: boolean;
}

export function getLocationSuggestions(input: string, limit = 8): LocationSuggestion[] {
  const q = input.toLowerCase().trim();
  const out: LocationSuggestion[] = [];

  for (const city of CITIES) {
    const cityMatches =
      !q ||
      city.name.toLowerCase().includes(q) ||
      city.aliases?.some((a) => a.toLowerCase().includes(q));
    if (cityMatches) {
      out.push({
        id: `city-${city.slug}`,
        label: city.name,
        subtitle: `${city.district} District · Gujarat`,
        type: 'city',
        citySlug: city.slug,
      });
    }

    for (const loc of city.localities) {
      const locMatches =
        q.length >= 1 &&
        (loc.name.toLowerCase().includes(q) ||
          loc.aliases?.some((a) => a.toLowerCase().includes(q)) ||
          `${loc.name} ${city.name}`.toLowerCase().includes(q));
      if (locMatches) {
        out.push({
          id: `loc-${city.slug}-${loc.slug}`,
          label: `${loc.name}, ${city.name}`,
          subtitle: loc.character,
          type: 'locality',
          citySlug: city.slug,
          localitySlug: loc.slug,
          isGidc: loc.isGidc,
        });
      }
    }
  }

  if (q.length >= 2) {
    for (const proj of PROJECTS) {
      if (proj.name.toLowerCase().includes(q) || proj.locality.toLowerCase().includes(q)) {
        out.push({
          id: `proj-${proj.id}`,
          label: proj.name,
          subtitle: `Project · ${proj.locality}, ${proj.city}`,
          type: 'project',
          citySlug: proj.citySlug,
          localitySlug: proj.localitySlug,
          query: proj.name.replace(' (Demo Project)', ''),
        });
      }
    }
  }

  return out.slice(0, limit);
}
