'use client';

import React from 'react';

interface PrintSheetProps {
  sheetDate: string;
  manager: string;
  location: string;
  shift: string;
  sales: number;
  prevAmounts: Array<{ d: string; r: number }>;
  costs: Array<{ coachNo?: string; d: string; q: number; r: number }>;
  noteData: Record<string, number>;
  printTime: string;
  mainCash?: number;
}

export default function PrintSheet({
  sheetDate,
  manager,
  location,
  shift,
  sales,
  prevAmounts,
  costs,
  noteData,
  printTime,
  mainCash,
}: PrintSheetProps) {
  const notes = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

  let totalPrev = 0;
  prevAmounts.forEach((p) => {
    totalPrev += Number(p.r) || 0;
  });

  let totalCost = 0;
  costs.forEach((c) => {
    totalCost += (Number(c.q) || 0) * (Number(c.r) || 0);
  });

  // Desk Note Calculator total (kept independent as a calculator)
  let noteCalcTotal = 0;
  notes.forEach((n) => {
    noteCalcTotal += (Number(noteData[n]) || 0) * n;
  });

  // Main Cash Statement Calculations
  const useable = sales + totalPrev;
  const targetDeposit = useable - totalCost;

  const formattedDate = sheetDate
    ? sheetDate.split('-').reverse().join('/')
    : new Date().toLocaleDateString('en-GB');

  return (
    <div id="printArea" style={{ background: '#fff', color: '#000', fontFamily: 'serif' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2.5px solid #000',
          paddingBottom: '6px',
        }}
      >
        <div style={{ width: '60px', height: '60px', border: '1px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '10px' }}>
          KARIM
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '20px', letterSpacing: '1px', fontWeight: '900' }}>
            KARIM GROUP
          </h1>
          <h2 style={{ margin: '2px 0', fontSize: '14px', fontWeight: '700' }}>
            Transport Division
          </h2>
          <div style={{ textDecoration: 'underline', fontSize: '12px', fontWeight: 'bold' }}>
            Daily Cash Statement
          </div>
        </div>
        <div style={{ width: '60px', height: '60px', border: '1px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '10px' }}>
          ERP
        </div>
      </div>

      {/* Metadata */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '6px',
          borderBottom: '1.5px solid #000',
          paddingBottom: '4px',
          fontSize: '11px',
          fontWeight: 'bold',
        }}
      >
        <div>
          <div>DATE: {formattedDate}</div>
          <div>Staff: {manager || 'Staff In-charge'}</div>
          <div>Location: {location || 'Counter'}</div>
          <div>Shift: {shift || 'Morning'}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div>Printed: {printTime || new Date().toLocaleString('en-GB')}</div>
          <div>Doc: CASH-STMT-{sheetDate.replace(/-/g, '')}</div>
        </div>
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '8px' }}>
        <thead>
          <tr style={{ background: '#eee' }}>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', width: '32px' }}>SL</th>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', width: '70px', textAlign: 'center' }}>Coach No</th>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', textAlign: 'left' }}>Description</th>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', width: '50px' }}>Qty</th>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', width: '65px' }}>Rate</th>
            <th style={{ border: '1px solid #000', padding: '4px', fontSize: '11px', width: '80px' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {/* Previous items */}
          {prevAmounts.map((p, idx) => (
            <tr key={`prev-${idx}`} style={{ background: '#f8fafc' }}>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px' }}>P</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px', color: '#666' }}>-</td>
              <td style={{ border: '1px solid #000', padding: '4px', fontSize: '11px' }}>{p.d || 'Previous Income'} (Prev)</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px' }}>1</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'right', fontSize: '11px' }}>{Number(p.r).toFixed(2)}</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'right', fontSize: '11px', fontWeight: 'bold' }}>{Number(p.r).toFixed(2)}</td>
            </tr>
          ))}

          {/* Cost items */}
          {costs.map((c, idx) => (
            <tr key={`cost-${idx}`}>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px' }}>{idx + 1}</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>{c.coachNo || '-'}</td>
              <td style={{ border: '1px solid #000', padding: '4px', fontSize: '11px' }}>{c.d || 'Cost Item'}</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center', fontSize: '11px' }}>{c.q}</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'right', fontSize: '11px' }}>{Number(c.r).toFixed(2)}</td>
              <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'right', fontSize: '11px', fontWeight: 'bold' }}>{(Number(c.q) * Number(c.r)).toFixed(2)}</td>
            </tr>
          ))}

          {costs.length === 0 && prevAmounts.length === 0 && (
            <tr>
              <td colSpan={6} style={{ border: '1px solid #000', padding: '10px', textAlign: 'center', fontSize: '11px' }}>
                No expense items recorded for this sheet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Summary Section */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'flex-start' }}>
        {/* Denomination Notes Table */}
        <table style={{ width: '40%', borderCollapse: 'collapse', fontSize: '10px' }}>
          <thead>
            <tr style={{ background: '#f2f2f2' }}>
              <th style={{ border: '1px solid #000', padding: '2px 4px' }}>Note</th>
              <th style={{ border: '1px solid #000', padding: '2px 4px' }}>Qty</th>
              <th style={{ border: '1px solid #000', padding: '2px 4px', textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((n) => {
              const qty = Number(noteData[n]) || 0;
              if (qty === 0) return null;
              return (
                <tr key={n}>
                  <td style={{ border: '1px solid #000', padding: '2px 4px', textAlign: 'center' }}>৳ {n}</td>
                  <td style={{ border: '1px solid #000', padding: '2px 4px', textAlign: 'center' }}>{qty}</td>
                  <td style={{ border: '1px solid #000', padding: '2px 4px', textAlign: 'right' }}>{(n * qty).toFixed(2)}</td>
                </tr>
              );
            })}
            <tr style={{ fontWeight: 'bold', background: '#f9f9f9' }}>
              <td colSpan={2} style={{ border: '1px solid #000', padding: '3px 4px' }}>Note Calc Total:</td>
              <td style={{ border: '1px solid #000', padding: '3px 4px', textAlign: 'right' }}>৳ {noteCalcTotal.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        {/* Calculation Box */}
        <div style={{ flex: 1, border: '2.2px solid #000', padding: '8px', fontWeight: 'bold', fontSize: '12px', lineHeight: 1.6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Today Sales:</span>
            <span>৳ {sales.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Total Previous:</span>
            <span>৳ {totalPrev.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #000', color: '#1d4ed8', paddingTop: '2px' }}>
            <span>Useable Amount:</span>
            <span>৳ {useable.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Today Total Cost:</span>
            <span>৳ {totalCost.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #000', paddingTop: '4px', marginTop: '4px', fontSize: '13px', color: '#15803d' }}>
            <span>TARGET DEPOSIT:</span>
            <span>৳ {targetDeposit.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Signature section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '10px', fontSize: '11px', fontWeight: 'bold' }}>
        <div style={{ textAlign: 'center', width: '120px', borderTop: '1px dotted #000' }}>Prepared By</div>
        <div style={{ textAlign: 'center', width: '120px', borderTop: '1px dotted #000' }}>Cashier Checked</div>
        <div style={{ textAlign: 'center', width: '120px', borderTop: '1px dotted #000' }}>Branch Manager</div>
        <div style={{ textAlign: 'center', width: '120px', borderTop: '1px dotted #000' }}>Auditor</div>
      </div>
    </div>
  );
}
