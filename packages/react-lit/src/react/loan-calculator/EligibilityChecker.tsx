import React from 'react';
import type { EligibilityInput, EligibilityResult } from '../../loan-types';

interface EligibilityCheckerProps {
  input: EligibilityInput;
  result: EligibilityResult;
  onChange: (next: EligibilityInput) => void;
}

export const EligibilityChecker: React.FC<EligibilityCheckerProps> = ({
  input,
  result,
  onChange,
}) => {
  return (
    <div className="panel-section">
      <h3 className="panel-title">Instant Eligibility Quick-Check (FOIR &amp; CIBIL)</h3>
      <div className="elig-grid">
        <div>
          <label className="field-label">Net Monthly Salary (₹)</label>
          <input
            className="field-input"
            type="number"
            min={15000}
            max={1000000}
            step={5000}
            value={input.monthlyIncome}
            onChange={(e) =>
              onChange({ ...input, monthlyIncome: Math.max(0, Number(e.target.value) || 0) })
            }
          />
        </div>

        <div>
          <label className="field-label">Existing Monthly EMIs (₹)</label>
          <input
            className="field-input"
            type="number"
            min={0}
            max={500000}
            step={1000}
            value={input.existingEmis}
            onChange={(e) =>
              onChange({ ...input, existingEmis: Math.max(0, Number(e.target.value) || 0) })
            }
          />
        </div>

        <div>
          <label className="field-label">CIBIL Score ({input.cibilScore})</label>
          <input
            className="range"
            type="range"
            min={550}
            max={900}
            step={10}
            value={input.cibilScore}
            onChange={(e) => onChange({ ...input, cibilScore: Number(e.target.value) })}
          />
        </div>

        <div>
          <label className="field-label">City Tier</label>
          <select
            className="field-select"
            value={input.cityTier}
            onChange={(e) =>
              onChange({ ...input, cityTier: e.target.value as 'metro' | 'non-metro' })
            }
          >
            <option value="metro">Metro (Delhi, Mumbai, BLR...)</option>
            <option value="non-metro">Non-Metro / Tier 2</option>
          </select>
        </div>
      </div>

      <div className={`verdict ${result.status}`}>{result.reason}</div>
    </div>
  );
};
