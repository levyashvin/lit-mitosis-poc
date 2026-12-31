import { For, Show, useRef, useStore, useStyle } from '@builder.io/mitosis';
import {
  buildAmortizationSchedule,
  calculateLoanSummary,
  evaluateEligibility,
  formatCompactINR,
  formatINR,
  type AmortizationYear,
  type CalculatorTheme,
  type EligibilityResult,
  type LoanSummary,
  type LoanVariant,
  type TenureUnit,
} from '../loan-math';

export interface MitosisLoanCalculatorProps {
  heading?: string;
  initialAmount?: number;
  initialRate?: number;
  initialTenureMonths?: number;
  initialVariant?: LoanVariant;
  theme?: CalculatorTheme;
  onEmiChange?: (summary: LoanSummary) => void;
  onLoanApply?: (payload: {
    summary: LoanSummary;
    eligibility?: EligibilityResult;
    source: 'mitosis-lit';
  }) => void;
}

useStyle(`
  :host {
    display: block;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    line-height: 1.45;
    box-sizing: border-box;
  }
  *, *::before, *::after { box-sizing: border-box; }

  .calc {
    --navy: #002953;
    --brand: #0070ba;
    --brand-soft: #e8f4fd;
    --cta: #ff6700;
    --cta-hover: #e55b00;
    --bg: #ffffff;
    --bg-subtle: #f5f8fc;
    --bg-card: #ffffff;
    --border: #dce5f0;
    --border-strong: #c2d1e5;
    --text: #0f1f38;
    --text-muted: #526581;
    --success: #0e8a4b;
    --success-soft: #e9f8ef;
    --warn: #b45309;
    --warn-soft: #fef3c7;
    --danger: #c81e1e;
    --danger-soft: #fde8e8;
    --shadow: 0 4px 20px rgba(0, 41, 83, 0.08);
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 14px;
    box-shadow: var(--shadow);
    overflow: hidden;
  }
  .calc[data-theme="dark"] {
    --navy: #0a192f;
    --brand: #38bdf8;
    --brand-soft: rgba(56, 189, 248, 0.14);
    --cta: #ff7a1a;
    --cta-hover: #ff8f3d;
    --bg: #0f172a;
    --bg-subtle: #162238;
    --bg-card: #1e293b;
    --border: #2a3a54;
    --border-strong: #3b4f6e;
    --text: #f1f5f9;
    --text-muted: #94a3b8;
    --success: #4ade80;
    --success-soft: rgba(74, 222, 128, 0.14);
    --warn: #fbbf24;
    --warn-soft: rgba(251, 191, 36, 0.14);
    --danger: #f87171;
    --danger-soft: rgba(248, 113, 113, 0.14);
    --shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
  }
  .hero {
    background: linear-gradient(135deg, var(--navy) 0%, #00458b 100%);
    color: #ffffff;
    padding: 18px 22px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .hero-title { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
  .hero-sub { margin: 3px 0 0; font-size: 12px; opacity: 0.85; }
  .hero-pill {
    font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px;
    background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.25); white-space: nowrap;
  }
  .variants {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
    padding: 14px 20px; background: var(--bg-subtle); border-bottom: 1px solid var(--border);
  }
  @media (max-width: 600px) { .variants { grid-template-columns: 1fr; } }
  .variant-btn {
    text-align: left; padding: 10px 12px; border-radius: 10px; border: 1.5px solid var(--border);
    background: var(--bg-card); color: var(--text); cursor: pointer; font-family: inherit;
  }
  .variant-btn.active { border-color: var(--brand); background: var(--brand-soft); }
  .variant-name { font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .variant-tag { font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 999px; background: var(--cta); color: #ffffff; }
  .variant-desc { font-size: 11px; color: var(--text-muted); margin-top: 3px; }
  .body-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 20px; padding: 20px; }
  @media (max-width: 740px) { .body-grid { grid-template-columns: 1fr; } }
  .controls-col { display: flex; flex-direction: column; gap: 18px; }
  .slider-group { display: flex; flex-direction: column; gap: 7px; }
  .slider-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .slider-label { font-size: 13px; font-weight: 600; color: var(--text); }
  .tenure-right { display: flex; align-items: center; gap: 8px; }
  .input-pill {
    display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--border-strong);
    background: var(--bg-subtle); border-radius: 7px; padding: 4px 9px;
  }
  .input-pill span { font-size: 12px; font-weight: 700; color: var(--brand); }
  .num-input {
    width: 96px; border: none; background: transparent; color: var(--text);
    font-size: 13px; font-weight: 700; font-family: inherit; text-align: right; outline: none;
  }
  .num-input.short { width: 54px; }
  .range { width: 100%; accent-color: var(--brand); cursor: pointer; }
  .range-bounds { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); }
  .presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
  .chip {
    padding: 3px 9px; font-size: 11px; font-weight: 600; border-radius: 999px;
    border: 1px solid var(--border-strong); background: var(--bg); color: var(--text-muted);
    cursor: pointer; font-family: inherit;
  }
  .chip.active { border-color: var(--brand); color: var(--brand); background: var(--brand-soft); }
  .unit-toggle { display: inline-flex; background: var(--bg-subtle); border: 1px solid var(--border); border-radius: 6px; padding: 2px; gap: 2px; }
  .unit-btn { border: none; background: transparent; font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 4px; color: var(--text-muted); cursor: pointer; font-family: inherit; }
  .unit-btn.active { background: var(--brand); color: #ffffff; }
  .summary-col { background: var(--bg-subtle); border: 1px solid var(--border); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 14px; }
  .emi-box { text-align: center; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
  .emi-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); }
  .emi-amount { font-size: 28px; font-weight: 800; color: var(--brand); letter-spacing: -0.02em; margin-top: 2px; }
  .hybrid-split { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
  .hybrid-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 7px 8px; text-align: center; }
  .hybrid-card small { display: block; font-size: 10px; color: var(--text-muted); }
  .hybrid-card strong { font-size: 14px; color: var(--text); }
  .donut-wrap { display: flex; align-items: center; justify-content: center; gap: 16px; }
  .donut-legend { display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
  .legend-item { display: flex; align-items: center; gap: 6px; }
  .dot { width: 10px; height: 10px; border-radius: 999px; flex-shrink: 0; }
  .dot-principal { background: var(--brand); }
  .dot-interest { background: var(--cta); }
  .breakdown { display: grid; gap: 6px; font-size: 12px; }
  .breakdown-row { display: flex; justify-content: space-between; align-items: center; }
  .breakdown-row.total { padding-top: 8px; border-top: 1px dashed var(--border-strong); font-size: 13px; font-weight: 700; }
  .cta-btn {
    width: 100%; padding: 11px 16px; border: none; border-radius: 8px;
    background: var(--cta); color: #ffffff; font-size: 13px; font-weight: 700;
    font-family: inherit; cursor: pointer;
  }
  .cta-btn:hover { background: var(--cta-hover); }
  .secondary-bar { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); background: var(--bg-subtle); }
  .toggle-btn {
    padding: 7px 12px; border-radius: 7px; border: 1px solid var(--border-strong);
    background: var(--bg-card); color: var(--text); font-size: 12px; font-weight: 600;
    font-family: inherit; cursor: pointer;
  }
  .toggle-btn.active { border-color: var(--brand); color: var(--brand); background: var(--brand-soft); }
  .panel-section { padding: 16px 20px; border-top: 1px solid var(--border); }
  .panel-title { margin: 0 0 12px; font-size: 14px; font-weight: 700; }
  .elig-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
  .field-label { display: block; font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px; }
  .field-input, .field-select {
    width: 100%; padding: 7px 9px; border-radius: 7px; border: 1px solid var(--border-strong);
    background: var(--bg); color: var(--text); font-size: 13px; font-family: inherit;
  }
  .verdict { padding: 10px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; }
  .verdict.eligible { background: var(--success-soft); color: var(--success); }
  .verdict.borderline { background: var(--warn-soft); color: var(--warn); }
  .verdict.ineligible { background: var(--danger-soft); color: var(--danger); }
  .table-wrap { overflow-x: auto; }
  .amort-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .amort-table th, .amort-table td { padding: 8px 10px; text-align: right; border-bottom: 1px solid var(--border); white-space: nowrap; }
  .amort-table th:first-child, .amort-table td:first-child { text-align: left; }
  .amort-table th { font-size: 11px; text-transform: uppercase; color: var(--text-muted); background: var(--bg-subtle); }
  .mini-bar { display: inline-block; width: 48px; height: 6px; background: var(--border); border-radius: 999px; overflow: hidden; vertical-align: middle; margin-right: 5px; }
  .mini-bar-fill { display: block; height: 100%; background: var(--brand); }
`);

export default function MitosisLoanCalculator(props: MitosisLoanCalculatorProps) {
  const rootRef = useRef<HTMLElement>(null);

  const state = useStore({
    variant: 'term' as LoanVariant,
    amount: 500000,
    rate: 11.5,
    tenureMonths: 48,
    tenureUnit: 'months' as TenureUnit,
    utilizationPct: 70,
    initialPeriodMonths: 12,
    showSchedule: false,
    showEligibility: false,
    monthlyIncome: 75000,
    existingEmis: 8000,
    cibilScore: 760,
    cityTier: 'metro' as 'metro' | 'non-metro',

    get summary(): LoanSummary {
      return calculateLoanSummary({
        variant: state.variant,
        amount: state.amount,
        annualRate: state.rate,
        tenureMonths: state.tenureMonths,
        utilizationPct: state.utilizationPct,
        initialInterestOnlyMonths: state.initialPeriodMonths,
      });
    },

    get schedule(): AmortizationYear[] {
      if (!state.showSchedule) return [];
      return buildAmortizationSchedule(state.summary);
    },

    get eligibility(): EligibilityResult {
      return evaluateEligibility(
        state.monthlyIncome,
        state.existingEmis,
        state.cibilScore,
        state.cityTier,
        state.summary,
      );
    },

    get tenureDisplay(): number {
      return state.tenureUnit === 'years'
        ? Math.max(1, Math.round(state.tenureMonths / 12))
        : state.tenureMonths;
    },

    get donutDashArray(): string {
      const circumference = 2 * Math.PI * 38;
      const stroke = (state.summary.principalPct / 100) * circumference;
      return `${stroke} ${circumference}`;
    },

    formatInr(val: number): string {
      return formatINR(val);
    },

    formatCompact(val: number): string {
      return formatCompactINR(val);
    },

    emitEvent(name: string, detail: any) {
      if (rootRef) {
        rootRef.dispatchEvent(
          new CustomEvent(name, {
            detail,
            bubbles: true,
            composed: true,
          }),
        );
      }
    },

    notifyChange() {
      const s = state.summary;
      props.onEmiChange?.(s);
      state.emitEvent('emi-change', s);
    },

    handleApply() {
      const payload = {
        summary: state.summary,
        eligibility: state.showEligibility ? state.eligibility : undefined,
        source: 'mitosis-lit' as const,
      };
      props.onLoanApply?.(payload);
      state.emitEvent('loan-apply', payload);
    },
  });

  return (
    <section ref={rootRef} class="calc" data-theme={props.theme || 'light'}>
      <header class="hero">
        <div>
          <h2 class="hero-title">{props.heading || 'Bajaj Finserv Personal Loan Planner'}</h2>
          <p class="hero-sub">
            Loans from ₹40,000 to ₹55 Lakh · Rates starting at 10% p.a. · Compiled by Mitosis to
            native Lit
          </p>
        </div>
        <span class="hero-pill">Instant Approval · 100% Online</span>
      </header>

      <div class="variants" role="tablist" aria-label="Personal loan variants">
        <button
          type="button"
          class={state.variant === 'term' ? 'variant-btn active' : 'variant-btn'}
          onClick={() => {
            state.variant = 'term';
            state.notifyChange();
          }}
        >
          <div class="variant-name">
            <span>Term Loan</span>
          </div>
          <div class="variant-desc">Fixed monthly EMI across the full tenure.</div>
        </button>

        <button
          type="button"
          class={state.variant === 'flexi-term' ? 'variant-btn active' : 'variant-btn'}
          onClick={() => {
            state.variant = 'flexi-term';
            state.notifyChange();
          }}
        >
          <div class="variant-name">
            <span>Flexi Term Loan</span>
          </div>
          <div class="variant-desc">
            Withdraw &amp; prepay freely; interest only on utilized amount.
          </div>
        </button>

        <button
          type="button"
          class={state.variant === 'flexi-hybrid' ? 'variant-btn active' : 'variant-btn'}
          onClick={() => {
            state.variant = 'flexi-hybrid';
            state.notifyChange();
          }}
        >
          <div class="variant-name">
            <span>Flexi Hybrid</span>
            <span class="variant-tag">45% Lower EMI</span>
          </div>
          <div class="variant-desc">Pay interest-only EMIs during initial tenure.</div>
        </button>
      </div>

      <div class="body-grid">
        <div class="controls-col">
          <div class="slider-group">
            <div class="slider-top">
              <label class="slider-label">Loan Amount</label>
              <div class="input-pill">
                <span>₹</span>
                <input
                  class="num-input"
                  type="number"
                  min={40000}
                  max={5500000}
                  step={10000}
                  value={state.amount}
                  aria-label="Loan Amount"
                  onInput={(event) => {
                    state.amount = Number((event.target as HTMLInputElement).value) || 40000;
                    state.notifyChange();
                  }}
                />
              </div>
            </div>
            <input
              class="range"
              type="range"
              min={40000}
              max={5500000}
              step={10000}
              value={state.amount}
              onInput={(event) => {
                state.amount = Number((event.target as HTMLInputElement).value);
                state.notifyChange();
              }}
            />
            <div class="range-bounds">
              <span>₹40,000</span>
              <span>₹55 Lakh</span>
            </div>
            <div class="presets">
              <button
                type="button"
                class={state.amount === 200000 ? 'chip active' : 'chip'}
                onClick={() => {
                  state.amount = 200000;
                  state.notifyChange();
                }}
              >
                ₹2L
              </button>
              <button
                type="button"
                class={state.amount === 500000 ? 'chip active' : 'chip'}
                onClick={() => {
                  state.amount = 500000;
                  state.notifyChange();
                }}
              >
                ₹5L
              </button>
              <button
                type="button"
                class={state.amount === 1000000 ? 'chip active' : 'chip'}
                onClick={() => {
                  state.amount = 1000000;
                  state.notifyChange();
                }}
              >
                ₹10L
              </button>
              <button
                type="button"
                class={state.amount === 2500000 ? 'chip active' : 'chip'}
                onClick={() => {
                  state.amount = 2500000;
                  state.notifyChange();
                }}
              >
                ₹25L
              </button>
            </div>
          </div>

          <div class="slider-group">
            <div class="slider-top">
              <label class="slider-label">Interest Rate (p.a.)</label>
              <div class="input-pill">
                <input
                  class="num-input short"
                  type="number"
                  min={10}
                  max={31}
                  step={0.25}
                  value={state.rate}
                  aria-label="Interest Rate"
                  onInput={(event) => {
                    state.rate = Number((event.target as HTMLInputElement).value) || 10;
                    state.notifyChange();
                  }}
                />
                <span>%</span>
              </div>
            </div>
            <input
              class="range"
              type="range"
              min={10}
              max={31}
              step={0.25}
              value={state.rate}
              onInput={(event) => {
                state.rate = Number((event.target as HTMLInputElement).value);
                state.notifyChange();
              }}
            />
            <div class="range-bounds">
              <span>10% p.a.</span>
              <span>31% p.a.</span>
            </div>
          </div>

          <div class="slider-group">
            <div class="slider-top">
              <label class="slider-label">Repayment Tenure</label>
              <div class="tenure-right">
                <div class="unit-toggle">
                  <button
                    type="button"
                    class={state.tenureUnit === 'months' ? 'unit-btn active' : 'unit-btn'}
                    onClick={() => {
                      state.tenureUnit = 'months';
                    }}
                  >
                    Mo
                  </button>
                  <button
                    type="button"
                    class={state.tenureUnit === 'years' ? 'unit-btn active' : 'unit-btn'}
                    onClick={() => {
                      state.tenureUnit = 'years';
                    }}
                  >
                    Yr
                  </button>
                </div>
                <div class="input-pill">
                  <input
                    class="num-input short"
                    type="number"
                    min={state.tenureUnit === 'years' ? 1 : 12}
                    max={state.tenureUnit === 'years' ? 8 : 96}
                    value={state.tenureDisplay}
                    aria-label="Repayment Tenure"
                    onInput={(event) => {
                      const v = Number((event.target as HTMLInputElement).value) || 1;
                      state.tenureMonths = state.tenureUnit === 'years' ? v * 12 : v;
                      state.notifyChange();
                    }}
                  />
                  <span>{state.tenureUnit === 'years' ? 'Yr' : 'Mo'}</span>
                </div>
              </div>
            </div>
            <input
              class="range"
              type="range"
              min={12}
              max={96}
              step={state.tenureUnit === 'years' ? 12 : 6}
              value={state.tenureMonths}
              onInput={(event) => {
                state.tenureMonths = Number((event.target as HTMLInputElement).value);
                state.notifyChange();
              }}
            />
            <div class="range-bounds">
              <span>12 Months (1 Yr)</span>
              <span>96 Months (8 Yrs)</span>
            </div>
          </div>

          <Show when={state.variant === 'flexi-term'}>
            <div class="slider-group">
              <div class="slider-top">
                <label class="slider-label">Expected Credit Line Utilization</label>
                <span class="slider-label">
                  {state.utilizationPct}% ({state.formatInr(state.summary.utilizedAmount)})
                </span>
              </div>
              <input
                class="range"
                type="range"
                min={20}
                max={100}
                step={5}
                value={state.utilizationPct}
                onInput={(event) => {
                  state.utilizationPct = Number((event.target as HTMLInputElement).value);
                  state.notifyChange();
                }}
              />
            </div>
          </Show>

          <Show when={state.variant === 'flexi-hybrid'}>
            <div class="slider-group">
              <div class="slider-top">
                <label class="slider-label">Initial Interest-Only Period</label>
                <span class="slider-label">{state.summary.initialPeriodMonths} Months</span>
              </div>
              <input
                class="range"
                type="range"
                min={6}
                max={Math.max(6, Math.min(36, state.tenureMonths - 6))}
                step={6}
                value={state.initialPeriodMonths}
                onInput={(event) => {
                  state.initialPeriodMonths = Number((event.target as HTMLInputElement).value);
                  state.notifyChange();
                }}
              />
            </div>
          </Show>
        </div>

        <aside class="summary-col">
          <div class="emi-box">
            <div class="emi-label">
              {state.variant === 'flexi-hybrid'
                ? 'Initial Interest-Only EMI'
                : 'Estimated Monthly EMI'}
            </div>
            <div class="emi-amount">{state.formatInr(state.summary.monthlyEmi)}</div>

            <Show when={state.variant === 'flexi-hybrid'}>
              <div class="hybrid-split">
                <div class="hybrid-card">
                  <small>First {state.summary.initialPeriodMonths} mo</small>
                  <strong>{state.formatInr(state.summary.initialEmi)}/mo</strong>
                </div>
                <div class="hybrid-card">
                  <small>
                    Next {state.summary.tenureMonths - state.summary.initialPeriodMonths} mo
                  </small>
                  <strong>{state.formatInr(state.summary.subsequentEmi)}/mo</strong>
                </div>
              </div>
            </Show>
          </div>

          <div class="donut-wrap">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r="38"
                fill="none"
                stroke="var(--cta)"
                stroke-width="12"
              />
              <circle
                cx="48"
                cy="48"
                r="38"
                fill="none"
                stroke="var(--brand)"
                stroke-width="12"
                stroke-dasharray={state.donutDashArray}
                transform="rotate(-90 48 48)"
              />
              <text
                x="48"
                y="46"
                text-anchor="middle"
                fill="var(--text)"
                font-size="13"
                font-weight="700"
              >
                {state.summary.principalPct}%
              </text>
              <text x="48" y="59" text-anchor="middle" fill="var(--text-muted)" font-size="9">
                Principal
              </text>
            </svg>
            <div class="donut-legend">
              <div class="legend-item">
                <span class="dot dot-principal" />
                <span>Principal ({state.summary.principalPct}%)</span>
              </div>
              <div class="legend-item">
                <span class="dot dot-interest" />
                <span>Interest ({state.summary.interestPct}%)</span>
              </div>
            </div>
          </div>

          <div class="breakdown">
            <div class="breakdown-row">
              <span>Principal Amount</span>
              <strong>{state.formatInr(state.summary.utilizedAmount)}</strong>
            </div>
            <div class="breakdown-row">
              <span>Total Interest Payable</span>
              <strong>{state.formatInr(state.summary.totalInterest)}</strong>
            </div>
            <div class="breakdown-row">
              <span>Est. Processing Fee (incl. GST)</span>
              <strong>{state.formatInr(state.summary.processingFee)}</strong>
            </div>
            <div class="breakdown-row total">
              <span>Total Amount Payable</span>
              <span>{state.formatInr(state.summary.totalPayable)}</span>
            </div>
          </div>

          <button type="button" class="cta-btn" onClick={() => state.handleApply()}>
            Apply Now for {state.formatCompact(state.summary.principal)}
          </button>
        </aside>
      </div>

      <div class="secondary-bar">
        <button
          type="button"
          class={state.showEligibility ? 'toggle-btn active' : 'toggle-btn'}
          onClick={() => {
            state.showEligibility = !state.showEligibility;
          }}
        >
          {state.showEligibility ? 'Hide Eligibility Checker' : 'Check Loan Eligibility'}
        </button>
        <button
          type="button"
          class={state.showSchedule ? 'toggle-btn active' : 'toggle-btn'}
          onClick={() => {
            state.showSchedule = !state.showSchedule;
          }}
        >
          {state.showSchedule ? 'Hide Amortization Schedule' : 'View Year-by-Year Schedule'}
        </button>
      </div>

      <Show when={state.showEligibility}>
        <div class="panel-section">
          <h3 class="panel-title">Instant Eligibility Quick-Check (FOIR &amp; CIBIL)</h3>
          <div class="elig-grid">
            <div>
              <label class="field-label">Net Monthly Salary (₹)</label>
              <input
                class="field-input"
                type="number"
                min={15000}
                max={1000000}
                step={5000}
                value={state.monthlyIncome}
                onInput={(event) => {
                  state.monthlyIncome = Math.max(
                    0,
                    Number((event.target as HTMLInputElement).value) || 0,
                  );
                }}
              />
            </div>
            <div>
              <label class="field-label">Existing Monthly EMIs (₹)</label>
              <input
                class="field-input"
                type="number"
                min={0}
                max={500000}
                step={1000}
                value={state.existingEmis}
                onInput={(event) => {
                  state.existingEmis = Math.max(
                    0,
                    Number((event.target as HTMLInputElement).value) || 0,
                  );
                }}
              />
            </div>
            <div>
              <label class="field-label">CIBIL Score ({state.cibilScore})</label>
              <input
                class="range"
                type="range"
                min={550}
                max={900}
                step={10}
                value={state.cibilScore}
                onInput={(event) => {
                  state.cibilScore = Number((event.target as HTMLInputElement).value);
                }}
              />
            </div>
            <div>
              <label class="field-label">City Tier</label>
              <select
                class="field-select"
                value={state.cityTier}
                onChange={(event) => {
                  state.cityTier = (event.target as HTMLSelectElement).value as
                    | 'metro'
                    | 'non-metro';
                }}
              >
                <option value="metro">Metro (Delhi, Mumbai, BLR...)</option>
                <option value="non-metro">Non-Metro / Tier 2</option>
              </select>
            </div>
          </div>
          <div class={`verdict ${state.eligibility.status}`}>{state.eligibility.reason}</div>
        </div>
      </Show>

      <Show when={state.showSchedule}>
        <div class="panel-section">
          <h3 class="panel-title">Year-by-Year Repayment Schedule</h3>
          <div class="table-wrap">
            <table class="amort-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Opening Balance</th>
                  <th>Principal Paid</th>
                  <th>Interest Paid</th>
                  <th>Closing Balance</th>
                  <th>Loan Paid</th>
                </tr>
              </thead>
              <tbody>
                <For each={state.schedule}>
                  {(row) => (
                    <tr key={row.year}>
                      <td>Year {row.year}</td>
                      <td>{state.formatInr(row.openingBalance)}</td>
                      <td>{state.formatInr(row.principalPaid)}</td>
                      <td>{state.formatInr(row.interestPaid)}</td>
                      <td>{state.formatInr(row.closingBalance)}</td>
                      <td>
                        <span class="mini-bar">
                          <span class="mini-bar-fill" style={`width: ${row.paidPct}%`} />
                        </span>
                        {row.paidPct}%
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </Show>
    </section>
  );
}
