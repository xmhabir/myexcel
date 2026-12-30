'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import DashboardTab from '@/components/DashboardTab';
import MainSheetTab from '@/components/MainSheetTab';
import AdminTab from '@/components/AdminTab';
import StaffHistoryTab from '@/components/StaffHistoryTab';
import ProfileTab from '@/components/ProfileTab';
import LoginModal from '@/components/LoginModal';
import PrintSheet from '@/components/PrintSheet';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [lang, setLang] = useState<'en' | 'bn'>('bn');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Loading spinner & delay state for option transitions
  const [isNavigating, setIsNavigating] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const navTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Edit report state
  const [editReportData, setEditReportData] = useState<any>(null);

  // Print sheet data state
  const [printData, setPrintData] = useState<any>({
    sheetDate: '',
    manager: '',
    location: '',
    shift: 'Morning',
    sales: 0,
    prevAmounts: [],
    costs: [],
    noteData: {},
    printTime: '',
  });

  // Seed DB & Check authenticated session on mount
  useEffect(() => {
    // Apply initial theme (Night mode by default)
    const savedTheme = (localStorage.getItem('gl_theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Apply saved language (Bengali by default)
    const savedLang = (localStorage.getItem('gl_lang') as 'en' | 'bn') || 'bn';
    setLang(savedLang);

    // Check authenticated session
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        }
      })
      .finally(() => setIsCheckingAuth(false));
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('gl_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'bn' : 'en';
    setLang(nextLang);
    localStorage.setItem('gl_lang', nextLang);
  };

  const [sheetSessionKey, setSheetSessionKey] = useState<number>(0);

  const navigateWithDelay = (actionFn: () => void, label?: string) => {
    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    setIsNavigating(true);
    setLoadingText(label || (lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'));
    navTimeoutRef.current = setTimeout(() => {
      actionFn();
      setIsNavigating(false);
    }, 400); // Smooth top bar expansion & spin duration
  };

  const handleSwitchTab = (tab: string) => {
    if (tab === activeTab) return;
    const tabLabels: Record<string, { en: string; bn: string }> = {
      home: { en: 'Loading Dashboard...', bn: 'ড্যাশবোর্ড লোড হচ্ছে...' },
      staffHistoryPage: { en: 'Loading History...', bn: 'ইতিহাস লোড হচ্ছে...' },
      attendancePage: { en: 'Loading Attendance...', bn: 'উপস্থিতি লোড হচ্ছে...' },
      profilePage: { en: 'Loading Profile...', bn: 'প্রোফাইল লোড হচ্ছে...' },
      adminPanel: { en: 'Loading Admin Panel...', bn: 'অ্যাডমিন প্যানেল লোড হচ্ছে...' },
    };
    const label = tabLabels[tab]?.[lang] || (lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...');
    navigateWithDelay(() => {
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, label);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setActiveTab('home');
    setEditReportData(null);
  };

  const handleNewSheet = () => {
    navigateWithDelay(() => {
      setEditReportData(null);
      setSheetSessionKey((k) => k + 1);
      setActiveTab('newSheet');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, lang === 'bn' ? 'নতুন শীট খোলা হচ্ছে...' : 'Opening New Sheet...');
  };

  const handleLastOpen = () => {
    navigateWithDelay(async () => {
      const lastId = typeof window !== 'undefined' ? localStorage.getItem('gl_last_open_report_id') : null;
      if (lastId) {
        try {
          const res = await fetch(`/api/reports/${lastId}`);
          const data = await res.json();
          if (data.success && data.report) {
            setEditReportData(data.report);
            setSheetSessionKey((k) => k + 1);
            setActiveTab('lastOpen');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
        } catch { }
      }

      // Fallback: fetch user's most recent report from DB
      try {
        const res = await fetch('/api/reports?scope=my');
        const data = await res.json();
        if (data.success && data.reports && data.reports.length > 0) {
          setEditReportData(data.reports[0]);
          if (typeof window !== 'undefined') {
            localStorage.setItem('gl_last_open_report_id', data.reports[0]._id);
          }
          setSheetSessionKey((k) => k + 1);
          setActiveTab('lastOpen');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      } catch { }

      // If no reports exist yet, start a fresh new sheet
      setEditReportData(null);
      setSheetSessionKey((k) => k + 1);
      setActiveTab('newSheet');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, lang === 'bn' ? 'সর্বশেষ শীট খোলা হচ্ছে...' : 'Loading Last Sheet...');
  };

  const handleEditReport = (report: any) => {
    navigateWithDelay(() => {
      setEditReportData(report);
      if (typeof window !== 'undefined') {
        localStorage.setItem('gl_last_open_report_id', report._id);
      }
      setSheetSessionKey((k) => k + 1);
      setActiveTab('lastOpen');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, lang === 'bn' ? 'রিপোর্ট লোড হচ্ছে...' : 'Loading Statement...');
  };

  const handleDirectPrintReport = (report: any) => {
    const activeFullName =
      user?.fullName ||
      (report.manager && report.manager !== 'System Administrator' ? report.manager : null) ||
      'Murad Hossain Abir';

    setPrintData({
      sheetDate: report.date,
      manager: activeFullName,
      fullName: activeFullName,
      username: report.username || user?.username || activeFullName,
      location: report.loc,
      shift: report.shift || 'Morning',
      sales: Number(report.sales) || 0,
      prevAmounts: report.prevAmounts || [],
      loanGiven: report.loanGiven || [],
      costs: report.costs || [],
      noteData: report.noteData || {},
      printTime: report.sheetTime
        ? `${report.date} ${report.sheetTime}`
        : new Date().toLocaleString('en-GB'),
    });

    setTimeout(() => {
      window.print();
    }, 150);
  };

  if (isCheckingAuth) {
    return (
      <div
        suppressHydrationWarning
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          color: 'var(--accent)',
          fontFamily: 'var(--font-main)',
          fontSize: '18px',
          fontWeight: '700',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ textAlign: 'center' }} suppressHydrationWarning>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>📊</div>
          <div suppressHydrationWarning>Loading My Excel...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* If not logged in, render the login modal */}
      {!user && (
        <LoginModal
          lang={lang}
          onSuccess={(u) => {
            setUser(u);
            setActiveTab('home');
          }}
        />
      )}

      {/* When logged in, render main application */}
      {user && (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
          {/* Top navigation */}
          <Navbar
            user={user}
            activeTab={activeTab}
            setActiveTab={handleSwitchTab}
            onLastOpen={handleLastOpen}
            onNewSheet={handleNewSheet}
            lang={lang}
            toggleLanguage={toggleLanguage}
            theme={theme}
            toggleTheme={toggleTheme}
            onLogout={handleLogout}
          />

          {/* Top Expandable Space & Loading Spinner (Makes space at top and spins) */}
          <div
            style={{
              maxHeight: isNavigating ? '60px' : '0px',
              opacity: isNavigating ? 1 : 0,
              overflow: 'hidden',
              transition: 'max-height 0.26s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-secondary)',
              borderBottom: isNavigating ? '1px solid var(--border-hover)' : 'none',
              boxShadow: isNavigating ? 'inset 0 -2px 10px rgba(0, 0, 0, 0.12)' : 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 20px',
              }}
            >
              <Loader2 className="spinner-icon" size={20} strokeWidth={2.8} color="var(--text-main)" />
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: '800',
                  color: 'var(--text-main)',
                  letterSpacing: '0.3px',
                }}
              >
                {loadingText}
              </span>
            </div>
          </div>

          {/* Tab Content Body */}
          <main style={{ flex: 1, padding: '28px 24px 60px' }}>
            {activeTab === 'home' && (
              <DashboardTab
                user={user}
                lang={lang}
                onNavigateTab={(t) => {
                  if (t === 'newSheet') handleNewSheet();
                  else if (t === 'lastOpen') handleLastOpen();
                  else handleSwitchTab(t);
                }}
                onEditReport={handleEditReport}
                onPrintReport={handleDirectPrintReport}
              />
            )}

            {(activeTab === 'lastOpen' || activeTab === 'newSheet') && (
              <MainSheetTab
                key={sheetSessionKey}
                user={user}
                lang={lang}
                editReportData={editReportData}
                onNewSheet={handleNewSheet}
                onClearEdit={() => setEditReportData(null)}
                onSaved={() => { }}
                onPreparePrint={(data) => {
                  const activeFullName =
                    user?.fullName ||
                    (data.fullName && data.fullName !== 'System Administrator' ? data.fullName : null) ||
                    data.manager ||
                    'Murad Hossain Abir';
                  setPrintData({
                    ...data,
                    manager: activeFullName,
                    fullName: activeFullName,
                  });
                }}
              />
            )}

            {activeTab === 'adminPanel' && user.role === 'admin' && (
              <AdminTab
                user={user}
                lang={lang}
                onEditReport={handleEditReport}
                onPrintReport={handleDirectPrintReport}
              />
            )}

            {activeTab === 'staffHistoryPage' && (
              <StaffHistoryTab
                user={user}
                lang={lang}
                onEditReport={handleEditReport}
                onPrintReport={handleDirectPrintReport}
              />
            )}

            {activeTab === 'profilePage' && (
              <ProfileTab
                user={user}
                lang={lang}
                onProfileUpdated={(updated) => setUser(updated)}
              />
            )}
          </main>
        </div>
      )}

      {/* Printable Area (Activated during window.print()) */}
      <PrintSheet
        sheetDate={printData.sheetDate}
        manager={printData.manager}
        fullName={printData.fullName || printData.manager}
        username={printData.username || printData.manager}
        location={printData.location}
        shift={printData.shift}
        sales={printData.sales}
        prevAmounts={printData.prevAmounts}
        costs={printData.costs}
        loanGiven={printData.loanGiven}
        noteData={printData.noteData}
        printTime={printData.printTime}
      />
    </>
  );
}
