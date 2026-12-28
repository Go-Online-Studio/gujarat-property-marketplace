export interface EmiResult {
  loanAmount: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principalPercent: number;
  interestPercent: number;
}

export function calculateEmi(
  propertyPrice: number,
  downPaymentAmount: number,
  annualInterestRate: number,
  tenureYears: number
): EmiResult {
  const safePrice = Math.max(0, Number.isFinite(propertyPrice) ? propertyPrice : 0);
  const safeDown = Math.min(safePrice, Math.max(0, Number.isFinite(downPaymentAmount) ? downPaymentAmount : 0));
  const loanAmount = Math.max(0, safePrice - safeDown);
  const months = Math.max(0, Math.round((Number.isFinite(tenureYears) ? tenureYears : 0) * 12));
  const rate = Math.max(0, Number.isFinite(annualInterestRate) ? annualInterestRate : 0);

  if (loanAmount <= 0 || months <= 0) {
    return {
      loanAmount: 0,
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayment: 0,
      principalPercent: 0,
      interestPercent: 0,
    };
  }

  let monthlyEmi = 0;
  if (rate === 0) {
    monthlyEmi = loanAmount / months;
  } else {
    const monthlyRate = rate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmi = (loanAmount * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayment - loanAmount);
  const principalPercent = totalPayment > 0 ? Math.round((loanAmount / totalPayment) * 100) : 0;

  return {
    loanAmount: Math.round(loanAmount),
    monthlyEmi: Math.round(monthlyEmi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(totalPayment),
    principalPercent,
    interestPercent: Math.max(0, 100 - principalPercent),
  };
}

export interface AffordabilityResult {
  affordableEmi: number;
  estimatedLoan: number;
  estimatedBudget: number;
}

export function calculateAffordability(
  monthlyIncome: number,
  existingMonthlyDebt: number,
  downPayment: number,
  annualInterestRate: number,
  tenureYears: number,
  foirRatio = 0.45
): AffordabilityResult {
  const safeIncome = Math.max(0, Number.isFinite(monthlyIncome) ? monthlyIncome : 0);
  const safeDebt = Math.max(0, Number.isFinite(existingMonthlyDebt) ? existingMonthlyDebt : 0);
  const safeDown = Math.max(0, Number.isFinite(downPayment) ? downPayment : 0);
  const months = Math.max(0, Math.round((Number.isFinite(tenureYears) ? tenureYears : 0) * 12));
  const rate = Math.max(0, Number.isFinite(annualInterestRate) ? annualInterestRate : 0);

  const maxTotalEmi = safeIncome * Math.min(0.8, Math.max(0.1, foirRatio));
  const affordableEmi = Math.max(0, maxTotalEmi - safeDebt);

  if (affordableEmi <= 0 || months <= 0) {
    return { affordableEmi: 0, estimatedLoan: 0, estimatedBudget: Math.round(safeDown) };
  }

  let estimatedLoan = 0;
  if (rate === 0) {
    estimatedLoan = affordableEmi * months;
  } else {
    const monthlyRate = rate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, months);
    estimatedLoan = (affordableEmi * (factor - 1)) / (monthlyRate * factor);
  }

  return {
    affordableEmi: Math.round(affordableEmi),
    estimatedLoan: Math.round(estimatedLoan),
    estimatedBudget: Math.round(estimatedLoan + safeDown),
  };
}

export interface RentalYieldResult {
  annualGrossRent: number;
  grossYieldPercent: number;
  netAnnualRent: number;
  netYieldPercent: number;
}

export function calculateRentalYield(
  purchasePrice: number,
  monthlyRent: number,
  annualExpenses = 0
): RentalYieldResult {
  const safePrice = Math.max(0, Number.isFinite(purchasePrice) ? purchasePrice : 0);
  const safeRent = Math.max(0, Number.isFinite(monthlyRent) ? monthlyRent : 0);
  const safeExp = Math.max(0, Number.isFinite(annualExpenses) ? annualExpenses : 0);

  const annualGrossRent = safeRent * 12;
  const netAnnualRent = annualGrossRent - safeExp;

  if (safePrice <= 0) {
    return { annualGrossRent, grossYieldPercent: 0, netAnnualRent, netYieldPercent: 0 };
  }

  return {
    annualGrossRent: Math.round(annualGrossRent),
    grossYieldPercent: Number(((annualGrossRent / safePrice) * 100).toFixed(2)),
    netAnnualRent: Math.round(netAnnualRent),
    netYieldPercent: Number(((netAnnualRent / safePrice) * 100).toFixed(2)),
  };
}

export interface RentVsBuyResult {
  horizonYears: number;
  cumulativeRentPaid: number;
  totalBuyCashOutlay: number;
  estimatedPropertyValueEnd: number;
  remainingLoanBalance: number;
  netEquityBuy: number;
  netCostBuy: number;
}

export function calculateRentVsBuy(params: {
  propertyPrice: number;
  downPayment: number;
  interestRate: number;
  tenureYears: number;
  monthlyRent: number;
  annualRentEscalation: number;
  monthlyMaintenance: number;
  horizonYears: number;
  annualAppreciationAssumption: number;
}): RentVsBuyResult {
  const horizon = Math.max(1, Math.min(30, Math.round(params.horizonYears)));
  const emi = calculateEmi(params.propertyPrice, params.downPayment, params.interestRate, params.tenureYears);

  let cumulativeRentPaid = 0;
  let currentRent = Math.max(0, params.monthlyRent);
  for (let y = 0; y < horizon; y++) {
    cumulativeRentPaid += currentRent * 12;
    currentRent *= 1 + Math.max(0, params.annualRentEscalation) / 100;
  }

  const loanMonths = Math.max(0, Math.round(params.tenureYears * 12));
  const paidMonths = Math.min(horizon * 12, loanMonths);
  const totalEmiPaid = emi.monthlyEmi * paidMonths;
  const totalMaintPaid = Math.max(0, params.monthlyMaintenance) * 12 * horizon;
  const totalBuyCashOutlay = Math.max(0, params.downPayment) + totalEmiPaid + totalMaintPaid;

  let remainingBalance = 0;
  if (paidMonths < loanMonths && emi.loanAmount > 0) {
    const r = Math.max(0, params.interestRate) / 12 / 100;
    if (r === 0) {
      remainingBalance = Math.max(0, emi.loanAmount - emi.monthlyEmi * paidMonths);
    } else {
      remainingBalance =
        emi.loanAmount * Math.pow(1 + r, paidMonths) -
        emi.monthlyEmi * ((Math.pow(1 + r, paidMonths) - 1) / r);
    }
  }

  const estimatedPropertyValueEnd =
    Math.max(0, params.propertyPrice) *
    Math.pow(1 + Math.max(-20, params.annualAppreciationAssumption) / 100, horizon);

  const netEquityBuy = Math.max(0, estimatedPropertyValueEnd - Math.max(0, remainingBalance));
  const netCostBuy = totalBuyCashOutlay - netEquityBuy;

  return {
    horizonYears: horizon,
    cumulativeRentPaid: Math.round(cumulativeRentPaid),
    totalBuyCashOutlay: Math.round(totalBuyCashOutlay),
    estimatedPropertyValueEnd: Math.round(estimatedPropertyValueEnd),
    remainingLoanBalance: Math.round(Math.max(0, remainingBalance)),
    netEquityBuy: Math.round(netEquityBuy),
    netCostBuy: Math.round(netCostBuy),
  };
}

export interface PurchaseCostResult {
  stampDutyAmount: number;
  registrationAmount: number;
  otherCosts: number;
  totalAdditionalCosts: number;
  totalEstimatedCost: number;
}

export function calculatePurchaseCost(
  propertyValue: number,
  stampDutyPercent: number,
  registrationPercent: number,
  otherCosts = 0
): PurchaseCostResult {
  const safeValue = Math.max(0, Number.isFinite(propertyValue) ? propertyValue : 0);
  const stamp = safeValue * (Math.max(0, stampDutyPercent) / 100);
  const reg = safeValue * (Math.max(0, registrationPercent) / 100);
  const other = Math.max(0, Number.isFinite(otherCosts) ? otherCosts : 0);
  const totalAdditional = stamp + reg + other;

  return {
    stampDutyAmount: Math.round(stamp),
    registrationAmount: Math.round(reg),
    otherCosts: Math.round(other),
    totalAdditionalCosts: Math.round(totalAdditional),
    totalEstimatedCost: Math.round(safeValue + totalAdditional),
  };
}
