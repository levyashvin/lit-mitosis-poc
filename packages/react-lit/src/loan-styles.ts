export const LOAN_CALCULATOR_CSS = `
:host {
  display: block;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  line-height: 1.45;
  box-sizing: border-box;
}

*, *::before, *::after {
  box-sizing: border-box;
}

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

.hero-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.hero-sub {
  margin: 3px 0 0;
  font-size: 12px;
  opacity: 0.85;
}

.hero-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  white-space: nowrap;
}

.variants {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 14px 20px;
  background: var(--bg-subtle);
  border-bottom: 1px solid var(--border);
}

@media (max-width: 600px) {
  .variants {
    grid-template-columns: 1fr;
  }
}

.variant-btn {
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1.5px solid var(--border);
  background: var(--bg-card);
  color: var(--text);
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.variant-btn:hover {
  border-color: var(--brand);
}

.variant-btn.active {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.variant-name {
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.variant-tag {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--cta);
  color: #ffffff;
}

.variant-desc {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 3px;
}

.body-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 20px;
  padding: 20px;
}

@media (max-width: 740px) {
  .body-grid {
    grid-template-columns: 1fr;
  }
}

.controls-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.slider-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.slider-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.slider-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}

.input-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  border-radius: 7px;
  padding: 4px 9px;
}

.input-pill span {
  font-size: 12px;
  font-weight: 700;
  color: var(--brand);
}

.num-input {
  width: 96px;
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  text-align: right;
  outline: none;
}

.num-input.short {
  width: 54px;
}

.range {
  width: 100%;
  accent-color: var(--brand);
  cursor: pointer;
}

.range-bounds {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
}

.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.chip {
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg);
  color: var(--text-muted);
  cursor: pointer;
  font-family: inherit;
}

.chip.active,
.chip:hover {
  border-color: var(--brand);
  color: var(--brand);
  background: var(--brand-soft);
}

.unit-toggle {
  display: inline-flex;
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.unit-btn {
  border: none;
  background: transparent;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
  color: var(--text-muted);
  cursor: pointer;
  font-family: inherit;
}

.unit-btn.active {
  background: var(--brand);
  color: #ffffff;
}

.summary-col {
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.emi-box {
  text-align: center;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.emi-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.emi-amount {
  font-size: 28px;
  font-weight: 800;
  color: var(--brand);
  letter-spacing: -0.02em;
  margin-top: 2px;
}

.hybrid-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
}

.hybrid-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px 8px;
  text-align: center;
}

.hybrid-card small {
  display: block;
  font-size: 10px;
  color: var(--text-muted);
}

.hybrid-card strong {
  font-size: 14px;
  color: var(--text);
}

.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.donut-legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  flex-shrink: 0;
}

.dot-principal {
  background: var(--brand);
}

.dot-interest {
  background: var(--cta);
}

.breakdown {
  display: grid;
  gap: 6px;
  font-size: 12px;
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breakdown-row.total {
  padding-top: 8px;
  border-top: 1px dashed var(--border-strong);
  font-size: 13px;
  font-weight: 700;
}

.cta-btn {
  width: 100%;
  padding: 11px 16px;
  border: none;
  border-radius: 8px;
  background: var(--cta);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease;
}

.cta-btn:hover {
  background: var(--cta-hover);
}

.secondary-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--border);
  background: var(--bg-subtle);
}

.toggle-btn {
  padding: 7px 12px;
  border-radius: 7px;
  border: 1px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
}

.toggle-btn.active {
  border-color: var(--brand);
  color: var(--brand);
  background: var(--brand-soft);
}

.panel-section {
  padding: 16px 20px;
  border-top: 1px solid var(--border);
}

.panel-title {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
}

.elig-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.field-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.field-input,
.field-select {
  width: 100%;
  padding: 7px 9px;
  border-radius: 7px;
  border: 1px solid var(--border-strong);
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  font-family: inherit;
}

.verdict {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
}

.verdict.eligible {
  background: var(--success-soft);
  color: var(--success);
}

.verdict.borderline {
  background: var(--warn-soft);
  color: var(--warn);
}

.verdict.ineligible {
  background: var(--danger-soft);
  color: var(--danger);
}

.table-wrap {
  overflow-x: auto;
}

.amort-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.amort-table th,
.amort-table td {
  padding: 8px 10px;
  text-align: right;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.amort-table th:first-child,
.amort-table td:first-child {
  text-align: left;
}

.amort-table th {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--text-muted);
  background: var(--bg-subtle);
}

.mini-bar {
  display: inline-block;
  width: 48px;
  height: 6px;
  background: var(--border);
  border-radius: 999px;
  overflow: hidden;
  vertical-align: middle;
  margin-right: 5px;
}

.mini-bar-fill {
  display: block;
  height: 100%;
  background: var(--brand);
}
`;
