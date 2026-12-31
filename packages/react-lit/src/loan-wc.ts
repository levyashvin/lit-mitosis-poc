import { LitElement, html, unsafeCSS } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { LOAN_CALCULATOR_CSS } from './loan-styles';
import type {
  CalculatorTheme,
  EligibilityResult,
  LoanApplyPayload,
  LoanSummary,
  LoanVariant,
} from './loan-types';
import { PersonalLoanCalculator } from './react/loan-calculator/PersonalLoanCalculator';

/**
 * Direct Lit Web Component wrapper around the React 19 <PersonalLoanCalculator>.
 *
 * Isolation guarantees for Angular / Solid hosts:
 * - Shadow DOM encapsulates all styles (no CSS bleed in either direction).
 * - React 19 & ReactDOM live entirely inside this bundle; host apps need zero React config.
 * - Standard DOM properties & bubbling/composed CustomEvents bridge data both ways.
 */
@customElement('react-loan-calculator')
export class ReactLoanCalculatorElement extends LitElement {
  static override styles = unsafeCSS(LOAN_CALCULATOR_CSS);

  @property({ type: String })
  heading = 'Bajaj Finserv Personal Loan Planner';

  @property({ type: Number, attribute: 'initial-amount' })
  initialAmount = 500000;

  @property({ type: Number, attribute: 'initial-rate' })
  initialRate = 11.5;

  @property({ type: Number, attribute: 'initial-tenure-months' })
  initialTenureMonths = 48;

  @property({ type: String, attribute: 'initial-variant' })
  initialVariant: LoanVariant = 'term';

  @property({ type: String })
  theme: CalculatorTheme = 'light';

  private reactRoot: Root | null = null;
  private mountContainer: HTMLDivElement | null = null;

  private emit<T>(eventName: string, detail: T) {
    this.dispatchEvent(
      new CustomEvent<T>(eventName, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderReactTree() {
    if (!this.reactRoot) return;
    this.reactRoot.render(
      React.createElement(PersonalLoanCalculator, {
        heading: this.heading,
        initialAmount: this.initialAmount,
        initialRate: this.initialRate,
        initialTenureMonths: this.initialTenureMonths,
        initialVariant: this.initialVariant,
        theme: this.theme,
        onEmiChange: (summary: LoanSummary) => this.emit('emi-change', summary),
        onLoanApply: (payload: LoanApplyPayload) => this.emit('loan-apply', payload),
        onEligibilityCheck: (result: EligibilityResult) =>
          this.emit('eligibility-check', result),
      }),
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.mountContainer && !this.reactRoot) {
      this.reactRoot = createRoot(this.mountContainer);
      this.renderReactTree();
    }
  }

  override firstUpdated(): void {
    this.mountContainer = this.renderRoot.querySelector('#react-mount');
    if (this.mountContainer && !this.reactRoot) {
      this.reactRoot = createRoot(this.mountContainer);
      this.renderReactTree();
    }
  }

  override updated(): void {
    this.renderReactTree();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.reactRoot) {
      const root = this.reactRoot;
      this.reactRoot = null;
      queueMicrotask(() => root.unmount());
    }
  }

  override render() {
    return html`<div id="react-mount"></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'react-loan-calculator': ReactLoanCalculatorElement;
  }
}
