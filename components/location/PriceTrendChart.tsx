'use client';

import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LocalityInsightRecord } from '@/types/location';

export function PriceTrendChart({ insight }: { insight: LocalityInsightRecord }) {
  return (
    <div className="rounded-2xl border border-[#E1E7EF] bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#142238]">{insight.title}</h3>
          <p className="text-xs text-[#9A6700] font-medium">
            Illustrative demo data — not live market information or verified transactions.
          </p>
        </div>
        <span className="text-xs text-[#667386]">INR per sq.ft. (asking)</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={insight.trends} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#EEF2F7" strokeDasharray="3 3" />
            <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#667386' }} />
            <YAxis
              tick={{ fontSize: 12, fill: '#667386' }}
              tickFormatter={(v) => `₹${v}`}
              width={64}
            />
            <Tooltip
              formatter={(value: unknown) => [`₹${Number(value).toLocaleString('en-IN')} / sq.ft.`, '']}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line
              type="monotone"
              dataKey="apartmentPerSqFt"
              name="Apartments"
              stroke="#246BFD"
              strokeWidth={2.2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="villaPerSqFt"
              name="Villas"
              stroke="#147D55"
              strokeWidth={2.2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="commercialPerSqFt"
              name="Commercial"
              stroke="#142238"
              strokeWidth={2.2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
