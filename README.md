# Lit + Mitosis POC: Using React Components in Angular & Solid

Proof-of-concept harness comparing two **zero-host-config** ways to consume complex React components inside **Angular** (or **SolidJS**) apps:

1. **Approach A — Real React 19 wrapped in a Lit Web Component** (`packages/react-lit` → `<react-loan-calculator>`)
2. **Approach B — Mitosis JSX compiled to a native Lit Web Component** (`packages/ui` → `<mitosis-loan-calculator>`)

The reference component recreates the composite **Personal Loan Planner & EMI Calculator** from `https://www.bajajfinserv.in/personal-loan` (3 loan variants, synchronized sliders & INR inputs, live SVG donut chart, FOIR/CIBIL eligibility checker, and year-by-year amortization schedule).

See [`COMPARISON.md`](./COMPARISON.md) for measured bundle sizes, DX/maintainability trade-offs, and Angular/Solid usage snippets.

---

## Using This Repo on Your Work Laptop With Your Own React Component

This repo includes [`AGENTS.md`](./AGENTS.md) with step-by-step instructions for coding agents (OpenCode, Claude Code, Copilot, Cursor, etc.).

1. Clone this repo onto your work machine and run `npm install`.
2. Point your coding agent at your local/private React component with a prompt like:

   > Read `AGENTS.md` and follow it to replace the reference Bajaj loan calculator with my React component at `<path-or-private-package-name>`. Build both the Lit Web Component wrapper (`packages/react-lit`) and the Mitosis → Lit equivalent (`packages/ui`), wire them side-by-side into `apps/angular-demo` with zero Angular config changes, run `npm run build && npm run test:angular`, and compare bundle size, DX, maintainability, and performance.

---

## Repo Layout

```
lit-mitosis-poc/
├── AGENTS.md                       Step-by-step instructions for AI agents on your work laptop
├── COMPARISON.md                   Measured bundle sizes, DX/maintainability pros & cons, Solid/Angular snippets
├── packages/
│   ├── react-lit/                  @lit-mitosis-poc/react-lit
│   │   ├── src/react/              Real React 19 composite component
│   │   ├── src/loan-wc.ts          Explicit LitElement Shadow DOM wrapper (<react-loan-calculator>)
│   │   ├── src/loan-types.ts       Framework-agnostic public types (no React types leak to hosts)
│   │   └── dist/index.js           Self-contained ES bundle (354.29 kB / 91.41 kB gzip)
│   └── ui/                         @lit-mitosis-poc/ui
│       ├── src/components/         Mitosis (*.lite.tsx) source (<mitosis-loan-calculator>)
│       ├── generated/              Raw Mitosis Lit + Angular outputs (gitignored)
│       ├── dist/lit/index.js       Self-contained ES bundle (52.23 kB / 14.34 kB gzip)
│       └── mitosis.config.cjs      Mitosis config + Lit generator workaround plugin
└── apps/
    ├── angular-demo/               Angular 22 host (zero React/Lit/Mitosis deps) + live benchmark
    └── lit-demo/                   Framework-free Vite HTML playground
```

## Commands

```bash
npm install

# Build both web component packages + both demo apps
npm run build

# Run Angular app (side-by-side comparison + live browser benchmark)
npm run dev:angular

# Run standalone Vite playground
npm run dev:lit

# Run Angular Vitest suite (verifies Shadow DOM rendering & CustomEvent interop)
npm run test:angular
```
