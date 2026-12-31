import React, { useEffect, useMemo, useState } from 'react';
import {
  buildAmortizationSchedule,
  calculateLoanSummary,
  evaluateEligibility,
  formatCompactINR,
  formatINR,
} from '../../loan-math';
import type {
  EligibilityInput,
  LoanVariant,
  PersonalLoanCalculatorProps,
  TenureUnit,
} from '../../loan-types';
import { AmortizationTable } from './AmortizationTable';
import { EligibilityChecker } from './EligibilityChecker';
import { EmiDonutChart } from './EmiDonutChart';
import { VariantSelector } from './VariantSelector';

const AMOUNT_PRESETS = [200000, 500000, 1000000, 2500000];

export const PersonalLoanCalculator: React.FC<PersonalLoanCalculatorProps> = ({
  heading = 'Personal Loan EMI Calculator',
  initialAmount = 500000,
  initialRate = 11.5,
  initialTenureMonths = 48,
  initialVariant = 'term',
  theme = 'light',
  onEmiChange,
  onLoanApply,
  onEligibilityCheck,
}) => {
  const [variant, setVariant] = useState<LoanVariant>(initialVariant);
  const [amount, setAmount] = useState<number>(initialAmount);
  const [rate, setRate] = useState<number>(initialRate);
  const [tenureMonths, setTenureMonths] = useState<number>(initialTenureMonths);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>('months');
  const [utilizationPct, setUtilizationPct] = useState<number>(70);
  const [initialPeriodMonths, setInitialPeriodMonths] = useState<number>(12);

  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [showEligibility, setShowEligibility] = useState<boolean>(false);
  const [eligibilityInput, setEligibilityInput] = useState<EligibilityInput>({
    monthlyIncome: 75000,
    existingEmis: 8000,
    cibilScore: 760,
    cityTier: 'metro',
  });

  useEffect(() => {
    setAmount(initialAmount);
  }, [initialAmount]);

  useEffect(() => {
    setRate(initialRate);
  }, [initialRate]);

  useEffect(() => {
    setTenureMonths(initialTenureMonths);
  }, [initialTenureMonths]);

  useEffect(() => {
    setVariant(initialVariant);
  }, [initialVariant]);

  const summary = useMemo(
    () =>
      calculateLoanSummary({
        variant,
        amount,
        annualRate: rate,
        tenureMonths,
        utilizationPct,
        initialInterestOnlyMonths: initialPeriodMonths,
      }),
    [variant, amount, rate, tenureMonths, utilizationPct, initialPeriodMonths],
  );

  const schedule = useMemo(
    () => (showSchedule ? buildAmortizationSchedule(summary) : []),
    [showSchedule, summary],
  );

  const eligibility = useMemo(
    () => evaluateEligibility(eligibilityInput, summary),
    [eligibilityInput, summary],
  );

  useEffect(() => {
    onEmiChange?.(summary);
  }, [summary, onEmiChange]);

  useEffect(() => {
    if (showEligibility) {
      onEligibilityCheck?.(eligibility);
    }
  }, [showEligibility, eligibility, onEligibilityCheck]);

  const tenureDisplay =
    tenureUnit === 'years' ? Math.max(1, Math.round(tenureMonths / 12)) : tenureMonths;

  return (
    <section className="calc" data-theme={theme}>
      <header className="hero">
        <div>
          <h2 className="hero-title">{heading}</h2>
          <p className="hero-sub">
            Loans from ₹40,000 to ₹55 Lakh · Rates starting at 10% p.a. · React 19 + Lit Shadow DOM
          </p>
        </div>
        <span className="hero-pill">Instant Approval · 100% Online</span>
      </header>

      <VariantSelector variant={variant} onChange={setVariant} />

      <div className="body-grid">
        <div className="controls-col">
          <div className="slider-group">
            <div className="slider-top">
              <label className="slider-label">Loan Amount</label>
              <div className="input-pill">
                <span>₹</span>
                <input
                  className="num-input"
                  type="number"
                  min={40000}
                  max={5500000}
                  step={10000}
                  value={amount}
                  aria-label="Loan Amount"
                  onChange={(e) => setAmount(Number(e.target.value) || 40000)}
                />
              </div>
            </div>
            <input
              className="range"
              type="range"
              min={40000}
              max={5500000}
              step={10000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
            <div className="range-bounds">
              <span>₹40,000</span>
              <span>₹55 Lakh</span>
            </div>
            <div className="presets">
              {AMOUNT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip ${amount === preset ? 'active' : ''}`}
                  onClick={() => setAmount(preset)}
                >
                  {formatCompactINR(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-top">
              <label className="slider-label">Interest Rate (p.a.)</label>
              <div className="input-pill">
                <input
                  className="num-input short"
                  type="number"
                  min={10}
                  max={31}
                  step={0.25}
                  value={rate}
                  aria-label="Interest Rate"
                  onChange={(e) => setRate(Number(e.target.value) || 10)}
                />
                <span>%</span>
              </div>
            </div>
            <input
              className="range"
              type="range"
              min={10}
              max={31}
              step={0.25}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            />
            <div className="range-bounds">
              <span>10% p.a.</span>
              <span>31% p.a.</span>
            </div>
          </div>

          <div className="slider-group">
            <div className="slider-top">
              <label className="slider-label">Repayment Tenure</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="unit-toggle">
                  <button
                    type="button"
                    className={`unit-btn ${tenureUnit === 'months' ? 'active' : ''}`}
                    onClick={() => setTenureUnit('months')}
                  >
                    Mo
                  </button>
                  <button
                    type="button"
                    className={`unit-btn ${tenureUnit === 'years' ? 'active' : ''}`}
                    onClick={() => setTenureUnit('years')}
                  >
                    Yr
                  </button>
                </div>
                <div className="input-pill">
                  <input
                    className="num-input short"
                    type="number"
                    min={tenureUnit === 'years' ? 1 : 12}
                    max={tenureUnit === 'years' ? 8 : 96}
                    value={tenureDisplay}
                    aria-label="Repayment Tenure"
                    onChange={(e) => {
                      const v = Number(e.target.value) || 1;
                      setTenureMonths(tenureUnit === 'years' ? v * 12 : v);
                    }}
                  />
                  <span>{tenureUnit === 'years' ? 'Yr' : 'Mo'}</span>
                </div>
              </div>
            </div>
            <input
              className="range"
              type="range"
              min={12}
              max={96}
              step={tenureUnit === 'years' ? 12 : 6}
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
            />
            <div className="range-bounds">
              <span>12 Months (1 Yr)</span>
              <span>96 Months (8 Yrs)</span>
            </div>
          </div>

          {variant === 'flexi-term' && (
            <div className="slider-group">
              <div className="slider-top">
                <label className="slider-label">Expected Credit Line Utilization</label>
                <span className="slider-label">
                  {utilizationPct}% ({formatINR(summary.utilizedAmount)})
                </span>
              </div>
              <input
                className="range"
                type="range"
                min={20}
                max={100}
                step={5}
                value={utilizationPct}
                onChange={(e) => setUtilizationPct(Number(e.target.value))}
              />
            </div>
          )}

          {variant === 'flexi-hybrid' && (
            <div className="slider-group">
              <div className="slider-top">
                <label className="slider-label">Initial Interest-Only Period</label>
                <span className="slider-label">{summary.initialPeriodMonths} Months</span>
              </div>
              <input
                className="range"
                type="range"
                min={6}
                max={Math.max(6, Math.min(36, tenureMonths - 6))}
                step={6}
                value={initialPeriodMonths}
                onChange={(e) => setInitialPeriodMonths(Number(e.target.value))}
              />
            </div>
          )}
        </div>

        <aside className="summary-col">
          <div className="emi-box">
            <div className="emi-label">
              {variant === 'flexi-hybrid' ? 'Initial Interest-Only EMI' : 'Estimated Monthly EMI'}
            </div>
            <div className="emi-amount">{formatINR(summary.monthlyEmi)}</div>

            {variant === 'flexi-hybrid' && (
              <div className="hybrid-split">
                <div className="hybrid-card">
                  <small>First {summary.initialPeriodMonths} mo</small>
                  <strong>{formatINR(summary.initialEmi)}/mo</strong>
                </div>
                <div className="hybrid-card">
                  <small>Next {summary.tenureMonths - summary.initialPeriodMonths} mo</small>
                  <strong>{formatINR(summary.subsequentEmi)}/mo</strong>
                </div>
              </div>
            )}
          </div>

          <EmiDonutChart
            principalPct={summary.principalPct}
            interestPct={summary.interestPct}
          />

          <div className="breakdown">
            <div className="breakdown-row">
              <span>Principal Amount</span>
              <strong>{formatINR(summary.utilizedAmount)}</strong>
            </div>
            <div className="breakdown-row">
              <span>Total Interest Payable</span>
              <strong>{formatINR(summary.totalInterest)}</strong>
            </div>
            <div className="breakdown-row">
              <span>Est. Processing Fee (incl. GST)</span>
              <strong>{formatINR(summary.processingFee)}</strong>
            </div>
            <div className="breakdown-row total">
              <span>Total Amount Payable</span>
              <span>{formatINR(summary.totalPayable)}</span>
            </div>
          </div>

          <button
            type="button"
            className="cta-btn"
            onClick={() =>
              onLoanApply?.({
                summary,
                eligibility: showEligibility ? eligibility : undefined,
                source: 'react-lit',
              })
            }
          >
            Apply Now for {formatCompactINR(summary.principal)}
          </button>
        </aside>
      </div>

      <div className="secondary-bar">
        <button
          type="button"
          className={`toggle-btn ${showEligibility ? 'active' : ''}`}
          onClick={() => setShowEligibility((v) => !v)}
        >
          {showEligibility ? 'Hide Eligibility Checker' : 'Check Loan Eligibility'}
        </button>
        <button
          type="button"
          className={`toggle-btn ${showSchedule ? 'active' : ''}`}
          onClick={() => setShowSchedule((v) => !v)}
        >
          {showSchedule ? 'Hide Amortization Schedule' : 'View Year-by-Year Schedule'}
        </button>
      </div>

      {showEligibility && (
        <EligibilityChecker
          input={eligibilityInput}
          result={eligibility}
          onChange={setEligibilityInput}
        />
      )}

      {showSchedule && <AmortizationTable rows={schedule} />}
    </section>
  );
};
