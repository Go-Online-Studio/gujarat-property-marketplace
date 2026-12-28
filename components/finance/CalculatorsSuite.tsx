'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  calculateAffordability,
  calculatePurchaseCost,
  calculateRentalYield,
  calculateRentVsBuy,
} from '@/lib/calculations/finance';
import { formatExactINR, formatIndianShort } from '@/lib/format/currency';
import { convertArea, type ConvertibleUnit } from '@/lib/format/area';
import { siteConfig } from '@/lib/config/site';

const INPUT_CLASS =
  'h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#142238] tabular-nums focus:border-[#246BFD] focus:outline-none';

export function AffordabilityCalculator() {
  const [monthlyIncome, setMonthlyIncome] = useState(180000);
  const [existingDebt, setExistingDebt] = useState(15000);
  const [downPayment, setDownPayment] = useState(2000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [foirPercent, setFoirPercent] = useState(45);

  const res = useMemo(
    () =>
      calculateAffordability(
        monthlyIncome,
        existingDebt,
        downPayment,
        interestRate,
        tenureYears,
        foirPercent / 100
      ),
    [monthlyIncome, existingDebt, downPayment, interestRate, tenureYears, foirPercent]
  );

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="aff-income" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Monthly household income (₹)
            </label>
            <input
              id="aff-income"
              type="number"
              min={0}
              step={5000}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="aff-debt" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Existing monthly EMIs / debt (₹)
            </label>
            <input
              id="aff-debt"
              type="number"
              min={0}
              step={1000}
              value={existingDebt}
              onChange={(e) => setExistingDebt(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="aff-down" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Available down payment (₹)
            </label>
            <input
              id="aff-down"
              type="number"
              min={0}
              step={100000}
              value={downPayment}
              onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="aff-rate" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Interest rate assumption (% p.a.)
            </label>
            <input
              id="aff-rate"
              type="number"
              min={0}
              max={20}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="aff-tenure" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Loan tenure (years)
            </label>
            <input
              id="aff-tenure"
              type="number"
              min={1}
              max={30}
              value={tenureYears}
              onChange={(e) => setTenureYears(Math.max(1, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="aff-foir" className="block text-xs font-semibold text-[#142238] mb-1.5">
              EMI-to-income cap (FOIR %)
            </label>
            <input
              id="aff-foir"
              type="number"
              min={20}
              max={65}
              value={foirPercent}
              onChange={(e) => setFoirPercent(Math.max(20, Math.min(65, Number(e.target.value))))}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#667386]">Estimated property budget</p>
            <p className="mt-1 font-display text-3xl font-bold text-[#142238] tabular-nums">
              {formatIndianShort(res.estimatedBudget)}
            </p>
            <p className="text-xs text-[#667386] tabular-nums">{formatExactINR(res.estimatedBudget)}</p>
          </div>
          <dl className="divide-y divide-[#E1E7EF] text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Indicative affordable EMI</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatExactINR(res.affordableEmi)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Estimated loan size</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatIndianShort(res.estimatedLoan)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Down payment added</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatIndianShort(downPayment)}</dd>
            </div>
          </dl>
          <p className="text-xs text-[#667386] leading-relaxed">
            Assumes max {foirPercent}% of monthly household income goes toward total EMIs minus existing debt. Indicative estimate only — not loan eligibility approval.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PricePerSqFtCalculator() {
  const [price, setPrice] = useState(9500000);
  const [area, setArea] = useState(1150);
  const [unit, setUnit] = useState<'sqft' | 'sqyd' | 'sqm'>('sqft');
  const [basis, setBasis] = useState('Carpet area');

  const areaSqFt = useMemo(() => convertArea(area, unit, 'sqft'), [area, unit]);
  const perSqFt = areaSqFt > 0 && price > 0 ? Math.round(price / areaSqFt) : 0;

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pps-price" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Total property price (₹)
            </label>
            <input
              id="pps-price"
              type="number"
              min={0}
              step={100000}
              value={price}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="pps-area" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Area value
            </label>
            <input
              id="pps-area"
              type="number"
              min={0}
              step={10}
              value={area}
              onChange={(e) => setArea(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="pps-unit" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Unit
            </label>
            <select
              id="pps-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'sqft' | 'sqyd' | 'sqm')}
              className={INPUT_CLASS}
            >
              <option value="sqft">sq.ft.</option>
              <option value="sqyd">sq.yd. (Vaar)</option>
              <option value="sqm">sq.m.</option>
            </select>
          </div>
          <div>
            <label htmlFor="pps-basis" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Area basis
            </label>
            <select
              id="pps-basis"
              value={basis}
              onChange={(e) => setBasis(e.target.value)}
              className={INPUT_CLASS}
            >
              <option>Carpet area</option>
              <option>Built-up area</option>
              <option>Super built-up area</option>
              <option>Plot area</option>
              <option>Usable area</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-5">
          <p className="text-xs font-semibold text-[#667386]">Rate per sq.ft. ({basis})</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#142238] tabular-nums">
            {perSqFt > 0 ? `${formatExactINR(perSqFt)} / sq.ft.` : 'Enter valid values'}
          </p>
          <p className="mt-2 text-xs text-[#667386] tabular-nums">
            Converted area: {areaSqFt.toLocaleString('en-IN', { maximumFractionDigits: 2 })} sq.ft.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#667386]">
            Always compare listings on the same basis — carpet area rates appear higher than super built-up rates for the exact same total price.
          </p>
        </div>
      </div>
    </div>
  );
}

const CONVERTER_UNITS: { value: ConvertibleUnit; label: string }[] = [
  { value: 'sqft', label: 'Square Feet (sq.ft.)' },
  { value: 'sqyd', label: 'Square Yards / Vaar (sq.yd.)' },
  { value: 'sqm', label: 'Square Metres (sq.m.)' },
  { value: 'guntha', label: 'Guntha' },
  { value: 'acre', label: 'Acre' },
  { value: 'bigha', label: 'Bigha / Vigha (local assumption)' },
];

export function AreaConverter() {
  const [value, setValue] = useState(1);
  const [fromUnit, setFromUnit] = useState<ConvertibleUnit>('guntha');
  const [bighaAssumption, setBighaAssumption] = useState(17424);

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="conv-val" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Enter value
          </label>
          <input
            id="conv-val"
            type="number"
            min={0}
            step="any"
            value={value}
            onChange={(e) => setValue(Math.max(0, Number(e.target.value)))}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="conv-unit" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Source unit
          </label>
          <select
            id="conv-unit"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as ConvertibleUnit)}
            className={INPUT_CLASS}
          >
            {CONVERTER_UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="conv-bigha" className="block text-xs font-semibold text-[#142238] mb-1.5">
            Bigha / Vigha assumption (sq.ft.)
          </label>
          <select
            id="conv-bigha"
            value={bighaAssumption}
            onChange={(e) => setBighaAssumption(Number(e.target.value))}
            className={INPUT_CLASS}
          >
            <option value={17424}>17,424 sq.ft. (16 Guntha)</option>
            <option value={25600}>25,600 sq.ft. (common variant)</option>
            <option value={27225}>27,225 sq.ft. (25 Guntha)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CONVERTER_UNITS.map((target) => {
          const out = convertArea(value, fromUnit, target.value, bighaAssumption);
          return (
            <div key={target.value} className="rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-4">
              <p className="text-xs font-medium text-[#667386]">{target.label}</p>
              <p className="mt-1 font-display text-xl font-bold text-[#142238] tabular-nums">
                {out.toLocaleString('en-IN', { maximumFractionDigits: 4 })}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#F0D59B] bg-[#FEF6E4] p-4 text-xs leading-relaxed text-[#7A5000]">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>{siteConfig.bighaConversionNote}</span>
      </div>
    </div>
  );
}

export function RentalYieldCalculator() {
  const [purchasePrice, setPurchasePrice] = useState(10000000);
  const [monthlyRent, setMonthlyRent] = useState(32000);
  const [annualExpenses, setAnnualExpenses] = useState(48000);

  const res = useMemo(
    () => calculateRentalYield(purchasePrice, monthlyRent, annualExpenses),
    [purchasePrice, monthlyRent, annualExpenses]
  );

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label htmlFor="ry-price" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Purchase price (₹)
            </label>
            <input
              id="ry-price"
              type="number"
              min={0}
              step={100000}
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="ry-rent" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Expected monthly rent (₹)
            </label>
            <input
              id="ry-rent"
              type="number"
              min={0}
              step={1000}
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="ry-exp" className="block text-xs font-semibold text-[#142238] mb-1.5">
              Annual maintenance, tax & vacancy costs (₹)
            </label>
            <input
              id="ry-exp"
              type="number"
              min={0}
              step={2000}
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(Math.max(0, Number(e.target.value)))}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-[#667386]">Gross yield</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#142238] tabular-nums">
                {res.grossYieldPercent}%
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#667386]">Net yield</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#246BFD] tabular-nums">
                {res.netYieldPercent}%
              </p>
            </div>
          </div>
          <dl className="divide-y divide-[#E1E7EF] text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Annual gross rent</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatExactINR(res.annualGrossRent)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Net annual income</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatExactINR(res.netAnnualRent)}</dd>
            </div>
          </dl>
          <p className="text-xs text-[#667386]">
            Gross Yield = (Annual Rent ÷ Price) × 100. Net Yield subtracts entered annual expenses. Not a guaranteed return.
          </p>
        </div>
      </div>
    </div>
  );
}

export function RentVsBuyCalculator() {
  const [propertyPrice, setPropertyPrice] = useState(8500000);
  const [downPayment, setDownPayment] = useState(1700000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [monthlyRent, setMonthlyRent] = useState(26000);
  const [rentEscalation, setRentEscalation] = useState(5);
  const [monthlyMaintenance, setMonthlyMaintenance] = useState(3000);
  const [horizonYears, setHorizonYears] = useState(10);
  const [appreciation, setAppreciation] = useState(5);

  const res = useMemo(
    () =>
      calculateRentVsBuy({
        propertyPrice,
        downPayment,
        interestRate,
        tenureYears,
        monthlyRent,
        annualRentEscalation: rentEscalation,
        monthlyMaintenance,
        horizonYears,
        annualAppreciationAssumption: appreciation,
      }),
    [propertyPrice, downPayment, interestRate, tenureYears, monthlyRent, rentEscalation, monthlyMaintenance, horizonYears, appreciation]
  );

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rvb-price" className="block text-xs font-semibold text-[#142238] mb-1.5">Property price (₹)</label>
            <input id="rvb-price" type="number" min={0} step={100000} value={propertyPrice} onChange={(e) => setPropertyPrice(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-down" className="block text-xs font-semibold text-[#142238] mb-1.5">Down payment (₹)</label>
            <input id="rvb-down" type="number" min={0} step={100000} value={downPayment} onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-rent" className="block text-xs font-semibold text-[#142238] mb-1.5">Starting monthly rent (₹)</label>
            <input id="rvb-rent" type="number" min={0} step={1000} value={monthlyRent} onChange={(e) => setMonthlyRent(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-esc" className="block text-xs font-semibold text-[#142238] mb-1.5">Annual rent increase (%)</label>
            <input id="rvb-esc" type="number" min={0} max={20} step={0.5} value={rentEscalation} onChange={(e) => setRentEscalation(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-rate" className="block text-xs font-semibold text-[#142238] mb-1.5">Loan interest (% p.a.)</label>
            <input id="rvb-rate" type="number" min={0} max={18} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-tenure" className="block text-xs font-semibold text-[#142238] mb-1.5">Loan tenure (years)</label>
            <input id="rvb-tenure" type="number" min={1} max={30} value={tenureYears} onChange={(e) => setTenureYears(Math.max(1, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-horizon" className="block text-xs font-semibold text-[#142238] mb-1.5">Comparison period (years)</label>
            <input id="rvb-horizon" type="number" min={1} max={30} value={horizonYears} onChange={(e) => setHorizonYears(Math.max(1, Math.min(30, Number(e.target.value))))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="rvb-app" className="block text-xs font-semibold text-[#142238] mb-1.5">Annual value change assumption (%)</label>
            <input id="rvb-app" type="number" min={-10} max={20} step={0.5} value={appreciation} onChange={(e) => setAppreciation(Number(e.target.value))} className={INPUT_CLASS} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="rvb-maint" className="block text-xs font-semibold text-[#142238] mb-1.5">Monthly maintenance cost (₹)</label>
            <input id="rvb-maint" type="number" min={0} step={500} value={monthlyMaintenance} onChange={(e) => setMonthlyMaintenance(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-5 space-y-4">
          <p className="text-xs font-semibold text-[#667386]">
            {res.horizonYears}-year illustrative comparison
          </p>
          <dl className="divide-y divide-[#E1E7EF] text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#667386]">Cumulative rent paid</dt>
              <dd className="font-bold text-[#142238] tabular-nums">{formatIndianShort(res.cumulativeRentPaid)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#667386]">Buy cash outlay (down + EMI + maint.)</dt>
              <dd className="font-bold text-[#142238] tabular-nums">{formatIndianShort(res.totalBuyCashOutlay)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#667386]">Assumed property value (year {res.horizonYears})</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatIndianShort(res.estimatedPropertyValueEnd)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#667386]">Remaining loan principal</dt>
              <dd className="font-semibold text-[#142238] tabular-nums">{formatIndianShort(res.remainingLoanBalance)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#667386]">Net home equity</dt>
              <dd className="font-bold text-[#147D55] tabular-nums">{formatIndianShort(res.netEquityBuy)}</dd>
            </div>
          </dl>
          <p className="text-xs text-[#667386] leading-relaxed">
            Illustrative comparison only — excludes stamp duty, registration, tax deductions, and opportunity cost of investing the down payment.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PurchaseCostEstimator() {
  const [value, setValue] = useState(9500000);
  const [stampPercent, setStampPercent] = useState(siteConfig.purchaseCostDefaults.stampDutyPercent);
  const [regPercent, setRegPercent] = useState(siteConfig.purchaseCostDefaults.registrationPercent);
  const [otherCosts, setOtherCosts] = useState(siteConfig.purchaseCostDefaults.legalMiscEstimate);

  const res = useMemo(
    () => calculatePurchaseCost(value, stampPercent, regPercent, otherCosts),
    [value, stampPercent, regPercent, otherCosts]
  );

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pc-val" className="block text-xs font-semibold text-[#142238] mb-1.5">Agreement / property value (₹)</label>
            <input id="pc-val" type="number" min={0} step={100000} value={value} onChange={(e) => setValue(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="pc-stamp" className="block text-xs font-semibold text-[#142238] mb-1.5">Stamp duty assumption (%)</label>
            <input id="pc-stamp" type="number" min={0} max={15} step={0.1} value={stampPercent} onChange={(e) => setStampPercent(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="pc-reg" className="block text-xs font-semibold text-[#142238] mb-1.5">Registration fee assumption (%)</label>
            <input id="pc-reg" type="number" min={0} max={5} step={0.1} value={regPercent} onChange={(e) => setRegPercent(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="pc-other" className="block text-xs font-semibold text-[#142238] mb-1.5">Legal / documentation / other (₹)</label>
            <input id="pc-other" type="number" min={0} step={5000} value={otherCosts} onChange={(e) => setOtherCosts(Math.max(0, Number(e.target.value)))} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E1E7EF] bg-[#F5F7FA] p-5 space-y-3">
          <p className="text-xs font-semibold text-[#667386]">Estimated total upfront cost</p>
          <p className="font-display text-3xl font-bold text-[#142238] tabular-nums">
            {formatIndianShort(res.totalEstimatedCost)}
          </p>
          <dl className="divide-y divide-[#E1E7EF] text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Stamp duty ({stampPercent}%)</dt>
              <dd className="font-semibold tabular-nums">{formatExactINR(res.stampDutyAmount)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Registration ({regPercent}%)</dt>
              <dd className="font-semibold tabular-nums">{formatExactINR(res.registrationAmount)}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#667386]">Other entered costs</dt>
              <dd className="font-semibold tabular-nums">{formatExactINR(res.otherCosts)}</dd>
            </div>
            <div className="flex justify-between py-2 font-bold text-[#142238]">
              <dt>Additional charges</dt>
              <dd className="tabular-nums">{formatExactINR(res.totalAdditionalCosts)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#F0D59B] bg-[#FEF6E4] p-4 text-xs leading-relaxed text-[#7A5000]">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>{siteConfig.purchaseCostDefaults.disclaimer}</span>
      </div>
    </div>
  );
}
