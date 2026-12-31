import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
// Side-effect imports register both self-contained custom element libraries:
//   <react-loan-calculator>   (Real React 19 wrapped via createReactWebComponent + Lit Shadow DOM)
//   <mitosis-loan-calculator> (Mitosis JSX compiled directly to native Lit)
// Zero React, Lit, Mitosis, or JSX config needed in this Angular repo.
import '@lit-mitosis-poc/react-lit';
import '@lit-mitosis-poc/ui/lit';
import type {
  CalculatorTheme,
  LoanApplyPayload,
  LoanSummary,
  LoanVariant,
} from '@lit-mitosis-poc/react-lit';

export type ViewMode = 'side-by-side' | 'react-lit' | 'mitosis-lit' | 'benchmark';

export interface EventLogEntry {
  id: number;
  time: string;
  source: 'react-lit' | 'mitosis-lit';
  event: string;
  detail: string;
}

export interface BenchmarkResult {
  instances: number;
  reactMountMs: number;
  mitosisMountMs: number;
  reactUpdateMs: number;
  mitosisUpdateMs: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class App {
  protected readonly title = signal('Bajaj Finserv Personal Loan POC · React+Lit vs Mitosis');
  protected readonly viewMode = signal<ViewMode>('side-by-side');
  protected readonly theme = signal<CalculatorTheme>('light');

  // Host-controlled defaults pushed into both web components via standard Angular bindings
  protected readonly initialAmount = signal(500000);
  protected readonly initialRate = signal(11.5);
  protected readonly initialTenureMonths = signal(48);
  protected readonly initialVariant = signal<LoanVariant>('term');

  protected readonly lastApplication = signal<LoanApplyPayload | null>(null);
  protected readonly eventLog = signal<EventLogEntry[]>([]);
  protected readonly benchmarkRunning = signal(false);
  protected readonly benchmarkResults = signal<BenchmarkResult[]>([]);

  private nextLogId = 1;

  protected setViewMode(mode: ViewMode) {
    this.viewMode.set(mode);
  }

  protected toggleTheme() {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  protected applyPreset(amount: number, rate: number, tenureMonths: number, variant: LoanVariant) {
    this.initialAmount.set(amount);
    this.initialRate.set(rate);
    this.initialTenureMonths.set(tenureMonths);
    this.initialVariant.set(variant);
  }

  private pushLog(source: 'react-lit' | 'mitosis-lit', event: string, detail: unknown) {
    const entry: EventLogEntry = {
      id: this.nextLogId++,
      time: new Date().toLocaleTimeString(),
      source,
      event,
      detail: JSON.stringify(detail),
    };
    this.eventLog.update((prev) => [entry, ...prev].slice(0, 12));
  }

  protected onLoanApply(source: 'react-lit' | 'mitosis-lit', event: Event) {
    const payload = (event as CustomEvent<LoanApplyPayload>).detail;
    if (!payload) return;
    this.lastApplication.set(payload);
    this.pushLog(source, 'loan-apply', {
      variant: payload.summary.variant,
      principal: payload.summary.principal,
      emi: payload.summary.monthlyEmi,
      eligible: payload.eligibility?.status ?? 'not-checked',
    });
  }

  protected onEmiChange(source: 'react-lit' | 'mitosis-lit', event: Event) {
    const summary = (event as CustomEvent<LoanSummary>).detail;
    if (!summary) return;
    this.pushLog(source, 'emi-change', {
      variant: summary.variant,
      amount: summary.principal,
      rate: summary.interestRate,
      tenure: summary.tenureMonths,
      emi: summary.monthlyEmi,
    });
  }

  protected async runBenchmark(instances: number) {
    if (this.benchmarkRunning()) return;
    this.benchmarkRunning.set(true);
    try {
      const reactMetrics = await this.measureElements('react-loan-calculator', instances);
      const mitosisMetrics = await this.measureElements('mitosis-loan-calculator', instances);
      const result: BenchmarkResult = {
        instances,
        reactMountMs: Number(reactMetrics.mountMs.toFixed(2)),
        mitosisMountMs: Number(mitosisMetrics.mountMs.toFixed(2)),
        reactUpdateMs: Number(reactMetrics.updateMs.toFixed(2)),
        mitosisUpdateMs: Number(mitosisMetrics.updateMs.toFixed(2)),
      };
      this.benchmarkResults.update((prev) => [
        result,
        ...prev.filter((r) => r.instances !== instances),
      ]);
    } finally {
      this.benchmarkRunning.set(false);
    }
  }

  private async measureElements(
    tagName: string,
    instances: number,
  ): Promise<{ mountMs: number; updateMs: number }> {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:760px;visibility:hidden;';
    document.body.appendChild(host);

    const waitFrame = () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );

    const els: Array<HTMLElement & { theme: string; updateComplete?: Promise<boolean> }> = [];

    const mountStart = performance.now();
    for (let i = 0; i < instances; i++) {
      const el = document.createElement(tagName) as HTMLElement & {
        theme: string;
        updateComplete?: Promise<boolean>;
      };
      host.appendChild(el);
      els.push(el);
    }
    await Promise.all(els.map((e) => e.updateComplete));
    await waitFrame();
    const mountMs = performance.now() - mountStart;

    const iterations = 5;
    let totalUpdate = 0;
    for (let i = 0; i < iterations; i++) {
      const nextTheme = i % 2 === 0 ? 'dark' : 'light';
      const start = performance.now();
      for (const el of els) el.theme = nextTheme;
      await Promise.all(els.map((e) => e.updateComplete));
      await waitFrame();
      totalUpdate += performance.now() - start;
    }

    host.remove();
    return { mountMs, updateMs: totalUpdate / iterations };
  }
}
