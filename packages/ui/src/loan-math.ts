export type LoanVariant = 'term' | 'flexi-term' | 'flexi-hybrid';
export type TenureUnit = 'months' | 'years';
export type CalculatorTheme = 'light' | 'dark';

export interface LoanSummary {
  variant: LoanVariant;
  principal: number;
  interestRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  initialEmi: number;
  subsequentEmi: number;
  initialPeriodMonths: number;
  utilizedAmount: number;
  totalInterest: number;
  processingFee: number;
  totalPayable: number;
  principalPct: number;
  interestPct: number;
}

export interface AmortizationYear {
  year: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
  paidPct: number;
}

export interface EligibilityResult {
  eligible: boolean;
  status: 'eligible' | 'borderline' | 'ineligible';
  maxLoanAmount: number;
  foirPct: number;
  reason: string;
}

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  return INR_FORMATTER.format(Math.round(value));
}

export function formatCompactINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`;
  if (value >= 1000) return `₹${Math.round(value / 1000)}K`;
  return formatINR(value);
}

export function computeStandardEmi(principal: number, annualRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

export function calculateLoanSummary(params: {
  variant: LoanVariant;
  amount: number;
  annualRate: number;
  tenureMonths: number;
  utilizationPct: number;
  initialInterestOnlyMonths: number;
}): LoanSummary {
  const { variant, amount, annualRate, tenureMonths, utilizationPct, initialInterestOnlyMonths } =
    params;

  const principal = Math.max(40000, Math.min(5500000, amount));
  const rate = Math.max(10, Math.min(31, annualRate));
  const months = Math.max(12, Math.min(96, Math.round(tenureMonths)));
  const r = rate / 12 / 100;
  const processingFee = Math.round(principal * 0.0236);

  if (variant === 'flexi-term') {
    const utilized = Math.round((principal * Math.max(20, Math.min(100, utilizationPct))) / 100);
    const emi = computeStandardEmi(utilized, rate, months);
    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - utilized);
    const totalPayable = utilized + totalInterest;
    const principalPct = totalPayable > 0 ? Math.round((utilized / totalPayable) * 100) : 100;
    return {
      variant,
      principal,
      interestRate: rate,
      tenureMonths: months,
      monthlyEmi: Math.round(emi),
      initialEmi: Math.round(emi),
      subsequentEmi: Math.round(emi),
      initialPeriodMonths: 0,
      utilizedAmount: utilized,
      totalInterest: Math.round(totalInterest),
      processingFee,
      totalPayable: Math.round(totalPayable),
      principalPct,
      interestPct: 100 - principalPct,
    };
  }

  if (variant === 'flexi-hybrid') {
    const initMonths = Math.min(
      Math.max(6, initialInterestOnlyMonths),
      Math.max(6, months - 6),
    );
    const remainingMonths = Math.max(6, months - initMonths);
    const initialEmi = principal * r;
    const subsequentEmi = computeStandardEmi(principal, rate, remainingMonths);
    const totalPayment = initialEmi * initMonths + subsequentEmi * remainingMonths;
    const totalInterest = Math.max(0, totalPayment - principal);
    const totalPayable = principal + totalInterest;
    const principalPct = totalPayable > 0 ? Math.round((principal / totalPayable) * 100) : 100;
    return {
      variant,
      principal,
      interestRate: rate,
      tenureMonths: months,
      monthlyEmi: Math.round(initialEmi),
      initialEmi: Math.round(initialEmi),
      subsequentEmi: Math.round(subsequentEmi),
      initialPeriodMonths: initMonths,
      utilizedAmount: principal,
      totalInterest: Math.round(totalInterest),
      processingFee,
      totalPayable: Math.round(totalPayable),
      principalPct,
      interestPct: 100 - principalPct,
    };
  }

  const emi = computeStandardEmi(principal, rate, months);
  const totalPayment = emi * months;
  const totalInterest = Math.max(0, totalPayment - principal);
  const totalPayable = principal + totalInterest;
  const principalPct = totalPayable > 0 ? Math.round((principal / totalPayable) * 100) : 100;
  return {
    variant: 'term',
    principal,
    interestRate: rate,
    tenureMonths: months,
    monthlyEmi: Math.round(emi),
    initialEmi: Math.round(emi),
    subsequentEmi: Math.round(emi),
    initialPeriodMonths: 0,
    utilizedAmount: principal,
    totalInterest: Math.round(totalInterest),
    processingFee,
    totalPayable: Math.round(totalPayable),
    principalPct,
    interestPct: 100 - principalPct,
  };
}

export function buildAmortizationSchedule(summary: LoanSummary): AmortizationYear[] {
  const rows: AmortizationYear[] = [];
  const r = summary.interestRate / 12 / 100;
  let balance = summary.utilizedAmount;
  const totalPrincipal = summary.utilizedAmount;
  const totalYears = Math.ceil(summary.tenureMonths / 12);

  let monthIndex = 0;
  for (let yr = 1; yr <= totalYears; yr++) {
    const opening = balance;
    let yrPrincipal = 0;
    let yrInterest = 0;

    for (let m = 0; m < 12 && monthIndex < summary.tenureMonths; m++, monthIndex++) {
      const interest = balance * r;
      let principalPaid = 0;
      if (summary.variant === 'flexi-hybrid' && monthIndex < summary.initialPeriodMonths) {
        principalPaid = 0;
      } else {
        const emi =
          summary.variant === 'flexi-hybrid' ? summary.subsequentEmi : summary.monthlyEmi;
        principalPaid = Math.min(balance, Math.max(0, emi - interest));
      }
      balance = Math.max(0, balance - principalPaid);
      yrPrincipal += principalPaid;
      yrInterest += interest;
    }

    const paidPct =
      totalPrincipal > 0
        ? Math.min(100, Math.round(((totalPrincipal - balance) / totalPrincipal) * 100))
        : 100;

    rows.push({
      year: yr,
      openingBalance: Math.round(opening),
      principalPaid: Math.round(yrPrincipal),
      interestPaid: Math.round(yrInterest),
      closingBalance: Math.round(balance),
      paidPct,
    });
  }
  return rows;
}

export function evaluateEligibility(
  monthlyIncome: number,
  existingEmis: number,
  cibilScore: number,
  cityTier: 'metro' | 'non-metro',
  summary: LoanSummary,
): EligibilityResult {
  const minIncome = cityTier === 'metro' ? 35000 : 25000;
  const proposedEmi =
    summary.variant === 'flexi-hybrid' ? summary.subsequentEmi : summary.monthlyEmi;
  const totalObligations = existingEmis + proposedEmi;
  const foirPct = monthlyIncome > 0 ? Math.round((totalObligations / monthlyIncome) * 100) : 100;

  const maxPermissibleEmi = Math.max(0, monthlyIncome * 0.55 - existingEmis);
  const r = summary.interestRate / 12 / 100;
  const n = summary.tenureMonths;
  const factor = Math.pow(1 + r, n);
  const maxLoanRaw =
    r > 0 ? (maxPermissibleEmi * (factor - 1)) / (r * factor) : maxPermissibleEmi * n;
  const maxLoanAmount = Math.min(5500000, Math.max(0, Math.round(maxLoanRaw / 10000) * 10000));

  if (cibilScore < 650) {
    return {
      eligible: false,
      status: 'ineligible',
      maxLoanAmount: 0,
      foirPct,
      reason: 'Minimum CIBIL score of 650 is required for instant personal loan approval.',
    };
  }
  if (monthlyIncome < minIncome) {
    return {
      eligible: false,
      status: 'ineligible',
      maxLoanAmount: 0,
      foirPct,
      reason: `Minimum monthly salary of ${formatINR(minIncome)} required for ${cityTier} cities.`,
    };
  }
  if (foirPct <= 50 && cibilScore >= 720) {
    return {
      eligible: true,
      status: 'eligible',
      maxLoanAmount,
      foirPct,
      reason: `Strong profile (CIBIL ${cibilScore}, FOIR ${foirPct}%). Pre-qualified up to ${formatINR(maxLoanAmount)}.`,
    };
  }
  if (foirPct <= 60) {
    return {
      eligible: true,
      status: 'borderline',
      maxLoanAmount,
      foirPct,
      reason: `Eligible with manual underwriting (FOIR ${foirPct}%). Consider extending tenure to reduce EMI.`,
    };
  }
  return {
    eligible: false,
    status: 'ineligible',
    maxLoanAmount,
    foirPct,
    reason: `Total EMI burden (${foirPct}% FOIR) exceeds the 60% cap. Max eligible amount: ${formatINR(maxLoanAmount)}.`,
  };
}
