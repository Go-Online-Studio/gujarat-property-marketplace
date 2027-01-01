import type { PropertyPrice } from '@/types/property';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatExactINR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || !Number.isFinite(amount) || amount < 0) {
    return 'Not provided';
  }
  return inrFormatter.format(Math.round(amount));
}

export function formatIndianShort(amount: number | undefined | null, compact = false): string {
  if (amount === undefined || amount === null || !Number.isFinite(amount) || amount < 0) {
    return 'Not provided';
  }
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    const formatted = cr % 1 === 0 ? cr.toFixed(0) : Number(cr.toFixed(2)).toString();
    return `₹${formatted}${compact ? ' Cr' : ' Crore'}`;
  }
  if (amount >= 100000) {
    const lakh = amount / 100000;
    const formatted = lakh % 1 === 0 ? lakh.toFixed(0) : Number(lakh.toFixed(2)).toString();
    return `₹${formatted}${compact ? ' L' : ' Lakh'}`;
  }
  if (amount >= 1000) {
    return `₹${numberFormatter.format(Math.round(amount))}`;
  }
  return `₹${Math.round(amount)}`;
}

export function formatPropertyPrice(price: PropertyPrice, compact = false): string {
  if (price.priceOnRequest || price.amount === undefined || price.amount === null) {
    return 'Price on Request';
  }
  if (price.frequency === 'month') {
    return `₹${numberFormatter.format(Math.round(price.amount))}/month`;
  }
  if (price.frequency === 'bed') {
    return `₹${numberFormatter.format(Math.round(price.amount))}/bed`;
  }
  return formatIndianShort(price.amount, compact);
}

export function formatPricePerSqFt(
  amount: number | undefined,
  areaSqFt: number | undefined,
  isMonthly = false
): string | null {
  if (!amount || !areaSqFt || amount <= 0 || areaSqFt <= 0 || !Number.isFinite(amount / areaSqFt)) {
    return null;
  }
  const perSqFt = Math.round(amount / areaSqFt);
  return `₹${numberFormatter.format(perSqFt)} / sq.ft.${isMonthly ? ' per month' : ''}`;
}
