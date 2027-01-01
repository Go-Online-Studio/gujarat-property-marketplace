import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllProperties,
  getPropertyBySlug,
  getSimilarProperties,
} from '@/lib/data/repositories';
import { formatPropertyPrice } from '@/lib/format/currency';
import { PropertyDetailClient } from '@/components/property/PropertyDetailClient';

export function generateStaticParams() {
  return getAllProperties().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) {
    return { title: 'Property Not Found' };
  }
  return {
    title: `${property.title} — ${formatPropertyPrice(property.price)}`,
    description: property.summary,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) notFound();

  const similarProperties = getSimilarProperties(property, 6);

  return (
    <PropertyDetailClient
      property={property}
      similarProperties={similarProperties}
    />
  );
}
