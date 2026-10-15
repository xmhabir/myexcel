'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import DashboardTab from '@/components/DashboardTab';
import MainSheetTab from '@/components/MainSheetTab';
import AdminTab from '@/components/AdminTab';
import StaffHistoryTab from '@/components/StaffHistoryTab';
import ProfileTab from '@/components/ProfileTab';
import LoginModal from '@/components/LoginModal';
import PrintSheet from '@/components/PrintSheet';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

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
    // Apply initial theme
    const savedTheme = (localStorage.getItem('gl_theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Apply saved language
    const savedLang = (localStorage.getItem('gl_lang') as 'en' | 'bn') || 'en';
    setLang(savedLang);

    // Initial check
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

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setActiveTab('home');
    setEditReportData(null);
  };

  const handleEditReport = (report: any) => {
    setEditReportData(report);
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDirectPrintReport = (report: any) => {
    setPrintData({
      sheetDate: report.date,
      manager: report.manager,
      location: report.loc,
      shift: report.shift || 'Morning',
      sales: Number(report.sales) || 0,
      prevAmounts: report.prevAmounts || [],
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
          background: 'var(--bg-primary)',
          color: 'var(--accent)',
          fontFamily: 'var(--font-main)',
          fontSize: '18px',
          fontWeight: '700',
        }}
      >
        <div style={{ textAlign: 'center' }} suppressHydrationWarning>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>🚍</div>
          <div suppressHydrationWarning>Loading Transport ERP 2026...</div>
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
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {/* Top navigation */}
          <Navbar
            user={user}
            activeTab={activeTab}
            setActiveTab={(tab) => {
              if (tab !== 'create') setEditReportData(null);
              setActiveTab(tab);
            }}
            lang={lang}
            toggleLanguage={toggleLanguage}
            theme={theme}
            toggleTheme={toggleTheme}
            onLogout={handleLogout}
          />

          {/* Tab Content Body */}
          <main style={{ flex: 1, padding: '28px 24px 60px' }}>
            {activeTab === 'home' && (
              <DashboardTab
                user={user}
                lang={lang}
                onNavigateTab={(t) => setActiveTab(t)}
                onEditReport={handleEditReport}
                onPrintReport={handleDirectPrintReport}
              />
            )}

            {activeTab === 'create' && (
              <MainSheetTab
                user={user}
                lang={lang}
                editReportData={editReportData}
                onClearEdit={() => setEditReportData(null)}
                onSaved={() => {
                  setEditReportData(null);
                  setActiveTab('home');
                }}
                onPreparePrint={(data) => setPrintData(data)}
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
        location={printData.location}
        shift={printData.shift}
        sales={printData.sales}
        prevAmounts={printData.prevAmounts}
        costs={printData.costs}
        noteData={printData.noteData}
        printTime={printData.printTime}
      />
    </>
  );
}
