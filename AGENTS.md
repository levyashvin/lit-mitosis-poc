# Agent Instructions: Recreating a Local React Component in Lit & Mitosis for Angular/Solid

This repository is a reusable POC harness for comparing two isolated ways to consume a React component inside **Angular** (or **SolidJS**) apps with **zero build/config changes on the host app side**:

1. **Approach A — React wrapped in a Lit Web Component (`packages/react-lit`)**: Keeps the real React component (and any private React library dependencies) intact, mounts it inside a `LitElement` Shadow Root, and ships a self-contained ES bundle (`dist/index.js`).
2. **Approach B — Mitosis JSX compiled to native Lit (`packages/ui`)**: Re-authors the component in Mitosis (`*.lite.tsx`) and compiles it to a native Lit Web Component (`dist/lit/index.js`) with zero React runtime.

The existing **Bajaj Finserv Personal Loan Planner** (`<react-loan-calculator>` and `<mitosis-loan-calculator>`) is the reference implementation. Follow the exact same structure when the user provides a local or private-registry React component.

---

## Step-by-Step Workflow When Given a Local React Component

When the user points you to a local React component (file path or private npm package), execute these steps in order:

### 1. Inspect the Source React Component
- Identify all **input props** (primitives vs objects/arrays vs callbacks).
- Identify all **callbacks / events** (e.g., `onSubmit`, `onChange`, `onSelect`).
- Identify all **styles** (CSS files, CSS Modules, Tailwind, CSS-in-JS) and any **portals** (`createPortal`) or **context providers** (theme, router, query client, store) required at runtime.

### 2. Build Approach A: Lit Web Component Wrapper (`packages/react-lit`)
Reference: `packages/react-lit/src/loan-wc.ts` and `packages/react-lit/src/loan-types.ts`.

1. **Types (`src/<name>-types.ts`)**:
   - Export **framework-agnostic** TypeScript interfaces for props, payloads, and the custom element (`HTMLElement` extension).
   - **Critical**: Do NOT import `react` or `.tsx` files in the public types file referenced by `package.json#exports["."].types` — otherwise Angular/Lit hosts will transitively type-check React JSX and fail.
2. **Lit Wrapper (`src/<name>-wc.ts`)**:
   - Create a `@customElement('<kebab-tag-name>')` class extending `LitElement`.
   - Encapsulate component CSS via `static override styles = unsafeCSS(cssString)` (import CSS with `?inline` if importing from a `.css` file or private package).
   - Declare `@property(...)` for every React input prop (`attribute: false` for objects/arrays).
   - Mount React with `createRoot(mountContainer)` in `firstUpdated()`, re-render on `updated()`, and unmount via `queueMicrotask(() => root.unmount())` in `disconnectedCallback()`.
   - Bridge every React callback prop to a bubbling, composed `CustomEvent`:
     ```ts
     this.dispatchEvent(new CustomEvent('my-event', { detail, bubbles: true, composed: true }));
     ```
   - If the React component uses `createPortal` (modals/popovers/tooltips), pass a container ref pointing inside `this.renderRoot` so portaled UI stays styled inside Shadow DOM.
3. **Export & Build**:
   - Export from `packages/react-lit/src/index.ts` and `packages/react-lit/package.json#exports`.
   - Keep `packages/react-lit/vite.config.ts` bundling React + ReactDOM + Lit (`external: []`, `define: { 'process.env.NODE_ENV': '"production"' }`) so host apps stay 100% isolated.
   - Run `npm run build -w @lit-mitosis-poc/react-lit` and record the raw + gzipped bundle size.

### 3. Build Approach B: Mitosis → Lit (`packages/ui`)
Reference: `packages/ui/src/components/mitosis-loan-calculator.lite.tsx` and `packages/ui/mitosis.config.cjs`.

1. **Author `packages/ui/src/components/<name>.lite.tsx`**:
   - Use `@builder.io/mitosis` primitives: `useStore`, `useStyle`, `useRef`, `Show`, `For`, `onMount`, `onUnMount`.
   - Move pure business logic / calculations into plain `.ts` helper files under `packages/ui/src/` (Mitosis copies regular `.ts` files to each target).
   - Dispatch `CustomEvent`s via `rootRef.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))`.
   - **Important Mitosis 0.14 Lit-generator rules** (workarounds already configured in `packages/ui/mitosis.config.cjs`):
     - Always use string `style` expressions (`style={\`width: ${x}%\`}`), NOT object styles (`style={{ width: ... }}`).
     - Static `class="..."` and dynamic `class={...}` work because `litWorkaroundsPlugin` in `packages/ui/mitosis.config.cjs` patches Mitosis's broken `collect-class-string.js`.
     - If using `onMount` / `onUnMount` with `window` listeners, store a bound arrow function in `state` so `this` is preserved.
2. **Export & Build**:
   - Export from `packages/ui/src/index.ts`.
   - Run `npm run build -w @lit-mitosis-poc/ui` and record the raw + gzipped bundle size.
   - Inspect `packages/ui/generated/lit/src/components/<name>.ts` to verify no broken JSX or missing `this.` prefixes leaked into the Lit template.

### 4. Wire Both Into Angular (`apps/angular-demo`) — Zero Host Config Changes
Reference: `apps/angular-demo/src/app/app.ts`, `app.html`, `app.spec.ts`.

- **Do NOT** add `react`, `react-dom`, `lit`, or `@builder.io/mitosis` to `apps/angular-demo/package.json`.
- **Do NOT** modify `angular.json` or Angular's `tsconfig*.json`.
- Import both self-contained bundles (`import '@lit-mitosis-poc/react-lit';` and `import '@lit-mitosis-poc/ui/lit';`) in `app.ts` with `schemas: [CUSTOM_ELEMENTS_SCHEMA]`.
- Render both custom elements side-by-side with identical `[prop]` and `(event)` bindings.
- Update the live benchmark in `app.ts` to measure mount & prop-update times for both new custom elements.
- Add Vitest tests in `apps/angular-demo/src/app/app.spec.ts` verifying:
  1. Both custom elements are registered in `customElements`.
  2. Both render expected DOM inside `shadowRoot`.
  3. Interacting inside each `shadowRoot` emits a real `CustomEvent` captured by Angular.

### 5. Verify & Report Comparison
Run:
```bash
npm run build && npm run test:angular
```
Report to the user:
- Exact raw & gzipped bundle sizes of both `dist/` outputs.
- Any React features/libraries that were trivial in React+Lit vs hard/impossible to recreate in Mitosis.
- Maintainability, DX, and performance trade-offs specific to their enterprise component.
