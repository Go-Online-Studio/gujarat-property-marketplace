import React from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import type { ProjectRecord } from '@/types/project';
import { SafeImage } from '@/components/ui/SafeImage';

export function ProjectCard({ project }: { project: ProjectRecord }) {
  const cover = project.media.gallery[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E1E7EF] bg-white transition-all duration-200 hover:border-[#C2CEDD] hover:shadow-[0_10px_28px_rgba(20,34,56,0.08)]">
      <Link href={`/projects/${project.slug}`} className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EEF2F7]">
        <SafeImage
          src={cover?.url ?? ''}
          alt={cover?.alt ?? project.name}
          focalClass={cover?.focalClass}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142238]/75 via-[#142238]/20 to-transparent"
        />
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
          <span>{project.projectStatus}</span>
          <span>{project.category === 'commercial' ? 'Commercial' : 'Residential'}</span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <p className="text-xs font-medium text-[#667386] truncate">
            {project.developerLabel}
          </p>
          <Link href={`/projects/${project.slug}`} className="mt-1 block">
            <h3 className="text-base font-bold text-[#142238] group-hover:text-[#246BFD] transition-colors line-clamp-1">
              {project.name}
            </h3>
          </Link>
          <p className="mt-1 flex items-center gap-1 text-sm text-[#667386]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <span className="truncate">
              {project.locality}, {project.city}
            </span>
          </p>
          <p className="mt-3 font-display text-base font-bold text-[#142238] tabular-nums">
            {project.priceRangeLabel.replace(' (indicative demo range)', '')}
          </p>
          <p className="mt-1 text-xs text-[#667386]">
            {project.configurationsSummary} · Sample range
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#EEF2F7] pt-3">
          <span className="text-xs text-[#667386] truncate pr-2">{project.possessionLabel}</span>
          <Link
            href={`/projects/${project.slug}`}
            className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap shrink-0"
          >
            View Project
          </Link>
        </div>
      </div>
    </article>
  );
}
