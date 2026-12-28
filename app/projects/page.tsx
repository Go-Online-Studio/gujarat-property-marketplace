import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllCities, getAllProjects } from '@/lib/data/repositories';
import { ProjectCard } from '@/components/project/ProjectCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'New Launch Projects in Gujarat',
  description:
    'Browse sample residential and commercial new-launch projects across Vadodara, Ahmedabad, and Surat.',
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const allProjects = getAllProjects();
  const cities = getAllCities();

  const filtered = allProjects.filter((proj) => {
    if (params.city && proj.citySlug !== params.city.toLowerCase()) return false;
    if (params.category && proj.category !== params.category.toLowerCase()) return false;
    if (params.q) {
      const q = params.q.toLowerCase();
      if (
        !proj.name.toLowerCase().includes(q) &&
        !proj.city.toLowerCase().includes(q) &&
        !proj.locality.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const projectCities = cities.filter((c) => allProjects.some((p) => p.citySlug === c.slug));

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Projects' }]} />

      <div className="mt-2 border-b border-[#E1E7EF] pb-5">
        <p className="text-xs font-semibold text-[#246BFD]">New launch directory (demo data)</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
          Residential & commercial projects across Gujarat
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#667386]">
          Projects are modelled separately from individual resale or rental listings. All developer
          names, pricing bands, and timelines shown here are illustrative sample fixtures.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href="/projects"
            className={cn(
              'rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
              !params.category && !params.city && !params.q
                ? 'border-[#142238] bg-[#142238] text-white'
                : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
            )}
          >
            All Projects ({allProjects.length})
          </Link>
          <Link
            href="/projects?category=residential"
            className={cn(
              'rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
              params.category === 'residential'
                ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
            )}
          >
            Residential
          </Link>
          <Link
            href="/projects?category=commercial"
            className={cn(
              'rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
              params.category === 'commercial'
                ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
            )}
          >
            Commercial
          </Link>
          {projectCities.map((c) => (
            <Link
              key={c.slug}
              href={`/projects?city=${c.slug}`}
              className={cn(
                'rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors',
                params.city === c.slug
                  ? 'border-[#246BFD] bg-[#EEF4FF] text-[#246BFD]'
                  : 'border-[#E1E7EF] bg-white text-[#263445] hover:bg-[#F5F7FA]'
              )}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E1E7EF] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#142238]">No demo projects match those filters.</p>
          <Link href="/projects" className="mt-4 inline-block text-sm font-semibold text-[#246BFD]">
            Show all demo projects
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
