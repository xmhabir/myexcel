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
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '26px' }}
    >
      {/* Welcome Banner & Digital Clock with Specular Glow */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(30, 27, 75, 0.45) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.8), 0 0 25px var(--accent-glow)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={user?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Admin'}
              alt="User"
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--accent)',
                boxShadow: '0 0 24px var(--accent-glow)',
              }}
            />
            <span
              className="radar-dot"
              style={{
                background: user?.status === 'On' ? 'var(--success)' : 'var(--danger)',
                position: 'absolute',
                bottom: '4px',
                right: '4px',
              }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-success'}`}>
                {user?.role === 'admin' ? 'SYSTEM ADMIN' : 'AUTHORIZED CASHIER'}
              </span>
              <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)' }}>
                📍 {user?.counterLoc || 'All Counters'}
              </span>
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: '900', letterSpacing: '-0.5px' }}>
              {isBn ? 'স্বাগতম' : 'Welcome back'}, <span style={{ color: 'var(--accent)' }}>{user?.fullName}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              {user?.position || 'Station Officer'} • Transport Fleet ERP 2026
            </p>
          </div>
        </div>

        {/* Live Digital Clock */}
        <div style={{ textAlign: 'right', minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', color: 'var(--text-muted)', fontSize: '13px' }}>
            <Calendar size={14} /> {currentDate}
          </div>
          <div
            style={{
              fontSize: '40px',
              fontWeight: '900',
              fontFamily: 'var(--font-mono)',
              color: 'var(--accent)',
              textShadow: '0 0 24px var(--accent-glow)',
              letterSpacing: '-1px',
              marginTop: '2px',
            }}
          >
            {currentTime}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid with Staggered Motion */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px' }}>
        {/* Total Sales */}
        <motion.div whileHover={{ y: -4 }} className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-muted)' }}>
              {isBn ? 'মোট বিক্রয়' : 'Total Sales'}
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', color: 'var(--accent)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.5px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalSales.toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '11px', marginTop: '6px', display: 'block' }}>
            {reports.length} {isBn ? 'টি অনুমোদিত স্টেটমেন্ট' : 'recorded statements'}
          </small>
        </motion.div>

        {/* Total Due */}
        <motion.div whileHover={{ y: -4 }} className="glass-card" style={{ border: '1px solid rgba(244, 63, 94, 0.35)', boxShadow: '0 12px 30px -10px var(--danger-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--danger)' }}>
              {isBn ? 'মোট বকেয়া (DUE)' : 'Total Due Balance'}
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--danger)' }}>
              <AlertCircle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--danger)', letterSpacing: '-0.5px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalDue.toFixed(2)}
          </div>
          <small style={{ color: 'var(--danger)', fontSize: '11px', marginTop: '6px', display: 'block' }}>
            {isBn ? 'অনিষ্পন্ন কাউন্টার ক্যাশ' : 'Unsettled cash variance'}
          </small>
        </motion.div>

        {/* Total Cost */}
        <motion.div whileHover={{ y: -4 }} className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--warning)' }}>
              {isBn ? 'মোট খরচ (Cost)' : 'Total Expenses'}
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
              <Receipt size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.5px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalCost.toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '11px', marginTop: '6px', display: 'block' }}>
            {isBn ? 'কাউন্টার খরচ ও সার্ভিস' : 'Operational & fuel expense'}
          </small>
        </motion.div>

        {/* Total Cash in Hand */}
        <motion.div whileHover={{ y: -4 }} className="glass-card" style={{ border: '1px solid rgba(16, 185, 129, 0.35)', boxShadow: '0 12px 30px -10px var(--success-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--success)' }}>
              {isBn ? 'মোট ক্যাশ জমা' : 'Total Cash in Hand'}
            </span>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
              <Wallet size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--success)', letterSpacing: '-0.5px', fontFamily: 'var(--font-mono)' }}>
            ৳ {totalCash.toLocaleString()}
          </div>
          <small style={{ color: 'var(--success)', fontSize: '11px', marginTop: '6px', display: 'block' }}>
            {isBn ? 'ব্যাংক বা সেন্ট্রাল জমা' : 'Physical notes count'}
          </small>
        </motion.div>
      </div>

      {/* Quick Launch Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <button
          className="glass-card glass-card-interactive"
          style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px' }}
          onClick={() => onNavigateTab('create')}
        >
          <div>
            <b style={{ fontSize: '15px', color: 'var(--accent)', display: 'block', marginBottom: '3px' }}>
              {isBn ? '➕ নতুন ক্যাশ শীট তৈরি করুন' : '➕ Open New Daily Cash Sheet'}
            </b>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isBn ? 'আজকের বিক্রয় ও খরচের এন্ট্রি দিন' : 'Enter today sales, costs & notes'}
            </span>
          </div>
          <ArrowRight size={18} color="var(--accent)" />
        </button>

        <button
          className="glass-card glass-card-interactive"
          style={{ textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px' }}
          onClick={() => onNavigateTab('staffHistoryPage')}
        >
          <div>
            <b style={{ fontSize: '15px', color: 'var(--info)', display: 'block', marginBottom: '3px' }}>
              {isBn ? '📑 সম্পূর্ণ রিপোর্ট ইতিহাস' : '📑 View All Previous Statements'}
            </b>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isBn ? 'পুরানো শিট অনুসন্ধান ও প্রিন্ট' : 'Search, review & re-print sheets'}
            </span>
          </div>
          <ArrowRight size={18} color="var(--info)" />
        </button>
      </div>

      {/* Recent History Table */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '900' }}>
              {isBn ? 'আমার সাম্প্রতিক স্টেটমেন্টসমূহ' : 'My Recent Cash Statements'}
            </h3>
            <small style={{ color: 'var(--text-muted)' }}>
              {isBn ? 'সর্বশেষ এন্ট্রিকৃত দৈনন্দিন রিপোর্ট' : 'Latest daily reconciliation entries'}
            </small>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('staffHistoryPage')}>
            {isBn ? 'সব দেখুন' : 'View All'} <ArrowRight size={14} />
          </button>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{isBn ? 'তারিখ' : 'Date'}</th>
                <th>{isBn ? 'কাউন্টার' : 'Location'}</th>
                <th>{isBn ? 'শিফট' : 'Shift'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'বিক্রয়' : 'Sales'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'খরচ' : 'Cost'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'ক্যাশ জমা' : 'Cash'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'বকেয়া (DUE)' : 'Due'}</th>
                <th style={{ textAlign: 'center' }}>{isBn ? 'অ্যাকশন' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    Loading recent statements...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    {isBn ? 'কোনো স্টেটমেন্ট পাওয়া যায়নি। নতুন শিট তৈরি করুন।' : 'No statements found. Click "+ Open New Daily Cash Sheet" to begin.'}
                  </td>
                </tr>
              ) : (
                reports.slice(0, 5).map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: '700' }}>{r.date}</td>
                    <td>{r.loc}</td>
                    <td>
                      <span className="badge badge-accent">{r.shift || 'Morning'}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: '800', fontFamily: 'var(--font-mono)' }}>৳ {Number(r.sales).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--warning)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>৳ {Number(r.cost).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)', fontWeight: '800', fontFamily: 'var(--font-mono)' }}>
                      ৳ {Number(r.cash).toLocaleString()}
                    </td>
                    <td style={{ textAlign: 'right', color: Number(r.due) > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: '900', fontFamily: 'var(--font-mono)' }}>
                      ৳ {Number(r.due).toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '5px 9px' }}
                          title="Edit"
                          onClick={() => onEditReport(r)}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '5px 9px' }}
                          title="Print"
                          onClick={() => onPrintReport(r)}
                        >
                          <Printer size={13} />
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
