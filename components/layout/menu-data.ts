export interface MegaMenuLink {
  label: string;
  href: string;
  description?: string;
}

export interface MegaMenuSection {
  id: 'buyers' | 'tenants' | 'owners' | 'partners' | 'tools';
  label: string;
  leftTitle: string;
  leftLinks: MegaMenuLink[];
  middleTitle: string;
  middleGroups: { heading: string; links: MegaMenuLink[] }[];
  featured: {
    kicker: string;
    title: string;
    body: string;
    links: MegaMenuLink[];
    ctaLabel: string;
    ctaHref: string;
  };
}

export const MEGA_MENUS: MegaMenuSection[] = [
  {
    id: 'buyers',
    label: 'For Buyers',
    leftTitle: 'Buy by category',
    leftLinks: [
      { label: 'Buy a Home', href: '/buy' },
      { label: 'Buy an Apartment / Flat', href: '/properties?intent=buy&category=residential&type=apartment' },
      { label: 'Independent House / Villa', href: '/properties?intent=buy&category=residential&type=villa,independent-house,duplex' },
      { label: 'Residential Plots / Land', href: '/properties?intent=buy&category=land&type=residential-plot' },
      { label: 'Commercial Property', href: '/commercial' },
      { label: 'Industrial Property', href: '/industrial' },
      { label: 'New Launch Projects', href: '/projects' },
      { label: 'Ready-to-Move Homes', href: '/properties?intent=buy&category=residential&status=ready-to-move' },
      { label: 'Resale Properties', href: '/properties?intent=buy&category=residential&status=resale' },
    ],
    middleTitle: 'Popular Gujarat markets',
    middleGroups: [
      {
        heading: 'Explore cities',
        links: [
          { label: 'Vadodara', href: '/locations/vadodara' },
          { label: 'Ahmedabad', href: '/locations/ahmedabad' },
          { label: 'Surat', href: '/locations/surat' },
          { label: 'Rajkot', href: '/locations/rajkot' },
          { label: 'Gandhinagar', href: '/locations/gandhinagar' },
          { label: 'Anand', href: '/locations/anand' },
        ],
      },
      {
        heading: 'Search by budget',
        links: [
          { label: 'Under ₹50 Lakh', href: '/properties?intent=buy&maxPrice=5000000' },
          { label: '₹50 L – ₹1 Cr', href: '/properties?intent=buy&minPrice=5000000&maxPrice=10000000' },
          { label: '₹1 Cr – ₹2 Cr', href: '/properties?intent=buy&minPrice=10000000&maxPrice=20000000' },
          { label: 'Above ₹2 Cr', href: '/properties?intent=buy&minPrice=20000000' },
        ],
      },
    ],
    featured: {
      kicker: 'Buyer tools',
      title: 'Plan before you shortlist',
      body: 'Estimate monthly EMI, compare carpet areas across listings, and review illustrative locality snapshots.',
      links: [
        { label: 'Home Loan EMI Calculator', href: '/tools/emi-calculator' },
        { label: 'Compare Properties', href: '/compare' },
        { label: 'Purchase Cost Estimator', href: '/tools/purchase-cost' },
      ],
      ctaLabel: 'Browse all properties for sale',
      ctaHref: '/properties?intent=buy',
    },
  },
  {
    id: 'tenants',
    label: 'For Tenants',
    leftTitle: 'Rent & lease options',
    leftLinks: [
      { label: 'Rent a Home', href: '/rent' },
      { label: 'Rent an Apartment / Flat', href: '/properties?intent=rent&category=residential&type=apartment' },
      { label: 'Row House / Studio', href: '/properties?intent=rent&category=residential&type=row-house,studio' },
      { label: 'Furnished Properties', href: '/properties?intent=rent&furnishing=furnished' },
      { label: 'Semi-Furnished Properties', href: '/properties?intent=rent&furnishing=semi-furnished' },
      { label: 'Commercial Space for Rent', href: '/properties?intent=rent&category=commercial' },
      { label: 'Warehouses & Industrial Lease', href: '/properties?intent=lease&category=industrial' },
    ],
    middleTitle: 'Popular rental destinations',
    middleGroups: [
      {
        heading: 'Cities with rental inventory',
        links: [
          { label: 'Vadodara Rentals', href: '/properties?intent=rent&city=vadodara' },
          { label: 'Ahmedabad Rentals', href: '/properties?intent=rent&city=ahmedabad' },
          { label: 'Surat Leases', href: '/properties?intent=rent&city=surat' },
          { label: 'Gandhinagar Offices', href: '/properties?intent=rent&city=gandhinagar' },
          { label: 'Anand Rentals', href: '/properties?intent=rent&city=anand' },
        ],
      },
      {
        heading: 'Quick filters',
        links: [
          { label: 'Under ₹30,000 / month', href: '/properties?intent=rent&maxPrice=30000' },
          { label: 'Owner Listings', href: '/properties?intent=rent&postedBy=owner' },
          { label: 'Office Suites', href: '/properties?intent=rent&category=commercial&type=office' },
        ],
      },
    ],
    featured: {
      kicker: 'Tenant planning',
      title: 'Renting vs buying in Gujarat',
      body: 'Check annual rent outflow against ownership estimates and review common leave-and-licence FAQs.',
      links: [
        { label: 'Rent vs Buy Calculator', href: '/tools/rent-vs-buy' },
        { label: 'Rental Yield Calculator', href: '/tools/rental-yield' },
        { label: 'Renting & Leasing FAQ', href: '/faq' },
      ],
      ctaLabel: 'Explore rental listings',
      ctaHref: '/properties?intent=rent',
    },
  },
  {
    id: 'owners',
    label: 'For Owners',
    leftTitle: 'Owner enquiry options',
    leftLinks: [
      { label: 'Sell a Property', href: '/sell?intent=sell' },
      { label: 'Rent Out a Property', href: '/sell?intent=rent' },
      { label: 'Residential Enquiry', href: '/sell?category=residential' },
      { label: 'Commercial Enquiry', href: '/sell?category=commercial' },
      { label: 'Industrial / Shed Enquiry', href: '/sell?category=industrial' },
    ],
    middleTitle: 'Before you enquire',
    middleGroups: [
      {
        heading: 'Prepare property details',
        links: [
          { label: 'Area unit guide (Sq.ft. / Guntha)', href: '/tools/area-converter' },
          { label: 'Price per sq.ft. estimator', href: '/tools/price-per-sqft' },
          { label: 'Gujarat documents FAQ', href: '/faq' },
        ],
      },
      {
        heading: 'Coverage across Gujarat',
        links: [
          { label: 'All Gujarat Cities', href: '/locations' },
          { label: 'Platform Services', href: '/services' },
        ],
      },
    ],
    featured: {
      kicker: 'Frontend demo notice',
      title: 'Looking to sell or rent out?',
      body: 'Submit your property details via our owner enquiry form. This prototype records enquiries locally in the demo and does not publish live listings.',
      links: [
        { label: 'How enquiry assistance works', href: '/services' },
      ],
      ctaLabel: 'Go to owner enquiry form',
      ctaHref: '/sell',
    },
  },
  {
    id: 'partners',
    label: 'For Partners',
    leftTitle: 'Dealers & developers',
    leftLinks: [
      { label: 'Agent / Dealer Enquiry', href: '/contact?topic=dealer' },
      { label: 'Builder / Developer Enquiry', href: '/contact?topic=builder' },
      { label: 'Project Showcase Enquiry', href: '/contact?topic=project' },
      { label: 'Commercial Inventory Enquiry', href: '/contact?topic=commercial' },
      { label: 'Industrial Inventory Enquiry', href: '/contact?topic=industrial' },
    ],
    middleTitle: 'Explore directories',
    middleGroups: [
      {
        heading: 'Project showcase',
        links: [
          { label: 'All Demo Projects', href: '/projects' },
          { label: 'Residential Launches', href: '/projects?category=residential' },
          { label: 'Commercial Projects', href: '/projects?category=commercial' },
        ],
      },
      {
        heading: 'Regional focus',
        links: [
          { label: 'Vadodara & Central Gujarat', href: '/locations/vadodara' },
          { label: 'Ahmedabad & Gandhinagar', href: '/locations/ahmedabad' },
          { label: 'Surat & South Gujarat', href: '/locations/surat' },
        ],
      },
    ],
    featured: {
      kicker: 'Partner enquiries',
      title: 'Collaborate on Gujarat inventory',
      body: 'Share details about residential projects, commercial towers, or GIDC industrial properties. No partner portal or login exists in this phase.',
      links: [
        { label: 'About Kshetra', href: '/about' },
      ],
      ctaLabel: 'Submit partner enquiry',
      ctaHref: '/contact?topic=builder',
    },
  },
  {
    id: 'tools',
    label: 'Property Tools',
    leftTitle: 'Calculators & utilities',
    leftLinks: [
      { label: 'Home Loan EMI Calculator', href: '/tools/emi-calculator' },
      { label: 'Affordability Calculator', href: '/tools/affordability-calculator' },
      { label: 'Price per sq.ft. Calculator', href: '/tools/price-per-sqft' },
      { label: 'Area Converter', href: '/tools/area-converter' },
      { label: 'Rental Yield Calculator', href: '/tools/rental-yield' },
      { label: 'Rent vs Buy Calculator', href: '/tools/rent-vs-buy' },
      { label: 'Purchase Cost Estimator', href: '/tools/purchase-cost' },
    ],
    middleTitle: 'Your saved workspace',
    middleGroups: [
      {
        heading: 'Browser-local tools',
        links: [
          { label: 'Saved Favourites', href: '/favorites' },
          { label: 'Compare Properties', href: '/compare' },
          { label: 'All Property Tools Hub', href: '/tools' },
        ],
      },
      {
        heading: 'Gujarat reference',
        links: [
          { label: 'GujRERA & Document FAQ', href: '/faq' },
          { label: 'Data Disclaimer', href: '/disclaimer' },
        ],
      },
    ],
    featured: {
      kicker: 'Transparent math',
      title: 'Indicative estimates, zero guesswork',
      body: 'Every calculator shows explicit formulas, editable assumptions, and Gujarat-specific caveats such as variable Bigha/Vigha definitions.',
      links: [],
      ctaLabel: 'Open tools hub',
      ctaHref: '/tools',
    },
  },
];
