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
    postedBy: ['owner', 'builder'],
    sort: 'price-asc',
  });
  const qs = buildSearchParams(input);
  const parsed = parseSearchParams(qs);
  assert.equal(parsed.intent, 'buy');
  assert.equal(parsed.category, 'residential');
  assert.equal(parsed.city, 'vadodara');
  assert.deepEqual(parsed.bhk, [3, 4]);
  assert.deepEqual(parsed.postedBy, ['owner', 'builder']);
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
