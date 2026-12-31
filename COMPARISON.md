# React in Angular & Solid: Lit Wrapper vs Mitosis

This POC recreates the composite **Personal Loan Planner & EMI Calculator** from `https://www.bajajfinserv.in/personal-loan`:
- **3 Loan Variants**: Term Loan, Flexi Term Loan (with credit-line utilization % slider), and Flexi Hybrid Term Loan (interest-only initial tenure with split Initial vs Subsequent EMI)
- **Synchronized Sliders + INR Numeric Inputs**: Loan amount (`₹40K–₹55L` + quick presets), Interest rate (`10%–31%`), Tenure (`12–96 mo` with `Mo/Yr` toggle)
- **Live SVG Donut Chart & Breakdown**: Monthly EMI, Principal vs Interest %, Processing Fee (incl. GST), Total Payable
- **Inline Eligibility Quick-Check**: Net salary, existing EMIs, CIBIL score (`550–900`), city tier → FOIR & max eligible loan verdict
- **Collapsible Year-by-Year Amortization Table**: Opening balance, principal paid, interest paid, closing balance, % paid progress bar

Both implementations compile to **100% isolated, Shadow-DOM-encapsulated ES module Web Components** so host **Angular** or **SolidJS** apps require **zero React, Lit, Mitosis, or bundler config changes**.

---

## 1. Measured Bundle Sizes (From This Repo)

| Approach | Self-contained Bundle (Raw) | Self-contained Bundle (Gzip) | Build Time |
| --- | --- | --- | --- |
| **React 19 + Lit Wrapper** (`packages/react-lit/dist/index.js`) | `354.29 kB` | `91.41 kB` | `~100 ms` |
| **Mitosis → Lit** (`packages/ui/dist/lit/index.js`) | **`52.23 kB`** (6.8× smaller) | **`14.34 kB`** (6.4× smaller) | `~35 ms` + Mitosis CLI |

> **Amortization note for private React libraries:** React 19 + ReactDOM accounts for `~77 kB` gzip of the `91.41 kB` bundle. When multiple enterprise React widgets are exported from a single shared custom-elements bundle, that runtime cost is paid **once** — each additional complex widget adds only `~6–7.5 kB` gzip in both approaches.

---

## 2. Host Integration (Zero Build Changes)

### Angular (`apps/angular-demo`)
No `react`, `lit`, `mitosis`, or JSX config in `package.json`, `tsconfig.json`, or `angular.json`:
```ts
import '@lit-mitosis-poc/react-lit'; // or load dist/index.js via <script type="module">
```
```html
<react-loan-calculator
  [initialAmount]="initialAmount()"
  [theme]="theme()"
  (loan-apply)="onLoanApply('react-lit', $event)"
></react-loan-calculator>
```

### SolidJS
SolidJS supports Custom Elements natively (`prop:` for JS properties, `on:` for CustomEvents):
```tsx
import '@lit-mitosis-poc/react-lit';

export function LoanPage() {
  return (
    <react-loan-calculator
      prop:initialAmount={500000}
      prop:theme="light"
      on:loan-apply={(e: CustomEvent) => console.log(e.detail)}
    />
  );
}
```

---

## 3. Pros & Cons Comparison

### React + Lit Web Component Wrapper (`packages/react-lit`)
- **Pros**:
  - **Zero rewrites**: Directly wraps existing components from your private React registry (hooks, context, 3rd-party React npm packages).
  - **High DX & Maintainability**: Teams stay in real React 19 with standard TypeScript, tests, and React DevTools; the Lit wrapper (`packages/react-lit/src/loan-wc.ts`) is ~100 lines of straightforward boilerplate.
  - **Complete host isolation**: Shadow DOM encapsulates styles; Angular and Solid repos need zero React/JSX setup.
- **Cons / Watch-outs**:
  - Ships React + ReactDOM (`~77 kB` gzip one-time overhead when bundled together).
  - React components using `createPortal(..., document.body)` escape Shadow DOM styling unless configured to portal into a container inside `this.renderRoot`.

### Mitosis → Lit (`packages/ui`)
- **Pros**:
  - **Smallest bundle**: `14.34 kB` gzip total with zero React runtime.
  - **Native Lit performance**: No Virtual DOM overhead; fast initial mount and low memory footprint.
- **Cons**:
  - **Cannot reuse your private React component library**: Every component must be rewritten in Mitosis's restricted `*.lite.tsx` JSX subset.
  - **Compiler bugs in `@builder.io/mitosis@0.14.4`**: Required a custom AST/post-process plugin (`packages/ui/mitosis.config.cjs`) to fix stripped static `class` attributes, broken dynamic `class={}` syntax, missing `super.connectedCallback()` / `super.disconnectedCallback()`, and `.style` object bindings.
  - **Maintainability**: Debugging requires tracing generated Lit output back through Mitosis compiler transforms. If you want a zero-React Web Component for a new lightweight widget, writing it directly in **Lit** is cleaner than going through Mitosis.
