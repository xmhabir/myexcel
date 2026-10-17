'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  AlertCircle,
  Receipt,
  Wallet,
  Clock,
  Calendar,
  ArrowRight,
  FileText,
  Printer,
  Edit3,
  Sparkles,
  Plus,
  Trash2,
  Search,
} from 'lucide-react';

interface DashboardTabProps {
  user: any;
  lang: 'en' | 'bn';
  onNavigateTab: (tab: string) => void;
  onEditReport: (report: any) => void;
  onPrintReport: (report: any) => void;
}

export default function DashboardTab({
  user,
  lang,
  onNavigateTab,
  onEditReport,
  onPrintReport,
}: DashboardTabProps) {
  const isBn = lang === 'bn';

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [reports, setReports] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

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

  // Live Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [isBn]);

  // Load User Reports
  useEffect(() => {
    fetch('/api/reports?scope=my')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.reports) {
          setReports(data.reports);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const totalSales = reports.reduce((acc, r) => acc + (Number(r.sales) || 0), 0);
  const totalDue = reports.reduce((acc, r) => acc + (Number(r.due) || 0), 0);
  const totalCost = reports.reduce((acc, r) => acc + (Number(r.cost) || 0), 0);
  const totalCash = reports.reduce((acc, r) => acc + (Number(r.cash) || 0), 0);

  const filteredReports = reports.filter((r) => {
    const term = searchTerm.toLowerCase();
    return (
      (r.date && r.date.toLowerCase().includes(term)) ||
      (r.loc && r.loc.toLowerCase().includes(term)) ||
      (r.shift && r.shift.toLowerCase().includes(term)) ||
      (r.sheetTime && r.sheetTime.toLowerCase().includes(term))
    );
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      {/* Welcome Banner & Digital Clock with Specular Glow */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 100%)',
          border: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          padding: '12px 20px',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={user?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Admin'}
              alt="User"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--border-hover)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)',
              }}
            />
            <span
              className="radar-dot"
              style={{
                background: user?.status === 'On' ? 'var(--success)' : 'var(--danger)',
                position: 'absolute',
                bottom: '2px',
                right: '2px',
                width: '9px',
                height: '9px',
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
              <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-success'}`} style={{ fontSize: '10px', padding: '2px 7px' }}>
                {user?.role === 'admin' ? 'SYSTEM ADMIN' : 'AUTHORIZED CASHIER'}
              </span>
              <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)', fontSize: '10px', padding: '2px 7px' }}>
                📍 {user?.counterLoc || 'All Counters'}
              </span>
            </div>
            <h1 style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '-0.3px', margin: 0, lineHeight: 1.2 }}>
              {isBn ? 'স্বাগতম' : 'Welcome back'}, <span style={{ color: 'var(--text-main)' }}>{user?.fullName}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '11px', margin: '2px 0 0 0' }}>
              {user?.position || 'Station Officer'} • My Excel
            </p>
          </div>
        </div>

        {/* Live Digital Clock */}
        <div style={{ textAlign: 'right', minWidth: '170px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px', color: 'var(--text-muted)', fontSize: '11px' }}>
            <Calendar size={12} /> {currentDate}
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-main)',
              letterSpacing: '-0.5px',
              marginTop: '1px',
              lineHeight: 1.1,
            }}
          >
            {currentTime}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid with Staggered Motion */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {/* Total Sales */}
        <motion.div whileHover={{ y: -3 }} className="glass-card" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {isBn ? 'মোট বিক্রয়' : 'Total Sales'}
            </span>
            <div style={{ padding: '5px', borderRadius: '7px', background: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-main)' }}>
              <TrendingUp size={15} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.3px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalSales.toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '10px', marginTop: '3px', display: 'block' }}>
            {reports.length} {isBn ? 'টি অনুমোদিত স্টেটমেন্ট' : 'recorded statements'}
          </small>
        </motion.div>

        {/* Total Due */}
        <motion.div whileHover={{ y: -3 }} className="glass-card" style={{ padding: '12px 16px', border: '1px solid rgba(244, 63, 94, 0.35)', boxShadow: '0 8px 20px -8px var(--danger-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {isBn ? 'মোট বকেয়া (DUE)' : 'Total Due Balance'}
            </span>
            <div style={{ padding: '5px', borderRadius: '7px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--danger)' }}>
              <AlertCircle size={15} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--danger)', letterSpacing: '-0.3px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalDue.toFixed(2)}
          </div>
          <small style={{ color: 'var(--danger)', fontSize: '10px', marginTop: '3px', display: 'block' }}>
            {isBn ? 'অনিষ্পন্ন কাউন্টার ক্যাশ' : 'Unsettled cash variance'}
          </small>
        </motion.div>

        {/* Total Cost */}
        <motion.div whileHover={{ y: -3 }} className="glass-card" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {isBn ? 'মোট খরচ (Cost)' : 'Total Expenses'}
            </span>
            <div style={{ padding: '5px', borderRadius: '7px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
              <Receipt size={15} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.3px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalCost.toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '10px', marginTop: '3px', display: 'block' }}>
            {isBn ? 'কাউন্টার খরচ ও সার্ভিস' : 'Operational & fuel expense'}
          </small>
        </motion.div>

        {/* Total Cash in Hand */}
        <motion.div whileHover={{ y: -3 }} className="glass-card" style={{ padding: '12px 16px', border: '1px solid rgba(16, 185, 129, 0.35)', boxShadow: '0 8px 20px -8px var(--success-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {isBn ? 'মোট ক্যাশ জমা' : 'Total Cash in Hand'}
            </span>
            <div style={{ padding: '5px', borderRadius: '7px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
              <Wallet size={15} />
            </div>
          </div>
          <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--success)', letterSpacing: '-0.3px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalCash.toLocaleString()}
          </div>
          <small style={{ color: 'var(--success)', fontSize: '10px', marginTop: '3px', display: 'block' }}>
            {isBn ? 'ব্যাংক বা সেন্ট্রাল জমা' : 'Physical notes count'}
          </small>
        </motion.div>
      </div>

      {/* Quick Launch Action: Prominent Open New Sheet (White in Dark Mode, Black in Light Mode) */}
      <div>
        <button
          className="hero-launch-btn"
          onClick={() => onNavigateTab('newSheet')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div className="hero-launch-icon">
              <Plus size={26} strokeWidth={2.8} />
            </div>
            <div>
              <b className="hero-launch-title">
                {isBn ? 'নতুন ক্যাশ শীট খুলুন' : 'Open New Sheet'}
              </b>
              <span className="hero-launch-subtitle">
                {isBn ? 'নতুন শীট শুরু করুন • ডাটাবেজে তাৎক্ষণিক স্বয়ংক্রিয় সেভ' : 'Start a fresh blank sheet • Instant Auto-Save in Database'}
              </span>
            </div>
          </div>

          <div className="hero-launch-pill">
            <span>{isBn ? 'শীট তৈরি করুন' : 'Create Sheet'}</span>
            <ArrowRight size={16} strokeWidth={2.6} />
          </div>
        </button>
      </div>

      {/* Recent History Table */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <span>📑</span>
              <span>{isBn ? 'আমার সাম্প্রতিক স্টেটমেন্টসমূহ' : 'My Recent Cash Statements'}</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>
              {isBn ? 'সর্বশেষ এন্ট্রিকৃত দৈনন্দিন রিপোর্ট' : 'Latest daily reconciliation entries'}
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('staffHistoryPage')}>
            {isBn ? 'সব দেখুন' : 'View All'} <ArrowRight size={14} />
          </button>
        </div>

        {/* Search Bar matching StaffHistoryTab */}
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
                    Loading recent statements...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    {isBn ? 'কোনো স্টেটমেন্ট খুঁজে পাওয়া যায়নি' : 'No statements match your search criteria'}
                  </td>
                </tr>
              ) : (
                filteredReports.slice(0, 7).map((r) => (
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
    </motion.div>
  );
}
