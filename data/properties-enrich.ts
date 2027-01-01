import type {
  AdvertiserProfile,
  NearbyLocation,
  PropertyRecord,
} from '@/types/property';

const CITY_NEARBY: Record<string, NearbyLocation[]> = {
  vadodara: [
    { name: 'Navrachana / Local School', distance: '1.2 km', type: 'school' },
    { name: 'Multi-Speciality Hospital', distance: '1.8 km', type: 'hospital' },
    { name: 'Vadodara Junction / Transit', distance: '4.5 km', type: 'transit' },
    { name: 'Local Market & Mall', distance: '900 m', type: 'mall' },
  ],
  ahmedabad: [
    { name: 'SG Highway / Metro Access', distance: '1.4 km', type: 'transit' },
    { name: 'International School', distance: '1.6 km', type: 'school' },
    { name: 'Multi-Speciality Hospital', distance: '2.1 km', type: 'hospital' },
    { name: 'Shopping & Dining Hub', distance: '1.1 km', type: 'mall' },
  ],
  surat: [
    { name: 'BRTS Corridor Stop', distance: '650 m', type: 'transit' },
    { name: 'CBS / CBSE School', distance: '1.5 km', type: 'school' },
    { name: 'Civic Hospital & Clinic', distance: '2.0 km', type: 'hospital' },
    { name: 'Retail Promenade', distance: '1.3 km', type: 'mall' },
  ],
  rajkot: [
    { name: 'Ring Road Junction', distance: '1.0 km', type: 'highway' },
    { name: 'University & College', distance: '2.4 km', type: 'college' },
    { name: 'Medical Centre', distance: '1.9 km', type: 'hospital' },
    { name: 'Neighborhood Park', distance: '600 m', type: 'park' },
  ],
  gandhinagar: [
    { name: 'Sector Bus / Metro Link', distance: '1.1 km', type: 'transit' },
    { name: 'University Campus', distance: '2.6 km', type: 'college' },
    { name: 'Central Park Zone', distance: '800 m', type: 'park' },
    { name: 'Supermarket Arcade', distance: '750 m', type: 'market' },
  ],
  anand: [
    { name: 'SP University / Campus', distance: '850 m', type: 'college' },
    { name: 'Mota Bazaar Market', distance: '600 m', type: 'market' },
    { name: 'Anand Railway Station', distance: '4.2 km', type: 'transit' },
    { name: 'District Hospital', distance: '1.9 km', type: 'hospital' },
  ],
  ankleshwar: [
    { name: 'NH-48 Highway Access', distance: '2.2 km', type: 'highway' },
    { name: 'GIDC Estate Gate', distance: '1.4 km', type: 'industrial' },
    { name: 'Ankleshwar Station', distance: '3.8 km', type: 'transit' },
  ],
  vapi: [
    { name: 'NH-48 Corridor', distance: '1.9 km', type: 'highway' },
    { name: 'GIDC Industrial Zone', distance: '1.5 km', type: 'industrial' },
    { name: 'Vapi Railway Station', distance: '4.0 km', type: 'transit' },
  ],
};

const DEFAULT_NEARBY: NearbyLocation[] = [
  { name: 'Main Arterial Road', distance: '1.0 km', type: 'highway' },
  { name: 'Local School / College', distance: '1.7 km', type: 'school' },
  { name: 'Hospital & Pharmacy', distance: '2.2 km', type: 'hospital' },
  { name: 'Daily Needs Market', distance: '850 m', type: 'market' },
];

const SAMPLE_DEALERS = [
  'Aarav Realty Advisory (Demo)',
  'Kutch-Gujarat Estates (Demo)',
  'Charotar Property Desk (Demo)',
  'Panchmahal Homes Desk (Demo)',
];

const SAMPLE_OWNERS = [
  'R. Patel (Owner · Demo)',
  'M. Shah (Owner · Demo)',
  'K. Desai (Owner · Demo)',
  'N. Mehta (Owner · Demo)',
];

function deterministicIndex(seed: string, mod: number): number {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum = (sum + seed.charCodeAt(i) * (i + 1)) % 997;
  }
  return sum % mod;
}

function buildAdvertiserProfile(p: PropertyRecord): AdvertiserProfile {
  const idx = deterministicIndex(p.id, 4);
  if (p.postedByType === 'owner') {
    return {
      name: SAMPLE_OWNERS[idx],
      roleLabel: 'Owner',
      localitiesServed: [p.locality, p.city],
      propertiesListed: 1 + (idx % 2),
      bio: 'Direct individual owner listing shown equally alongside all dealers (no paid tiers or badges). Phone stays hidden until you submit an enquiry.',
    };
  }
  return {
    name: SAMPLE_DEALERS[idx],
    company: SAMPLE_DEALERS[idx],
    roleLabel: 'Dealer',
    localitiesServed: [p.locality, p.city],
    propertiesListed: 3 + (idx % 4),
    bio: 'Local property dealer profile displayed with equal placement and no featured/golden/silver tiers. Reveal contact only via property-linked enquiry.',
  };
}

/**
 * Deterministically enriches every property record with nearby landmarks, equal advertiser profiles,
 * furnishing lists, demo RERA references (with GujRERA QR URL), sample Instagram reels, and map URLs.
 * Never adds "Verified" tags or paid advertiser tiers.
 */
export function enrichProperty(p: PropertyRecord): PropertyRecord {
  const idx = deterministicIndex(p.id, 10);
  const cityKey = p.citySlug.toLowerCase();
  const nearbyLocations = p.nearbyLocations ?? CITY_NEARBY[cityKey] ?? DEFAULT_NEARBY;
  const advertiserProfile = p.advertiserProfile ?? buildAdvertiserProfile(p);

  const isRent = p.intent === 'rent' || p.intent === 'lease';
  const zeroBrokerage =
    p.zeroBrokerage !== undefined ? p.zeroBrokerage : p.postedByType === 'owner';

  const has3DFloorPlan =
    p.has3DFloorPlan !== undefined
      ? p.has3DFloorPlan
      : Boolean(p.media.floorPlans && p.media.floorPlans.length > 0) ||
        (p.category === 'residential' && p.subtype !== 'pg' && idx % 3 === 0);

  const defaultFurnishingItems =
    p.furnishingItems ??
    (p.furnishing === 'furnished'
      ? ['Bed & Mattress', 'Sofa Set', 'Wardrobe', 'Split AC', 'Modular Kitchen', 'Refrigerator', 'Washing Machine', 'Geyser']
      : p.furnishing === 'semi-furnished'
        ? ['Modular Kitchen', 'Wardrobe', 'Ceiling Fan', 'Geyser', 'Light Fixtures', 'Curtain Rods']
        : undefined);

  const shouldHaveDemoRera =
    !p.legal.reraNumber &&
    p.legal.reraStatus === 'registered-demo-note';

  const demoReraNum = shouldHaveDemoRera
    ? `DEMO-RAA${11100 + (idx * 17 + deterministicIndex(p.slug, 89))}/210426/311229`
    : p.legal.reraNumber;

  const reraPortalUrl = p.legal.reraPortalUrl ?? 'https://gujrera.gujarat.gov.in/';
  const reraPhase = p.legal.reraPhase ?? (p.constructionStatus === 'under-construction' || p.constructionStatus === 'new-booking' ? 'Phase 1' : 'Sample Reg.');

  // Diverse sample media combinations to demonstrate every orientation-aware bento layout mode
  let youtubeVideos: string[] | undefined = p.media.youtubeVideos;
  let instagramVideos: string[] | undefined = p.media.instagramVideos;

  if (p.slug === '3-bhk-apartment-gotri-vadodara') {
    // All 3 types + mixed horizontal & vertical YouTube + 2 Instagram Reels (2 columns: Photos left, stacked YT + IG right)
    youtubeVideos = [
      'https://www.youtube.com/watch?v=DemoTour001&t=45s',
      'https://www.youtube.com/shorts/DemoShort01',
    ];
    instagramVideos = [
      'https://www.instagram.com/reel/DF8DemoReel1/',
      'https://www.instagram.com/kshetrademo/p/DF8DemoPost2/',
    ];
  } else if (p.slug === '4-bhk-villa-sevasi-vadodara') {
    // All 3 types + ALL vertical YouTube Shorts + multiple Instagram Reels (3 columns in 1 row on xl >= 1280px)
    youtubeVideos = [
      'https://www.youtube.com/shorts/DemoShort02',
      'https://www.youtube.com/shorts/DemoShort03',
    ];
    instagramVideos = [
      'https://www.instagram.com/reel/DF8DemoReel4/',
      'https://www.instagram.com/reel/DF8DemoReel5/',
      'https://www.instagram.com/kshetrademo/tv/DF8DemoTour6/',
    ];
  } else if (p.slug === '3-bhk-new-launch-vasna-bhayli-vadodara') {
    // 2 types: Photos + horizontal YouTube only (2 rows, 1 column)
    youtubeVideos = ['https://youtu.be/DemoVilla01?t=1m15s'];
    instagramVideos = undefined;
  } else if (p.slug === '2-bhk-resale-manjalpur-vadodara') {
    // 1 type: Photos only (full-width max-h-[540px])
    youtubeVideos = undefined;
    instagramVideos = undefined;
  } else if (!instagramVideos && (p.featured || idx === 1 || idx === 4)) {
    instagramVideos = [`https://www.instagram.com/reel/DF8DemoReel${(idx % 5) + 1}/`];
  }

  const mapUrl =
    p.media.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.locality}, ${p.city}, Gujarat, India`)}`;

  const depositLabel =
    p.price.depositLabel ??
    (isRent && p.price.securityDeposit
      ? `Deposit ₹${p.price.securityDeposit.toLocaleString('en-IN')}`
      : undefined);

  const tenantPreference =
    p.category === 'residential' && isRent
      ? p.residential?.tenantPreference ?? (p.subtype === 'studio' ? ['students-only', 'working-professionals'] : ['family-only', 'working-professionals'])
      : p.residential?.tenantPreference;

  const brochureTitle =
    p.brochureTitle ??
    (p.subtype !== 'pg' ? `${p.title} — Illustrative Fact Sheet` : undefined);

  return {
    ...p,
    zeroBrokerage,
    has3DFloorPlan,
    brochureTitle,
    advertiserProfile,
    nearbyLocations,
    furnishingItems: defaultFurnishingItems,
    price: {
      ...p.price,
      depositLabel,
    },
    residential: p.residential
      ? {
          ...p.residential,
          tenantPreference,
        }
      : undefined,
    legal: {
      ...p.legal,
      reraNumber: demoReraNum,
      reraPhase: demoReraNum ? reraPhase : undefined,
      reraPortalUrl: demoReraNum ? reraPortalUrl : undefined,
    },
    media: {
      ...p.media,
      youtubeVideos,
      instagramVideos,
      mapUrl,
    },
  };
}
