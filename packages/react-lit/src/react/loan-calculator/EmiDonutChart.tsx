import React from 'react';

interface EmiDonutChartProps {
  principalPct: number;
  interestPct: number;
}

export const EmiDonutChart: React.FC<EmiDonutChartProps> = ({ principalPct, interestPct }) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = (principalPct / 100) * circumference;

  return (
    <div className="donut-wrap">
      <svg width="96" height="96" viewBox="0 0 96 96" aria-label="Principal vs Interest breakdown">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="var(--cta)"
          strokeWidth="12"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="12"
          strokeDasharray={`${principalStroke} ${circumference}`}
          transform="rotate(-90 48 48)"
        />
        <text
          x="48"
          y="46"
          textAnchor="middle"
          fill="var(--text)"
          fontSize="13"
          fontWeight="700"
        >
          {principalPct}%
        </text>
        <text x="48" y="59" textAnchor="middle" fill="var(--text-muted)" fontSize="9">
          Principal
        </text>
      </svg>

      <div className="donut-legend">
        <div className="legend-item">
          <span className="dot dot-principal" />
          <span>Principal ({principalPct}%)</span>
        </div>
        <div className="legend-item">
          <span className="dot dot-interest" />
          <span>Interest ({interestPct}%)</span>
        </div>
      </div>
    </div>
  );
};
