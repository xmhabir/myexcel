'use client';

import React from 'react';

interface PrintSheetProps {
  sheetDate: string;
  manager: string;
  fullName?: string;
  username?: string;
  location: string;
  shift: string;
  sales: number;
  prevAmounts: Array<{ d: string; r: number }>;
  costs: Array<{ coachNo?: string; d: string; q: number; r: number; isOnline?: boolean }>;
  loanGiven?: Array<{ d: string; r: number }>;
  noteData: Record<string, number>;
  printTime: string;
  mainCash?: number;
}

export default function PrintSheet({
  sheetDate,
  manager,
  fullName,
  username,
  location,
  shift,
  sales,
  prevAmounts,
  costs,
  loanGiven = [],
  noteData,
  printTime,
  mainCash,
}: PrintSheetProps) {
  let totalPrev = 0;
  prevAmounts.forEach((p) => {
    totalPrev += Number(p.r) || 0;
  });

  let totalCost = 0;
  let giveLoanTotal = 0;

  costs.forEach((c) => {
    const rowAmt = (Number(c.q) || 0) * (Number(c.r) || 0);
    totalCost += rowAmt;
  });

  if (loanGiven && loanGiven.length > 0) {
    loanGiven.forEach((l) => {
      giveLoanTotal += Number(l.r) || 0;
    });
  } else {
    // legacy fallback: look for loan keywords in costs
    costs.forEach((c) => {
      const rowAmt = (Number(c.q) || 0) * (Number(c.r) || 0);
      const desc = (c.d || '').trim().toLowerCase();
      if (desc.includes('give loan') || desc.includes('loan')) {
        giveLoanTotal += rowAmt;
      }
    });
  }

  // Main Cash Statement Calculations
  const useable = sales + totalPrev;
  const targetDeposit = useable - totalCost - giveLoanTotal;

  const formattedDate = sheetDate
    ? sheetDate.split('-').reverse().join('/')
    : new Date().toLocaleDateString('en-GB');

  const displayFullName =
    (fullName && fullName !== 'System Administrator' ? fullName : null) ||
    (manager && manager !== 'System Administrator' ? manager : null) ||
    'Murad Hossain Abir';

  return (
    <div
      id="printArea"
      style={{
        background: '#ffffff',
        color: '#000000',
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif",
        lineHeight: 1.4,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {/* Header */}
      <div
        style={{
          textAlign: 'center',
          borderBottom: '3.5px solid #000',
          paddingBottom: '12px',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: '38px',
            letterSpacing: '2px',
            fontWeight: '900',
            textTransform: 'uppercase',
          }}
        >
          Cash Statement
        </h1>
      </div>

      {/* Metadata */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '12px',
          borderBottom: '3px solid #000',
          paddingBottom: '10px',
          fontSize: '22px',
          fontWeight: '700',
          lineHeight: '1.6',
        }}
      >
        <div><span style={{ fontWeight: '900' }}>Full Name:</span> {displayFullName}</div>
        <div><span style={{ fontWeight: '900' }}>Shift:</span> {shift || 'Morning'}</div>
        <div><span style={{ fontWeight: '900' }}>Date:</span> {formattedDate}</div>
      </div>

      {/* Table */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginTop: '14px',
          border: '2.5px solid #000',
        }}
      >
        <thead>
          <tr style={{ background: '#e5e7eb', color: '#000' }}>
            <th style={{ border: '2px solid #000', padding: '10px 6px', fontSize: '22px', fontWeight: '900', width: '55px', textAlign: 'center' }}>SL</th>
            <th style={{ border: '2px solid #000', padding: '10px 8px', fontSize: '22px', fontWeight: '900', width: '130px', textAlign: 'center' }}>Coach No</th>
            <th style={{ border: '2px solid #000', padding: '10px 10px', fontSize: '22px', fontWeight: '900', textAlign: 'left' }}>Description</th>
            <th style={{ border: '2px solid #000', padding: '10px 8px', fontSize: '22px', fontWeight: '900', width: '75px', textAlign: 'center' }}>Qty</th>
            <th style={{ border: '2px solid #000', padding: '10px 10px', fontSize: '22px', fontWeight: '900', width: '120px', textAlign: 'right' }}>Rate</th>
            <th style={{ border: '2px solid #000', padding: '10px 10px', fontSize: '22px', fontWeight: '900', width: '140px', textAlign: 'right' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {/* Previous items */}
          {prevAmounts.map((p, idx) => (
            <tr key={`prev-${idx}`} style={{ background: '#f8fafc', pageBreakInside: 'avoid' }}>
              <td style={{ border: '2px solid #000', padding: '8px 6px', textAlign: 'center', fontSize: '22px', fontWeight: '800' }}>P</td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '800', color: '#333' }}>-</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', fontSize: '22px', fontWeight: '800' }}>{p.d || 'Previous Income'} (Prev)</td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '800' }}>1</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '800' }}>{Number(p.r).toFixed(2)}</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '900' }}>{Number(p.r).toFixed(2)}</td>
            </tr>
          ))}

          {/* Cost items */}
          {costs.map((c, idx) => (
            <tr key={`cost-${idx}`} style={{ pageBreakInside: 'avoid' }}>
              <td style={{ border: '2px solid #000', padding: '8px 6px', textAlign: 'center', fontSize: '22px', fontWeight: '700' }}>{idx + 1}</td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '900' }}>{c.coachNo || '-'}</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', fontSize: '22px', fontWeight: '700' }}>
                {c.d || 'Cost Item'}
                {c.isOnline && (
                  <span style={{ fontSize: '15px', fontWeight: '600', marginLeft: '6px' }}>
                    (online)
                  </span>
                )}
              </td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '700' }}>{c.q}</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '700' }}>{Number(c.r).toFixed(2)}</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '900' }}>{(Number(c.q) * Number(c.r)).toFixed(2)}</td>
            </tr>
          ))}

          {/* Loan Given items */}
          {loanGiven?.map((l, idx) => (
            <tr key={`loan-${idx}`} style={{ background: '#fff1f2', pageBreakInside: 'avoid' }}>
              <td style={{ border: '2px solid #000', padding: '8px 6px', textAlign: 'center', fontSize: '22px', fontWeight: '800', color: '#be123c' }}>L</td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '800', color: '#333' }}>-</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', fontSize: '22px', fontWeight: '800', color: '#9f1239' }}>{l.d || 'Loan Given'} (Loan)</td>
              <td style={{ border: '2px solid #000', padding: '8px 8px', textAlign: 'center', fontSize: '22px', fontWeight: '800' }}>1</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '800' }}>{Number(l.r).toFixed(2)}</td>
              <td style={{ border: '2px solid #000', padding: '8px 10px', textAlign: 'right', fontSize: '22px', fontWeight: '900', color: '#be123c' }}>{Number(l.r).toFixed(2)}</td>
            </tr>
          ))}

          {costs.length === 0 && prevAmounts.length === 0 && (!loanGiven || loanGiven.length === 0) && (
            <tr>
              <td colSpan={6} style={{ border: '2px solid #000', padding: '16px', textAlign: 'center', fontSize: '22px', fontWeight: '700' }}>
                No expense items recorded for this sheet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Summary Section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: '16px',
          pageBreakInside: 'avoid',
        }}
      >
        {/* Calculation Box */}
        <div
          style={{
            width: '500px',
            border: '3.5px solid #000',
            padding: '14px 18px',
            fontWeight: '800',
            fontSize: '24px',
            lineHeight: 1.75,
            background: '#fafafa',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Today Sales:</span>
            <span style={{ fontWeight: '900' }}>৳ {sales.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Total Previous:</span>
            <span style={{ fontWeight: '900' }}>৳ {totalPrev.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '2.5px solid #000',
              color: '#000000',
              paddingTop: '5px',
              marginTop: '4px',
              fontWeight: '900',
            }}
          >
            <span>Useable Amount:</span>
            <span>৳ {useable.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Today Total Cost:</span>
            <span style={{ fontWeight: '900' }}>৳ {totalCost.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Give Loan:</span>
            <span style={{ fontWeight: '900' }}>৳ {giveLoanTotal.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '3.5px solid #000',
              paddingTop: '8px',
              marginTop: '8px',
              fontSize: '28px',
              fontWeight: '900',
              color: '#000000',
            }}
          >
            <span>TARGET DEPOSIT:</span>
            <span style={{ fontSize: '30px', fontWeight: '900' }}>৳ {targetDeposit.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Signature section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-start',
          marginTop: '25px',
          paddingTop: '6px',
          fontSize: '22px',
          fontWeight: '900',
          pageBreakInside: 'avoid',
        }}
      >
        <div style={{ textAlign: 'center', width: '200px', borderTop: '3px solid #000', paddingTop: '6px' }}>Prepared By</div>
      </div>
    </div>
  );
}
