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

  const totalRows = prevAmounts.length + costs.length + (loanGiven?.length || 0);

  // Adaptive scale tiers so short & medium statements fill the full A4 page with large text, while heavy sheets stay on 1 page
  const scale =
    totalRows <= 6
      ? {
          cellFont: '25px',
          cellPad: '9px 10px',
          headerFont: '42px',
          metaFont: '24px',
          summaryFont: '27px',
          depositFont: '33px',
          summaryWidth: '520px',
          summaryPad: '14px 18px',
          onlineFont: '17px',
          sectionGap: '16px',
          sigMargin: '24px',
        }
      : totalRows <= 10
        ? {
            cellFont: '23px',
            cellPad: '7.5px 9px',
            headerFont: '38px',
            metaFont: '22px',
            summaryFont: '25px',
            depositFont: '30px',
            summaryWidth: '490px',
            summaryPad: '13px 16px',
            onlineFont: '16px',
            sectionGap: '14px',
            sigMargin: '20px',
          }
        : totalRows <= 14
          ? {
              cellFont: '21px',
              cellPad: '6px 8px',
              headerFont: '35px',
              metaFont: '20px',
              summaryFont: '23px',
              depositFont: '28px',
              summaryWidth: '460px',
              summaryPad: '12px 15px',
              onlineFont: '14.5px',
              sectionGap: '12px',
              sigMargin: '16px',
            }
          : totalRows <= 19
            ? {
                cellFont: '18px',
                cellPad: '4.5px 7px',
                headerFont: '31px',
                metaFont: '18px',
                summaryFont: '20px',
                depositFont: '24px',
                summaryWidth: '420px',
                summaryPad: '10px 14px',
                onlineFont: '13px',
                sectionGap: '10px',
                sigMargin: '14px',
              }
            : totalRows <= 26
              ? {
                  cellFont: '15px',
                  cellPad: '3px 5px',
                  headerFont: '27px',
                  metaFont: '16px',
                  summaryFont: '17.5px',
                  depositFont: '21px',
                  summaryWidth: '380px',
                  summaryPad: '8px 12px',
                  onlineFont: '11.5px',
                  sectionGap: '8px',
                  sigMargin: '10px',
                }
              : {
                  cellFont: '12.5px',
                  cellPad: '2px 4px',
                  headerFont: '23px',
                  metaFont: '14px',
                  summaryFont: '15px',
                  depositFont: '18px',
                  summaryWidth: '340px',
                  summaryPad: '6px 10px',
                  onlineFont: '10px',
                  sectionGap: '6px',
                  sigMargin: '8px',
                };

  const {
    cellFont,
    cellPad,
    headerFont,
    metaFont,
    summaryFont,
    depositFont,
    summaryWidth,
    summaryPad,
    onlineFont,
    sectionGap,
    sigMargin,
  } = scale;
  const isUltraCompact = totalRows > 19;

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
        lineHeight: 1.3,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {/* Header */}
      <div
        style={{
          textAlign: 'center',
          borderBottom: '3px solid #000',
          paddingBottom: isUltraCompact ? '4px' : '8px',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: headerFont,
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
          gap: '10px',
          marginTop: isUltraCompact ? '5px' : '8px',
          borderBottom: '2.5px solid #000',
          paddingBottom: isUltraCompact ? '5px' : '8px',
          fontSize: metaFont,
          fontWeight: '700',
          lineHeight: '1.4',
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
          marginTop: isUltraCompact ? '6px' : '10px',
          border: '2px solid #000',
        }}
      >
        <thead>
          <tr style={{ background: '#e5e7eb', color: '#000' }}>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', width: '48px', textAlign: 'center' }}>SL</th>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', width: '115px', textAlign: 'center' }}>Coach No</th>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', textAlign: 'left' }}>Description</th>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', width: '60px', textAlign: 'center' }}>Qty</th>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', width: '105px', textAlign: 'right' }}>Rate</th>
            <th style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '900', width: '120px', textAlign: 'right' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {/* Previous items */}
          {prevAmounts.map((p, idx) => (
            <tr key={`prev-${idx}`} style={{ background: '#f8fafc', pageBreakInside: 'avoid' }}>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800' }}>P</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800', color: '#333' }}>-</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '800' }}>{p.d || 'Previous Income'} (Prev)</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800' }}>1</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '800' }}>{Number(p.r).toFixed(2)}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '900' }}>{Number(p.r).toFixed(2)}</td>
            </tr>
          ))}

          {/* Cost items */}
          {costs.map((c, idx) => (
            <tr key={`cost-${idx}`} style={{ pageBreakInside: 'avoid' }}>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '700' }}>{idx + 1}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '900' }}>{c.coachNo || '-'}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '700' }}>
                {c.d || 'Cost Item'}
                {c.isOnline && (
                  <span style={{ fontSize: onlineFont, fontWeight: '600', marginLeft: '5px' }}>
                    (online)
                  </span>
                )}
              </td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '700' }}>{c.q}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '700' }}>{Number(c.r).toFixed(2)}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '900' }}>{(Number(c.q) * Number(c.r)).toFixed(2)}</td>
            </tr>
          ))}

          {/* Loan Given items */}
          {loanGiven?.map((l, idx) => (
            <tr key={`loan-${idx}`} style={{ background: '#fff1f2', pageBreakInside: 'avoid' }}>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800', color: '#be123c' }}>L</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800', color: '#333' }}>-</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, fontSize: cellFont, fontWeight: '800', color: '#9f1239' }}>{l.d || 'Loan Given'} (Loan)</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'center', fontSize: cellFont, fontWeight: '800' }}>1</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '800' }}>{Number(l.r).toFixed(2)}</td>
              <td style={{ border: '1.5px solid #000', padding: cellPad, textAlign: 'right', fontSize: cellFont, fontWeight: '900', color: '#be123c' }}>{Number(l.r).toFixed(2)}</td>
            </tr>
          ))}

          {costs.length === 0 && prevAmounts.length === 0 && (!loanGiven || loanGiven.length === 0) && (
            <tr>
              <td colSpan={6} style={{ border: '1.5px solid #000', padding: '12px', textAlign: 'center', fontSize: cellFont, fontWeight: '700' }}>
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
          marginTop: sectionGap,
          pageBreakInside: 'avoid',
        }}
      >
        {/* Calculation Box */}
        <div
          style={{
            width: summaryWidth,
            border: '2.5px solid #000',
            padding: summaryPad,
            fontWeight: '800',
            fontSize: summaryFont,
            lineHeight: 1.5,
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
              borderTop: '2px solid #000',
              color: '#000000',
              paddingTop: '3px',
              marginTop: '3px',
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
              borderTop: '2.5px solid #000',
              paddingTop: '5px',
              marginTop: '5px',
              fontSize: depositFont,
              fontWeight: '900',
              color: '#000000',
            }}
          >
            <span>TARGET DEPOSIT:</span>
            <span style={{ fontSize: depositFont, fontWeight: '900' }}>৳ {targetDeposit.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Signature section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-start',
          marginTop: sigMargin,
          paddingTop: '4px',
          fontSize: metaFont,
          fontWeight: '900',
          pageBreakInside: 'avoid',
        }}
      >
        <div style={{ textAlign: 'center', width: '170px', borderTop: '2px solid #000', paddingTop: '4px' }}>Prepared By</div>
      </div>
    </div>
  );
}
