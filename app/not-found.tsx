import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <p className="text-sm font-semibold text-[#246BFD]">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#142238]">
        Page or property not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#667386]">
        The listing, project, or Gujarat location you requested does not exist in this demo dataset.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/properties"
          className="rounded-lg bg-[#246BFD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1857D6]"
        >
          Browse all listings
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA]"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
