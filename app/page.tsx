import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Calculator,
  Compass,
  Factory,
  GitCompareArrows,
  Home,
  KeyRound,
  LandPlot,
  Ruler,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  getAllCities,
  getAllProperties,
  getCityCountMap,
} from '@/lib/data/repositories';
import { PropertySearch } from '@/components/search/PropertySearch';
import { PropertyCard } from '@/components/property/PropertyCard';
import { CarouselRail } from '@/components/ui/CarouselRail';
import { SafeImage } from '@/components/ui/SafeImage';
import { HomeMotionWrapper } from '@/components/home/HomeMotionWrapper';
import { RecentActivityBar } from '@/components/home/RecentActivityBar';
import { CityLocalitiesSection } from '@/components/home/CityLocalitiesSection';
import { siteConfig } from '@/lib/config/site';

export default function HomePage() {
  const allProperties = getAllProperties();
  const cities = getAllCities();
  const cityCounts = getCityCountMap();

  const countsByLocality: Record<string, number> = {};
  for (const p of allProperties) {
    const k = `${p.citySlug}::${p.localitySlug}`;
    countsByLocality[k] = (countsByLocality[k] ?? 0) + 1;
  }

  // Deterministic, explainable rails (no fake AI recommendations)
  const featuredHomesBuy = allProperties
    .filter((p) => p.category === 'residential' && p.intent === 'buy')
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.updatedDate.localeCompare(a.updatedDate))
    .slice(0, 6);

  const rentalListings = allProperties
    .filter((p) => p.intent === 'rent' || p.intent === 'lease')
    .slice(0, 6);

  const commercialListings = allProperties
    .filter((p) => p.category === 'commercial')
    .slice(0, 6);

  const industrialListings = allProperties
    .filter((p) => p.category === 'industrial')
    .slice(0, 6);

  const underConstructionListings = allProperties.filter(
    (p) => p.constructionStatus === 'under-construction' || p.constructionStatus === 'new-booking'
  );

  const categoryTiles = [
    {
      title: 'Residential Homes',
      desc: 'Apartments, villas, duplexes & resale flats',
      href: '/buy',
      icon: Home,
      image: '/images/apartment-living.jpg',
    },
    {
      title: 'Rental Properties',
      desc: 'Furnished & semi-furnished homes for rent',
      href: '/rent',
      icon: KeyRound,
      image: '/images/villa-exterior.jpg',
    },
    {
      title: 'Commercial Spaces',
      desc: 'Offices, retail shops, showrooms & buildings',
      href: '/commercial',
      icon: Building2,
      image: '/images/commercial-office.jpg',
    },
    {
      title: 'Industrial & GIDC',
      desc: 'Warehouses, sheds, factories & logistics bays',
      href: '/industrial',
      icon: Factory,
      image: '/images/industrial-warehouse.jpg',
    },
    {
      title: 'Plots & Land',
      desc: 'Residential, commercial & industrial land parcels',
      href: '/properties?category=land',
      icon: LandPlot,
      image: '/images/retail-project.jpg',
    },
  ];

  const budgetLinks = [
    { label: 'Under ₹50 Lakh', subtitle: 'Starter apartments & plots', href: '/properties?intent=buy&maxPrice=5000000' },
    { label: '₹50 L – ₹1 Crore', subtitle: '2–3 BHK homes & compact offices', href: '/properties?intent=buy&minPrice=5000000&maxPrice=10000000' },
    { label: '₹1 Cr – ₹2 Crore', subtitle: 'Corner flats, duplexes & villas', href: '/properties?intent=buy&minPrice=10000000&maxPrice=20000000' },
    { label: 'Above ₹2 Crore', subtitle: 'Villas, showrooms & industrial sheds', href: '/properties?intent=buy&minPrice=20000000' },
  ];

  const tools = [
    { title: 'Home Loan EMI Calculator', desc: 'Monthly repayment & principal/interest split.', href: '/tools/emi-calculator', icon: Calculator },
    { title: 'Affordability Calculator', desc: 'Indicative budget based on income and debt.', href: '/tools/affordability-calculator', icon: Compass },
    { title: 'Area Converter', desc: 'Sq.ft., sq.yd., Guntha, Acre & Gujarat Bigha note.', href: '/tools/area-converter', icon: Ruler },
    { title: 'Rental Yield Calculator', desc: 'Gross and net annual rental return formulas.', href: '/tools/rental-yield', icon: TrendingUp },
    { title: 'Compare Properties', desc: 'Side-by-side specs adapted by category.', href: '/compare', icon: GitCompareArrows },
  ];

  return (
    <HomeMotionWrapper>
      {/* Search-First Hero */}
      <section className="relative overflow-x-clip border-b border-[#E1E7EF] bg-[#142238]">
        <div className="absolute inset-0">
          <SafeImage
            src="/images/hero-gujarat.jpg"
            alt="Contemporary residential architecture across Gujarat at golden hour"
            priority
            className="opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#142238]/85 via-[#142238]/72 to-[#142238]/92"
          />
        </div>

        <div className="relative container-page pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-18">
          <div className="max-w-3xl" data-hero-reveal>
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#93B8FF]">
              Gujarat-wide property discovery
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.12] tracking-tight text-white">
              Find homes, offices, and industrial spaces across Gujarat.
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D7E0EC]">
              Search apartments, bungalows, rentals, showrooms, GIDC warehouses, and plots across
              Vadodara, Ahmedabad, Surat, Rajkot, and beyond.
            </p>
          </div>

          <div className="mt-7 sm:mt-8" data-hero-reveal>
            <PropertySearch initialTab="buy" />
          </div>

          <p className="mt-4 text-xs text-[#AAB8CC]" data-hero-reveal>
            {siteConfig.demoDisclosureShort} All listings and prices in this phase are sample data.
          </p>
        </div>
      </section>

      {/* Main Content Stack */}
      <div className="container-page space-y-14 sm:space-y-18 py-12 sm:py-16">
        {/* Recent Searches / Recently Viewed (only rendered when history exists) */}
        <RecentActivityBar />

        {/* Explore by Property Category */}
        <section data-section-reveal>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
                Explore by property type
              </h2>
              <p className="mt-1 text-sm text-[#667386]">
                Dedicated discovery flows with category-specific filters and specifications.
              </p>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#246BFD] hover:text-[#1857D6]"
            >
              <span>Browse all {allProperties.length} sample listings</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categoryTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.href}
                  href={tile.href}
                  className="group overflow-hidden rounded-xl border border-[#E1E7EF] bg-white transition-all hover:border-[#246BFD] hover:shadow-[0_10px_24px_rgba(20,34,56,0.08)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2F7]">
                    <SafeImage
                      src={tile.image}
                      alt={tile.title}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-[#142238]">
                      <Icon className="h-4 w-4 text-[#246BFD] shrink-0" />
                      <h3 className="text-sm font-bold group-hover:text-[#246BFD] transition-colors">
                        {tile.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#667386]">
                      {tile.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Popular Cities Across Gujarat */}
        <section data-section-reveal>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
                Popular cities across Gujarat
              </h2>
              <p className="mt-1 text-sm text-[#667386]">
                Vadodara is richly seeded as our initial market, with Gujarat-wide city pages ready to explore.
              </p>
            </div>
            <Link
              href="/locations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#246BFD] hover:text-[#1857D6]"
            >
              <span>All {cities.length} Gujarat cities</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cities.slice(0, 6).map((city) => {
              const count = cityCounts[city.slug] ?? 0;
              return (
                <Link
                  key={city.slug}
                  href={`/locations/${city.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#E1E7EF] bg-white transition-all hover:border-[#246BFD]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF2F7]">
                    <SafeImage
                      src={city.heroImage}
                      alt={`${city.name} real estate`}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold text-[#142238] group-hover:text-[#246BFD] truncate">
                      {city.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#667386] tabular-nums">
                      {count} sample {count === 1 ? 'listing' : 'listings'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Residential Homes for Sale Carousel */}
        <div data-section-reveal>
          <CarouselRail
            title="Residential properties for sale"
            subtitle="Featured and recently updated sample homes sorted deterministically."
            action={
              <Link
                href="/properties?intent=buy&category=residential"
                className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap"
              >
                View all
              </Link>
            }
          >
            {featuredHomesBuy.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </CarouselRail>
        </div>

        {/* Under Construction & New Launch Listings (direct property cards, no separate Projects section) */}
        {underConstructionListings.length > 0 && (
          <div data-section-reveal>
            <CarouselRail
              title="Under construction & new launch listings"
              subtitle="Listed directly by owners and dealers with construction status and indicative possession timelines."
              action={
                <Link
                  href="/properties?status=under-construction,new-booking"
                  className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap"
                >
                  View all
                </Link>
              }
            >
              {underConstructionListings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </CarouselRail>
          </div>
        )}

        {/* Browse by Budget */}
        <section data-section-reveal className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
            Browse by budget
          </h2>
          <p className="mt-1 text-sm text-[#667386]">
            Jump straight into sample sale inventory across practical INR price brackets.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {budgetLinks.map((b) => (
              <Link
                key={b.label}
                href={b.href}
                className="group flex items-center justify-between rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-4 transition-colors hover:border-[#246BFD] hover:bg-white"
              >
                <div>
                  <p className="font-display text-base font-bold text-[#142238] group-hover:text-[#246BFD] tabular-nums">
                    {b.label}
                  </p>
                  <p className="mt-1 text-xs text-[#667386]">{b.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#246BFD]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Commercial Opportunities */}
        <div data-section-reveal>
          <CarouselRail
            title="Commercial offices, shops & showrooms"
            subtitle="Usable area, floor plate, frontage, and fit-out specs built for business occupiers."
            action={
              <Link
                href="/commercial"
                className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap"
              >
                Explore commercial
              </Link>
            }
          >
            {commercialListings.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </CarouselRail>
        </div>

        {/* Industrial & GIDC Opportunities */}
        <div data-section-reveal>
          <div className="rounded-2xl border border-[#CBD5E1] bg-[#1F2D3D] p-5 sm:p-8 text-white">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#F0B27A]">
                  Industrial & Logistics Desk
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Factories, warehouses & GIDC sheds
                </h2>
                <p className="mt-1 text-sm text-[#CBD5E1]">
                  Filter by GIDC status, clear height, power capacity, and heavy truck access.
                </p>
              </div>
              <Link
                href="/industrial"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C26D1F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A65A16] transition-colors whitespace-nowrap"
              >
                <span>Open Industrial Hub</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {industrialListings.slice(0, 3).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </div>

        {/* Rentals Carousel */}
        <div data-section-reveal>
          <CarouselRail
            title="Properties for rent & lease"
            subtitle="Monthly rent, deposit, maintenance, and furnishing status displayed upfront."
            action={
              <Link
                href="/rent"
                className="text-sm font-semibold text-[#246BFD] hover:text-[#1857D6] whitespace-nowrap"
              >
                Explore rentals
              </Link>
            }
          >
            {rentalListings.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </CarouselRail>
        </div>

        {/* City-Aware Localities */}
        <div data-section-reveal>
          <CityLocalitiesSection cities={cities} countsByLocality={countsByLocality} />
        </div>

        {/* Property Tools */}
        <section data-section-reveal>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#142238]">
                Practical property tools
              </h2>
              <p className="mt-1 text-sm text-[#667386]">
                Transparent calculators built for Indian INR budgets and Gujarat land units.
              </p>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#246BFD] hover:text-[#1857D6]"
            >
              <span>View all 7 tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group rounded-xl border border-[#E1E7EF] bg-white p-5 transition-all hover:border-[#246BFD]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#246BFD]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-[#142238] group-hover:text-[#246BFD]">
                    {tool.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#667386]">
                    {tool.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Factual Platform Principles */}
        <section data-section-reveal className="grid grid-cols-1 gap-6 md:grid-cols-3 border-t border-[#E1E7EF] pt-10">
          <div>
            <div className="flex items-center gap-2 text-[#142238]">
              <ShieldCheck className="h-5 w-5 text-[#147D55]" />
              <h3 className="text-base font-bold">Honest data presentation</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#667386]">
              No fabricated verification badges, invented GujRERA numbers, or fake user reviews.
              Missing disclosures are clearly labelled as not provided.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[#142238]">
              <Ruler className="h-5 w-5 text-[#246BFD]" />
              <h3 className="text-base font-bold">Distinct area & legal fields</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#667386]">
              Carpet, built-up, super built-up, usable, and plot areas stay separated so buyers and
              businesses compare properties accurately.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[#142238]">
              <Compass className="h-5 w-5 text-[#246BFD]" />
              <h3 className="text-base font-bold">Gujarat-first taxonomy</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#667386]">
              Built around Indian lakh/crore pricing, Guntha and Vigha caveats, residential corridors,
              and GIDC industrial estate requirements.
            </p>
          </div>
        </section>

        {/* Owner / Dealer Listing Intake CTA */}
        <section
          data-section-reveal
          className="flex flex-col gap-5 rounded-2xl border border-[#E1E7EF] bg-white p-6 sm:p-8 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-xl">
            <h2 className="text-xl sm:text-2xl font-bold text-[#142238]">
              Looking to sell, rent out, or lease a property?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#667386]">
              Share property details through our enquiry form. Note that this frontend prototype
              demonstrates local validation only and does not publish live listings.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/sell"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#246BFD] px-5 text-sm font-semibold text-white hover:bg-[#1857D6] transition-colors"
            >
              Owner Enquiry
            </Link>
            <Link
              href="/sell?role=dealer"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#142238] hover:bg-[#F5F7FA] transition-colors"
            >
              Dealer Enquiry
            </Link>
          </div>
        </section>
      </div>
    </HomeMotionWrapper>
  );
}
