'use client';

import React, { useState, useEffect } from 'react';
import { Search, Printer, Edit3, Calendar, MapPin, RefreshCw, Trash2 } from 'lucide-react';

interface StaffHistoryTabProps {
  user: any;
  lang: 'en' | 'bn';
  onEditReport: (report: any) => void;
  onPrintReport: (report: any) => void;
}

export default function StaffHistoryTab({
  user,
  lang,
  onEditReport,
  onPrintReport,
}: StaffHistoryTabProps) {
  const isBn = lang === 'bn';

  const [reports, setReports] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = () => {
    setIsLoading(true);
    fetch('/api/reports?scope=my')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.reports) {
          setReports(data.reports);
        }
      })
      .finally(() => setIsLoading(false));
  };

  const handleDeleteReport = async (id: string) => {
    if (!confirm(isBn ? 'আপনি কি নিশ্চিতভাবে এই শীটটি ডাটাবেজ থেকে মুছে ফেলতে চান?' : 'Are you sure you want to permanently delete this file from the database?')) {
      return;
    }
    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setReports((prev) => prev.filter((r) => r._id !== id));
      } else {
        alert(data.message || 'Failed to delete');
      }
    } catch {
      alert('Error deleting file from database');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filtered = reports.filter((r) => {
    const term = searchTerm.toLowerCase();
    return (
      (r.date && r.date.toLowerCase().includes(term)) ||
      (r.loc && r.loc.toLowerCase().includes(term)) ||
      (r.shift && r.shift.toLowerCase().includes(term)) ||
      (r.sheetTime && r.sheetTime.toLowerCase().includes(term))
    );
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
            {isBn ? '📑 সম্পূর্ণ রিপোর্ট ইতিহাস' : '📑 My Complete Statement History'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {isBn
              ? 'আপনার পূর্ববর্তী সকল দৈনিক ক্যাশ শিট অনুসন্ধান, প্রিন্ট ও এডিট করুন'
              : 'Search, review, re-print or revise any of your submitted counter statements'}
          </p>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={fetchHistory}>
          <RefreshCw size={14} /> {isBn ? 'রিফ্রেশ' : 'Refresh'}
        </button>
      </div>

      <div className="glass-card">
        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}
          />
          <input
            type="text"
            placeholder={isBn ? 'তারিখ, কাউন্টার অথবা শিফট লিখে খুঁজুন...' : 'Search statements by date (YYYY-MM-DD), counter location, or shift...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '44px', fontSize: '14px' }}
          />
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{isBn ? 'তারিখ (Date)' : 'Date'}</th>
                <th>{isBn ? 'সময় (Time)' : 'Time'}</th>
                <th>{isBn ? 'কাউন্টার লোকেশন' : 'Counter Location'}</th>
                <th>{isBn ? 'শিফট' : 'Shift'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'মোট বিক্রয়' : 'Sales'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'মোট খরচ' : 'Cost'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'নগদ জমা' : 'Cash in Hand'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'বকেয়া (DUE)' : 'Due Balance'}</th>
                <th style={{ textAlign: 'center' }}>{isBn ? 'অ্যাকশন' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    Loading statement history...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    {isBn ? 'কোনো রেকর্ড খুঁজে পাওয়া যায়নি' : 'No statements match your search criteria'}
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: '700' }}>{r.date}</td>
                    <td style={{ color: 'var(--text-faint)', fontSize: '12px' }}>{r.sheetTime || 'N/A'}</td>
                    <td>{r.loc}</td>
                    <td>
                      <span className="badge badge-accent">{r.shift || 'Morning'}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: '700' }}>৳ {Number(r.sales).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--warning)' }}>৳ {Number(r.cost).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)', fontWeight: '700' }}>
                      ৳ {Number(r.cash).toLocaleString()}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: '800',
                        color: Number(r.due) > 0 ? 'var(--danger)' : 'var(--success)',
                      }}
                    >
                      ৳ {Number(r.due).toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => onEditReport(r)}
                        >
                          <Edit3 size={13} /> {isBn ? 'সম্পাদনা' : 'Edit'}
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => onPrintReport(r)}
                        >
                          <Printer size={13} /> {isBn ? 'প্রিন্ট' : 'Print'}
                        </button>
                        <button
                          className="btn btn-sm"
                          style={{
                            padding: '6px 10px',
                            fontSize: '12px',
                            background: 'rgba(244, 63, 94, 0.1)',
                            color: 'var(--danger)',
                            border: '1px solid rgba(244, 63, 94, 0.25)',
                          }}
                          onClick={() => handleDeleteReport(r._id)}
                          title="Delete from database"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
