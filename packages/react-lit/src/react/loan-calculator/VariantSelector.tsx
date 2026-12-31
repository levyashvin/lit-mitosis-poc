import React from 'react';
import type { LoanVariant } from '../../loan-types';

interface VariantSelectorProps {
  variant: LoanVariant;
  onChange: (variant: LoanVariant) => void;
}

const VARIANTS: Array<{
  id: LoanVariant;
  name: string;
  tag?: string;
  desc: string;
}> = [
  {
    id: 'term',
    name: 'Term Loan',
    desc: 'Fixed monthly EMI across the full tenure.',
  },
  {
    id: 'flexi-term',
    name: 'Flexi Term Loan',
    desc: 'Withdraw & prepay freely; interest only on utilized amount.',
  },
  {
    id: 'flexi-hybrid',
    name: 'Flexi Hybrid',
    tag: '45% Lower EMI',
    desc: 'Pay interest-only EMIs during initial tenure.',
  },
];

export const VariantSelector: React.FC<VariantSelectorProps> = ({ variant, onChange }) => {
  return (
    <div className="variants" role="tablist" aria-label="Personal loan variants">
      {VARIANTS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={variant === item.id}
          className={`variant-btn ${variant === item.id ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          <div className="variant-name">
            <span>{item.name}</span>
            {item.tag && <span className="variant-tag">{item.tag}</span>}
          </div>
          <div className="variant-desc">{item.desc}</div>
        </button>
      ))}
    </div>
  );
};
