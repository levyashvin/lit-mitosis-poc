# Lit + Mitosis POC

Proof of concept for authoring components once in Mitosis (React-style JSX) and
consuming them inside Angular repositories as **Lit web components**.

## Why

- Write components in a React-like syntax (familiar to React devs).
- Compile the same source to:
  - **Lit** custom elements (`<my-greeting>`) that drop into any Angular template.
  - **Angular** standalone components, for comparison or direct use.
- Angular hosts the compiled Lit bundle, so no React runtime ships to the app.

## Repo layout

```
lit-mitosis-poc/
├── packages/
│   └── ui/                        @lit-mitosis-poc/ui
│       ├── src/                   Mitosis source (edit here)
│       │   ├── components/greeting.lite.tsx
│       │   └── index.ts           barrel copied to each target
│       ├── generated/             raw Mitosis output (gitignored)
│       │   ├── lit/src/...        Lit source
│       │   └── angular/src/...    Angular source
│       ├── dist/lit/index.js      bundled JS consumed by host apps
│       ├── mitosis.config.cjs     targets: lit, angular
│       └── vite.config.ts         bundles generated Lit -> dist/lit
└── apps/
    ├── lit-demo/                  Vite playground for the Lit output
    └── angular-demo/              Angular app consuming the Lit output
```

## Commands

```bash
npm install

# Rebuild Mitosis output + Lit bundle
npm run build:ui

# Lit playground (Vite)
npm run dev:lit

# Angular app (ng serve)
npm run dev:angular

# Everything
npm run build
```

## How the Angular app consumes Lit

1. `packages/ui` compiles `*.lite.tsx` to Lit (`generated/lit`), then bundles the
   Lit entry to `dist/lit/index.js` (Lit stays external).
2. `apps/angular-demo` imports `@lit-mitosis-poc/ui/lit` once (registering the
   custom elements) and adds `CUSTOM_ELEMENTS_SCHEMA` to its component so
   templates can use `<my-greeting name="...">`.
3. Angular passes data via attributes/properties and listens to CustomEvents
   where needed.

## Build notes / gotchas handled in `packages/ui/vite.config.ts`

- Mitosis' Lit generator imports `lit/decorators`; Lit's exports map requires
  `lit/decorators.js`, so the specifier is rewritten during bundling.
- Generated Lit uses legacy field decorators (`@property`, `@state`). Vite 8's
  Oxc transform is configured with `decorator.legacy` and
  `useDefineForClassFields: false` semantics so Lit's accessors are not shadowed
  by class fields.

## Status

Scaffold only. One tiny `Greeting` component proves the full pipeline:
Mitosis source -> generated Lit + Angular -> bundled Lit -> rendered in both a
Vite playground and an Angular app.

Next steps: build out "decently complex" components (nested components, state,
effects, context/DI, forms, events, slots, styling) and cover Angular
interop patterns (property binding, event binding, change detection, SSR).
