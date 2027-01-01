import React from 'react';
import Link from 'next/link';
import { Building, ExternalLink } from 'lucide-react';
import { siteConfig } from '@/lib/config/site';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#E1E7EF] bg-[#142238] text-[#D7E0EC]">
      <div className="container-page py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#246BFD] text-white">
                <Building className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                {siteConfig.brandName}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#AAB8CC]">
              A Gujarat-focused real estate discovery prototype covering residential homes,
              commercial spaces, industrial estates, plots, and practical property calculators.
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[#8EA0B8]">
              {siteConfig.demoDisclosureLong}
            </p>
          </div>

          {/* Discovery */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Discover</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#AAB8CC]">
              <li><Link href="/buy" className="hover:text-white transition-colors">Buy Property</Link></li>
              <li><Link href="/rent" className="hover:text-white transition-colors">Rent & Lease</Link></li>
              <li><Link href="/commercial" className="hover:text-white transition-colors">Commercial</Link></li>
              <li><Link href="/industrial" className="hover:text-white transition-colors">Industrial & GIDC</Link></li>
              <li><Link href="/properties?status=under-construction,new-booking" className="hover:text-white transition-colors">Under Construction</Link></li>
              <li><Link href="/properties" className="hover:text-white transition-colors">All Listings</Link></li>
            </ul>
          </div>

          {/* Cities */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Gujarat Cities</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#AAB8CC]">
              <li><Link href="/locations/vadodara" className="hover:text-white transition-colors">Vadodara</Link></li>
              <li><Link href="/locations/ahmedabad" className="hover:text-white transition-colors">Ahmedabad</Link></li>
              <li><Link href="/locations/surat" className="hover:text-white transition-colors">Surat</Link></li>
              <li><Link href="/locations/rajkot" className="hover:text-white transition-colors">Rajkot</Link></li>
              <li><Link href="/locations/gandhinagar" className="hover:text-white transition-colors">Gandhinagar</Link></li>
              <li><Link href="/locations" className="hover:text-white transition-colors">View all cities</Link></li>
            </ul>
          </div>

          {/* Tools */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Tools & Saved</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#AAB8CC]">
              <li><Link href="/tools/emi-calculator" className="hover:text-white transition-colors">EMI Calculator</Link></li>
              <li><Link href="/tools/affordability-calculator" className="hover:text-white transition-colors">Affordability</Link></li>
              <li><Link href="/tools/area-converter" className="hover:text-white transition-colors">Area Converter</Link></li>
              <li><Link href="/tools/rental-yield" className="hover:text-white transition-colors">Rental Yield</Link></li>
              <li><Link href="/favorites" className="hover:text-white transition-colors">Saved Properties</Link></li>
              <li><Link href="/compare" className="hover:text-white transition-colors">Compare List</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#AAB8CC]">
              <li><Link href="/sell" className="hover:text-white transition-colors">Owner / Dealer Intake</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Main Admin Console</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        {/* Official reference portals */}
        <div className="mt-10 border-t border-white/10 pt-6">
          <p className="text-xs font-medium text-[#8EA0B8] mb-3">
            Official Gujarat reference portals (verify records independently before any transaction):
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#CBD5E1]">
            {siteConfig.officialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>{link.label}</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#8EA0B8] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.brandName}. Frontend prototype using sample Gujarat real estate data.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy (Draft)</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms (Draft)</Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
