import React from 'react';
import { formatINR } from '../../loan-math';
import type { AmortizationYear } from '../../loan-types';

interface AmortizationTableProps {
  rows: AmortizationYear[];
}

export const AmortizationTable: React.FC<AmortizationTableProps> = ({ rows }) => {
  return (
    <div className="panel-section">
      <h3 className="panel-title">Year-by-Year Repayment Schedule</h3>
      <div className="table-wrap">
        <table className="amort-table">
          <thead>
            <tr>
              <th>Year</th>
              <th>Opening Balance</th>
              <th>Principal Paid</th>
              <th>Interest Paid</th>
              <th>Closing Balance</th>
              <th>Loan Paid</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.year}>
                <td>Year {row.year}</td>
                <td>{formatINR(row.openingBalance)}</td>
                <td>{formatINR(row.principalPaid)}</td>
                <td>{formatINR(row.interestPaid)}</td>
                <td>{formatINR(row.closingBalance)}</td>
                <td>
                  <span className="mini-bar">
                    <span className="mini-bar-fill" style={{ width: `${row.paidPct}%` }} />
                  </span>
                  {row.paidPct}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
