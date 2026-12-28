'use client';

import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { calculateEmi } from '@/lib/calculations/finance';
import { formatExactINR, formatIndianShort } from '@/lib/format/currency';

interface EmiCalculatorProps {
  defaultPropertyPrice?: number;
  compact?: boolean;
}

export function EmiCalculator({
  defaultPropertyPrice = 8500000,
  compact = false,
}: EmiCalculatorProps) {
  const [price, setPrice] = useState(defaultPropertyPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const downAmount = Math.round((price * downPercent) / 100);
  const result = useMemo(
    () => calculateEmi(price, downAmount, interestRate, tenureYears),
    [price, downAmount, interestRate, tenureYears]
  );

  const chartData = [
    { name: 'Principal', value: result.loanAmount, color: '#246BFD' },
    { name: 'Interest', value: result.totalInterest, color: '#142238' },
  ];

  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-[#142238]">
          Home Loan EMI Calculator
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#667386]">
          Standard reducing-balance formula. Illustrative estimate only — not a lender quote or loan approval.
        </p>
      </div>

      <div className={compact ? 'space-y-6' : 'grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center'}>
        <div className={compact ? 'space-y-5' : 'lg:col-span-7 space-y-5'}>
          {/* Property Price */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="emi-price" className="text-sm font-semibold text-[#142238]">
                Property value
              </label>
              <span className="font-display text-sm font-bold text-[#246BFD] tabular-nums">
                {formatIndianShort(price)} ({formatExactINR(price)})
              </span>
            </div>
            <input
              id="emi-price"
              type="range"
              min={1000000}
              max={60000000}
              step={50000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="range-cobalt w-full"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#667386] tabular-nums">
              <span>₹10 L</span>
              <span>₹6 Cr</span>
            </div>
          </div>

          {/* Down Payment */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="emi-down" className="text-sm font-semibold text-[#142238]">
                Down payment ({downPercent}%)
              </label>
              <span className="font-display text-sm font-bold text-[#142238] tabular-nums">
                {formatIndianShort(downAmount)}
              </span>
            </div>
            <input
              id="emi-down"
              type="range"
              min={0}
              max={80}
              step={5}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              className="range-cobalt w-full"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#667386] tabular-nums">
              <span>0%</span>
              <span>80%</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="emi-rate" className="text-sm font-semibold text-[#142238]">
                Interest rate (% p.a.)
              </label>
              <span className="font-display text-sm font-bold text-[#142238] tabular-nums">
                {interestRate.toFixed(1)}%
              </span>
            </div>
            <input
              id="emi-rate"
              type="range"
              min={0}
              max={16}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="range-cobalt w-full"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#667386] tabular-nums">
              <span>0%</span>
              <span>16%</span>
            </div>
          </div>

          {/* Tenure */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="emi-tenure" className="text-sm font-semibold text-[#142238]">
                Loan tenure
              </label>
              <span className="font-display text-sm font-bold text-[#142238] tabular-nums">
                {tenureYears} {tenureYears === 1 ? 'year' : 'years'}
              </span>
            </div>
            <input
              id="emi-tenure"
              type="range"
              min={1}
              max={30}
              step={1}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="range-cobalt w-full"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#667386] tabular-nums">
              <span>1 yr</span>
              <span>30 yrs</span>
            </div>
          </div>
        </div>

        {/* Result Panel */}
        <div className={compact ? 'rounded-xl bg-[#F5F7FA] border border-[#E1E7EF] p-5' : 'lg:col-span-5 rounded-xl bg-[#F5F7FA] border border-[#E1E7EF] p-5'}>
          <p className="text-xs font-semibold text-[#667386]">Estimated monthly EMI</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#142238] tabular-nums">
            {formatExactINR(result.monthlyEmi)}
          </p>

          {result.totalPayment > 0 && (
            <div className="mt-4 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => formatExactINR(Number(val))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-3 space-y-2.5 border-t border-[#E1E7EF] pt-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#667386]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#246BFD]" aria-hidden="true" />
                Loan principal ({result.principalPercent}%)
              </span>
              <span className="font-semibold text-[#142238] tabular-nums">
                {formatExactINR(result.loanAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#667386]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#142238]" aria-hidden="true" />
                Total interest ({result.interestPercent}%)
              </span>
              <span className="font-semibold text-[#142238] tabular-nums">
                {formatExactINR(result.totalInterest)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#E1E7EF] pt-2 font-bold text-[#142238]">
              <span>Total repayment</span>
              <span className="tabular-nums">{formatExactINR(result.totalPayment)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
