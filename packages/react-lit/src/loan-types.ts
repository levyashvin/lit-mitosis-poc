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

export interface EligibilityInput {
  monthlyIncome: number;
  existingEmis: number;
  cibilScore: number;
  cityTier: 'metro' | 'non-metro';
}

export interface EligibilityResult {
  eligible: boolean;
  status: 'eligible' | 'borderline' | 'ineligible';
  maxLoanAmount: number;
  foirPct: number;
  reason: string;
}

export interface LoanApplyPayload {
  summary: LoanSummary;
  eligibility?: EligibilityResult;
  source: 'react-lit' | 'mitosis-lit';
}

export interface PersonalLoanCalculatorProps {
  heading?: string;
  initialAmount?: number;
  initialRate?: number;
  initialTenureMonths?: number;
  initialVariant?: LoanVariant;
  theme?: CalculatorTheme;
  onEmiChange?: (summary: LoanSummary) => void;
  onLoanApply?: (payload: LoanApplyPayload) => void;
  onEligibilityCheck?: (result: EligibilityResult) => void;
}

export interface ReactLoanCalculatorElement extends HTMLElement {
  heading: string;
  initialAmount: number;
  initialRate: number;
  initialTenureMonths: number;
  initialVariant: LoanVariant;
  theme: CalculatorTheme;
}
