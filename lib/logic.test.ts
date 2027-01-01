import test from 'node:test';
import assert from 'node:assert/strict';
import { formatExactINR, formatIndianShort, formatPropertyPrice, formatPricePerSqFt } from './format/currency';
import { convertArea, formatArea } from './format/area';
import {
  calculateEmi,
  calculateAffordability,
  calculateRentalYield,
  calculateRentVsBuy,
  calculatePurchaseCost,
} from './calculations/finance';
import {
  parseSearchParams,
  buildSearchParams,
  filterProperties,
  sortProperties,
  createEmptyFilters,
  buildSearchHeading,
} from './search/search-engine';
import { getAllProperties, getSimilarProperties, getLocationSuggestions } from './data/repositories';

test('currency formatting handles INR lakh, crore, and monthly rent cleanly', () => {
  assert.equal(formatIndianShort(1500000), '₹15 Lakh');
  assert.equal(formatIndianShort(12500000), '₹1.25 Crore');
  assert.equal(formatIndianShort(12500000, true), '₹1.25 Cr');
  assert.equal(formatExactINR(12500000), '₹1,25,00,000');
  assert.equal(
    formatPropertyPrice({ amount: 35000, currency: 'INR', frequency: 'month' }),
    '₹35,000/month'
  );
  assert.equal(
    formatPropertyPrice({ currency: 'INR', priceOnRequest: true }),
    'Price on Request'
  );
  assert.equal(formatPricePerSqFt(9500000, 1000), '₹9,500 / sq.ft.');
  assert.equal(formatPricePerSqFt(0, 1000), null);
});

test('area conversion handles standard units and configurable Bigha assumption', () => {
  assert.equal(convertArea(1, 'sqyd', 'sqft'), 9);
  assert.equal(convertArea(1, 'guntha', 'sqft'), 1089);
  assert.equal(convertArea(1, 'acre', 'guntha'), 40);
  assert.equal(convertArea(1, 'bigha', 'sqft', 17424), 17424);
  assert.equal(convertArea(1, 'bigha', 'sqft', 27225), 27225);
  assert.equal(formatArea(1120, 'sqft', 'carpet'), '1,120 sq.ft. carpet area');
});

test('EMI calculator handles normal rate, 0% interest, and zero loan safely', () => {
  const normal = calculateEmi(10000000, 2000000, 8.5, 20);
  assert.equal(normal.loanAmount, 8000000);
  assert.ok(normal.monthlyEmi > 69000 && normal.monthlyEmi < 70000);
  assert.equal(normal.principalPercent + normal.interestPercent, 100);

  const zeroRate = calculateEmi(1200000, 0, 0, 10);
  assert.equal(zeroRate.monthlyEmi, 10000);
  assert.equal(zeroRate.totalInterest, 0);

  const zeroLoan = calculateEmi(5000000, 5000000, 8.5, 20);
  assert.equal(zeroLoan.monthlyEmi, 0);
  assert.equal(zeroLoan.loanAmount, 0);
});

test('affordability, rental yield, rent-vs-buy, and purchase cost calculators', () => {
  const aff = calculateAffordability(200000, 15000, 2000000, 8.5, 20, 0.45);
  assert.equal(aff.affordableEmi, 75000);
  assert.ok(aff.estimatedLoan > 8000000);
  assert.equal(aff.estimatedBudget, aff.estimatedLoan + 2000000);

  const ry = calculateRentalYield(10000000, 30000, 60000);
  assert.equal(ry.annualGrossRent, 360000);
  assert.equal(ry.grossYieldPercent, 3.6);
  assert.equal(ry.netYieldPercent, 3);

  const rvb = calculateRentVsBuy({
    propertyPrice: 8000000,
    downPayment: 1600000,
    interestRate: 8.5,
    tenureYears: 20,
    monthlyRent: 28000,
    annualRentEscalation: 5,
    monthlyMaintenance: 3000,
    horizonYears: 10,
    annualAppreciationAssumption: 5,
  });
  assert.ok(rvb.cumulativeRentPaid > 0);
  assert.ok(rvb.estimatedPropertyValueEnd > 8000000);

  const pc = calculatePurchaseCost(10000000, 4.9, 1.0, 35000);
  assert.equal(pc.stampDutyAmount, 490000);
  assert.equal(pc.registrationAmount, 100000);
  assert.equal(pc.totalEstimatedCost, 10625000);
});

test('search params round-trip and filtering respects category isolation & AND/OR logic', () => {
  const input = createEmptyFilters({
    intent: 'buy',
    category: 'residential',
    city: 'vadodara',
    bhk: [3, 4],
    postedBy: ['owner', 'dealer'],
    sort: 'price-asc',
  });
  const qs = buildSearchParams(input);
  const parsed = parseSearchParams(qs);
  assert.equal(parsed.intent, 'buy');
  assert.equal(parsed.category, 'residential');
  assert.equal(parsed.city, 'vadodara');
  assert.deepEqual(parsed.bhk, [3, 4]);
  assert.deepEqual(parsed.postedBy, ['owner', 'dealer']);
  assert.equal(parsed.sort, 'price-asc');

  const all = getAllProperties();
  const filtered = filterProperties(all, parsed);
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every((p) => p.category === 'residential' && p.intent === 'buy' && p.citySlug === 'vadodara'));
  assert.ok(filtered.every((p) => p.residential?.bhk === 3 || (p.residential?.bhk ?? 0) >= 4));

  const sorted = sortProperties(filtered, 'price-asc');
  for (let i = 1; i < sorted.length; i++) {
    assert.ok((sorted[i].price.amount ?? 0) >= (sorted[i - 1].price.amount ?? 0));
  }

  const indFilters = createEmptyFilters({ category: 'industrial', gidcOnly: true });
  const indResults = filterProperties(all, indFilters);
  assert.ok(indResults.length > 0);
  assert.ok(indResults.every((p) => p.category === 'industrial' && p.industrial?.gidcStatus === 'GIDC'));

  assert.equal(
    buildSearchHeading(parsed, 'Vadodara'),
    '3, 4+ BHK Homes for sale in Vadodara'
  );
});

test('similar properties matcher returns coherent category matches without self', () => {
  const all = getAllProperties();
  const target = all.find((p) => p.category === 'industrial')!;
  const similar = getSimilarProperties(target, 4);
  assert.ok(similar.length > 0);
  assert.ok(similar.every((p) => p.id !== target.id));
  assert.equal(similar[0].category, 'industrial');

  const suggestions = getLocationSuggestions('baroda');
  assert.ok(suggestions.some((s) => s.citySlug === 'vadodara'));
});

test('per-bed pricing and PG / zero-brokerage / tenant preference filters work accurately', () => {
  assert.equal(
    formatPropertyPrice({ amount: 7000, currency: 'INR', frequency: 'bed' }),
    '₹7,000/bed'
  );

  const all = getAllProperties();
  const pgFilters = createEmptyFilters({
    intent: 'rent',
    category: 'residential',
    subtypes: ['pg'],
  });
  const pgResults = filterProperties(all, pgFilters);
  assert.ok(pgResults.length >= 3);
  assert.ok(pgResults.every((p) => p.subtype === 'pg'));
  assert.equal(
    buildSearchHeading(pgFilters),
    'PG & student rooms for rent across Gujarat'
  );

  const zeroBrok = filterProperties(
    all,
    createEmptyFilters({ zeroBrokerageOnly: true })
  );
  assert.ok(zeroBrok.length > 0);
  assert.ok(zeroBrok.every((p) => p.zeroBrokerage === true));

  const girlsOnly = filterProperties(
    all,
    createEmptyFilters({ intent: 'rent', tenantPreferences: ['girls-only'] })
  );
  assert.ok(girlsOnly.length >= 1);
  assert.ok(girlsOnly.every((p) => p.residential?.tenantPreference?.includes('girls-only')));
});

test('Instagram URL converter accepts reels/posts/username prefixes and blocks stories & direct video files', async () => {
  const { toInstagramEmbedUrl } = await import('./embeds/url-converters');

  const reel = toInstagramEmbedUrl('https://www.instagram.com/reel/CxYZ12345/?igsh=abc');
  assert.equal(reel.valid, true);
  assert.equal(reel.embedUrl, 'https://www.instagram.com/reel/CxYZ12345/embed/');
  assert.equal(reel.permalink, 'https://www.instagram.com/reel/CxYZ12345/');

  const reelsNorm = toInstagramEmbedUrl('https://www.instagram.com/myhandle/reels/AbCd99/');
  assert.equal(reelsNorm.valid, true);
  assert.equal(reelsNorm.kind, 'reel');
  assert.equal(reelsNorm.embedUrl, 'https://www.instagram.com/reel/AbCd99/embed/');

  const post = toInstagramEmbedUrl('https://instagram.com/p/AbCdEf987/');
  assert.equal(post.valid, true);
  assert.equal(post.embedUrl, 'https://www.instagram.com/p/AbCdEf987/embed/');

  const tv = toInstagramEmbedUrl('https://www.instagram.com/tv/TvCode1234/');
  assert.equal(tv.valid, true);
  assert.equal(tv.embedUrl, 'https://www.instagram.com/tv/TvCode1234/embed/');

  const story = toInstagramEmbedUrl('https://www.instagram.com/stories/user/123456/');
  assert.equal(story.valid, false);
  assert.match(story.error ?? '', /stories/i);

  const mp4 = toInstagramEmbedUrl('https://cdn.example.com/walkthrough.mp4');
  assert.equal(mp4.valid, false);
  assert.match(mp4.error ?? '', /direct video files/i);

  const mov = toInstagramEmbedUrl('https://www.instagram.com/reel/clip.mov');
  assert.equal(mov.valid, false);

  const youtube = toInstagramEmbedUrl('https://www.youtube.com/watch?v=abc123');
  assert.equal(youtube.valid, false);
});

test('YouTube URL converter detects orientation, preserves timestamps, and sanitizes photo URLs', async () => {
  const { parseYouTubeUrl, parseStartSeconds, sanitizePhotoUrl, toYouTubeEmbedUrl } =
    await import('./embeds/url-converters');

  assert.equal(parseStartSeconds('1m30s'), 90);
  assert.equal(parseStartSeconds('1h2m3s'), 3723);
  assert.equal(parseStartSeconds('45'), 45);

  const watch = parseYouTubeUrl('https://www.youtube.com/watch?v=AbCdEf12345&t=1m15s');
  assert.ok(watch);
  assert.equal(watch.orientation, 'horizontal');
  assert.equal(watch.startSeconds, 75);
  assert.equal(watch.embedUrl, 'https://www.youtube-nocookie.com/embed/AbCdEf12345?rel=0&autoplay=1&start=75');
  assert.equal(watch.thumbnailUrl, 'https://i.ytimg.com/vi/AbCdEf12345/hqdefault.jpg');

  const shortUrl = parseYouTubeUrl('https://youtu.be/XyZ98765432?start=20');
  assert.ok(shortUrl);
  assert.equal(shortUrl.orientation, 'horizontal');
  assert.equal(shortUrl.startSeconds, 20);

  const live = parseYouTubeUrl('https://www.youtube.com/live/LiveId12345');
  assert.ok(live);
  assert.equal(live.orientation, 'horizontal');

  const ytShort = parseYouTubeUrl('https://www.youtube.com/shorts/ShortId1234');
  assert.ok(ytShort);
  assert.equal(ytShort.orientation, 'vertical');

  assert.equal(parseYouTubeUrl('https://www.youtube.com/watch?v=tooShort'), null);
  assert.equal(toYouTubeEmbedUrl('https://cdn.example.com/tour.mp4').valid, false);

  assert.equal(sanitizePhotoUrl('https://example.com/a.jpg'), 'https://example.com/a.jpg');
  assert.equal(sanitizePhotoUrl('/images/living.jpg'), '/images/living.jpg');
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), null);
  assert.equal(sanitizePhotoUrl('   '), null);
});

test('Google Maps URL converter handles place, coords, iframe snippet, and short links', async () => {
  const { toGoogleMapsEmbedUrl, formatRelativeUploadDate } = await import('./embeds/url-converters');

  const place = toGoogleMapsEmbedUrl(
    'https://www.google.com/maps/place/Gotri,+Vadodara/@22.3125,73.1355,15z',
    'Gotri, Vadodara'
  );
  assert.equal(place.source, 'coords');
  assert.ok(place.embedUrl.includes('output=embed'));
  assert.ok(place.embedUrl.includes('22.3125'));

  const iframe = toGoogleMapsEmbedUrl(
    '<iframe src="https://www.google.com/maps/embed?pb=!1m18"></iframe>',
    'Alkapuri, Vadodara'
  );
  assert.equal(iframe.source, 'iframe-src');
  assert.equal(iframe.embedUrl, 'https://www.google.com/maps/embed?pb=!1m18');

  const short = toGoogleMapsEmbedUrl('https://maps.app.goo.gl/XyZ1234', 'Gotri, Vadodara');
  assert.equal(short.isShortLinkFallback, true);
  assert.equal(short.openUrl, 'https://maps.app.goo.gl/XyZ1234');

  assert.equal(formatRelativeUploadDate('2026-12-31', '2026-12-31'), 'Today');
  assert.equal(formatRelativeUploadDate('2026-12-30', '2026-12-31'), 'Yesterday');
  assert.equal(formatRelativeUploadDate('2026-12-26', '2026-12-31'), '5d ago');
});

test('all properties use strictly owner or dealer roles with zero forbidden terms', () => {
  const all = getAllProperties();
  const forbidden = /\b(agent|agents|builder|builders|developer|developers|partner|partners)\b/i;
  for (const p of all) {
    assert.ok(
      p.postedByType === 'owner' || p.postedByType === 'dealer',
      `Unexpected postedByType "${p.postedByType}" on ${p.id}`
    );
    assert.equal(forbidden.test(p.advertiserLabel), false, `Forbidden label on ${p.id}: ${p.advertiserLabel}`);
    assert.equal(forbidden.test(p.advertiserProfile?.roleLabel ?? ''), false, `Forbidden roleLabel on ${p.id}`);
    assert.equal(forbidden.test(p.advertiserProfile?.bio ?? ''), false, `Forbidden bio on ${p.id}`);
    assert.equal(forbidden.test(p.advertiserProfile?.name ?? ''), false, `Forbidden name on ${p.id}`);
  }
});

test('construction status filters work directly on properties with no separate project links', async () => {
  const { CONSTRUCTION_STATUS_LABELS } = await import('./search/search-engine');
  const all = getAllProperties();

  const ucAndNew = filterProperties(
    all,
    createEmptyFilters({ constructionStatuses: ['under-construction', 'new-booking'] })
  );
  assert.ok(ucAndNew.length >= 3);
  assert.ok(
    ucAndNew.every(
      (p) => p.constructionStatus === 'under-construction' || p.constructionStatus === 'new-booking'
    )
  );

  const ready = filterProperties(
    all,
    createEmptyFilters({ intent: 'buy', constructionStatuses: ['ready-to-move'] })
  );
  assert.ok(ready.length >= 5);
  assert.ok(ready.every((p) => p.constructionStatus === 'ready-to-move'));

  assert.equal(CONSTRUCTION_STATUS_LABELS['ready-to-move'], 'Ready to Move');
  assert.equal(CONSTRUCTION_STATUS_LABELS['under-construction'], 'Under Construction');
  assert.equal(CONSTRUCTION_STATUS_LABELS['new-booking'], 'New Launch');
  assert.equal(CONSTRUCTION_STATUS_LABELS['resale'], 'Resale');

  for (const p of all) {
    assert.equal('projectId' in p, false, `Unexpected projectId on ${p.id}`);
    assert.equal('projectName' in p, false, `Unexpected projectName on ${p.id}`);
  }

  const suggestions = getLocationSuggestions('aranya');
  assert.equal(suggestions.length, 0);
});
