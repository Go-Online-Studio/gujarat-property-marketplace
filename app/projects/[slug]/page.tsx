import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Check, MapPin, ShieldAlert } from 'lucide-react';
import {
  getAllProjects,
  getProjectBySlug,
  getPropertiesByProject,
} from '@/lib/data/repositories';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyCard } from '@/components/property/PropertyCard';
import { EnquiryForm } from '@/components/forms/EnquiryForm';

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };
  return { title: project.name, description: project.overview };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const linkedUnits = getPropertiesByProject(project.id);

  return (
    <div className="container-page pb-16">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Projects', href: '/projects' },
          { label: project.city, href: `/locations/${project.citySlug}` },
          { label: project.name },
        ]}
      />

      <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#246BFD]">
            {project.projectStatus} · {project.category === 'commercial' ? 'Commercial Project' : 'Residential Project'} · Demo
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#142238]">
            {project.name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[#667386]">
            <MapPin className="h-4 w-4 text-[#94A3B8]" />
            <span>{project.addressDisplay}</span>
          </p>
        </div>
        <div className="md:text-right">
          <p className="font-display text-2xl font-bold text-[#142238] tabular-nums">
            {project.priceRangeLabel.replace(' (indicative demo range)', '')}
          </p>
          <p className="text-xs text-[#667386]">{project.developerLabel}</p>
        </div>
      </div>

      <div className="mt-5">
        <PropertyGallery
          title={project.name}
          gallery={project.media.gallery}
          floorPlans={project.media.floorPlans}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8 space-y-8">
          <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238]">Project overview</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#263445]">{project.overview}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[#F5F7FA] p-3">
                <p className="text-[11px] text-[#667386]">Status</p>
                <p className="mt-0.5 text-sm font-bold text-[#142238]">{project.projectStatus}</p>
              </div>
              <div className="rounded-xl bg-[#F5F7FA] p-3">
                <p className="text-[11px] text-[#667386]">Configurations</p>
                <p className="mt-0.5 text-sm font-bold text-[#142238]">{project.configurationsSummary}</p>
              </div>
              {project.towers && (
                <div className="rounded-xl bg-[#F5F7FA] p-3">
                  <p className="text-[11px] text-[#667386]">Towers</p>
                  <p className="mt-0.5 text-sm font-bold text-[#142238] tabular-nums">{project.towers}</p>
                </div>
              )}
              {project.totalUnitsLabel && (
                <div className="rounded-xl bg-[#F5F7FA] p-3">
                  <p className="text-[11px] text-[#667386]">Scale</p>
                  <p className="mt-0.5 text-sm font-bold text-[#142238]">{project.totalUnitsLabel}</p>
                </div>
              )}
            </div>
            <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-[#263445]">
                  <Check className="h-4 w-4 shrink-0 mt-0.5 text-[#147D55]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Configurations Table */}
          <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 overflow-x-auto">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238] mb-4">
              Sample unit configurations
            </h2>
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-[#E1E7EF] text-xs text-[#667386]">
                <tr>
                  <th className="pb-2.5 font-semibold">Configuration</th>
                  <th className="pb-2.5 font-semibold">Type</th>
                  <th className="pb-2.5 font-semibold">Area (sample)</th>
                  <th className="pb-2.5 font-semibold">Indicative Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {project.configurations.map((cfg) => (
                  <tr key={cfg.label}>
                    <td className="py-3 font-semibold text-[#142238]">{cfg.label}</td>
                    <td className="py-3 text-[#667386]">{cfg.category}</td>
                    <td className="py-3 text-[#263445] tabular-nums">{cfg.areaRange}</td>
                    <td className="py-3 font-semibold text-[#142238] tabular-nums">{cfg.indicativePrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Amenities */}
          <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#142238]">Planned amenities (sample)</h2>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {Object.entries(project.amenities).map(([group, list]) => (
                <div key={group}>
                  <h3 className="text-xs font-semibold text-[#667386] mb-2">{group}</h3>
                  <ul className="space-y-1.5 text-sm text-[#263445]">
                    {list.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#246BFD]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* GujRERA disclosure */}
          <section className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#9A6700]" />
              <h2 className="text-lg font-bold text-[#142238]">Regulatory & GujRERA note</h2>
            </div>
            <p className="mt-2 text-sm text-[#667386]">{project.reraNote}</p>
          </section>

          {/* Associated Units */}
          {linkedUnits.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-[#142238] mb-4">
                Associated sample listings in this project
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {linkedUnits.map((unit) => (
                  <PropertyCard key={unit.id} property={unit} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-[#E1E7EF] bg-white p-5">
          <EnquiryForm
            source={`project-${project.id}`}
            referenceId={project.id}
            heading="Enquire about this project"
            defaultMessage={`I would like brochure/configuration details for "${project.name}" (${project.locality}, ${project.city}).`}
          />
        </aside>
      </div>
    </div>
  );
}
