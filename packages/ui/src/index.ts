// Public entry point. Mitosis copies this file into each target's dist folder,
// so consumers import the same specifier for Lit and Angular outputs.
export { default as Greeting } from './components/greeting';
export type { GreetingProps } from './components/greeting';
export { default as MitosisLoanCalculator } from './components/mitosis-loan-calculator';
export type { MitosisLoanCalculatorProps } from './components/mitosis-loan-calculator';
export type {
  AmortizationYear,
  CalculatorTheme,
  EligibilityResult,
  LoanSummary,
  LoanVariant,
  TenureUnit,
} from './loan-math';
