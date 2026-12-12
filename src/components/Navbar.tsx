'use client';

import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  ShieldCheck,
  History,
  CalendarCheck2,
  UserCircle,
  LogOut,
  Sun,
  Moon,
  Globe,
} from 'lucide-react';

interface NavbarProps {
  user: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLastOpen: () => void;
  onNewSheet?: () => void;
  lang: 'en' | 'bn';
  toggleLanguage: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onLogout: () => void;
}

export default function Navbar({
  user,
  activeTab,
  setActiveTab,
  onLastOpen,
  onNewSheet,
  lang,
  toggleLanguage,
  theme,
  toggleTheme,
  onLogout,
}: NavbarProps) {
  const isBn = lang === 'bn';
  const isDark = theme === 'dark';

  const navItems = [
    {
      id: 'home',
      labelEn: 'DASHBOARD',
      labelBn: 'ড্যাশবোর্ড',
      icon: <LayoutDashboard size={15} />,
      onClick: () => setActiveTab('home'),
    },
    {
      id: 'lastOpen',
      labelEn: 'LAST OPEN',
      labelBn: 'সর্বশেষ খোলা',
      icon: <FileSpreadsheet size={15} />,
      onClick: onLastOpen,
    },
    ...(user?.role === 'admin'
      ? [
          {
            id: 'adminPanel',
            labelEn: 'ADMIN CONSOLE',
            labelBn: 'অ্যাডমিন',
            icon: <ShieldCheck size={15} />,
            onClick: () => setActiveTab('adminPanel'),
          },
        ]
      : []),
    {
      id: 'staffHistoryPage',
      labelEn: 'HISTORY',
      labelBn: 'ইতিহাস',
      icon: <History size={15} />,
      onClick: () => setActiveTab('staffHistoryPage'),
    },
    {
      id: 'profilePage',
      labelEn: 'PROFILE',
      labelBn: 'প্রোফাইল',
      icon: <UserCircle size={15} />,
      onClick: () => setActiveTab('profilePage'),
    },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'var(--bg-nav)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-nav)',
        padding: '12px 28px',
        boxShadow: 'var(--shadow-nav)',
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {/* Brand Identity */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          onClick={() => setActiveTab('home')}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
            }}
          >
            <FileSpreadsheet size={19} strokeWidth={2.5} />
          </div>
          <div>
            <span style={{ fontSize: '18px', fontWeight: '900', letterSpacing: '0.2px', color: 'var(--text-main)' }}>
              My Excel
            </span>
          </div>
        </div>

        {/* Navigation Tabs - Centered Frosted Pill Bar */}
        <nav className="nav-pill-track">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`nav-pill-item${isActive ? ' active' : ''}`}
              >
                {item.icon}
                <span>{isBn ? item.labelBn : item.labelEn}</span>
              </button>
            );
          })}
        </nav>

        {/* Controls: Language, Theme, User Avatar, Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: '9999px', padding: '6px 14px', fontSize: '12px' }}
            title="Toggle English / Bangla"
          >
            <Globe size={13} /> {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: '9999px', padding: '6px 11px' }}
            title="Toggle Light / Dark mode"
          >
            {isDark ? <Sun size={15} color="var(--text-main)" /> : <Moon size={15} color="var(--text-main)" />}
          </button>

          {/* User Mini Avatar with Status Dot */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 12px 4px 6px',
              background: 'var(--bg-card)',
              borderRadius: '9999px',
              border: '1px solid var(--border-subtle)',
              cursor: 'pointer',
            }}
            onClick={() => setActiveTab('profilePage')}
          >
            <div style={{ position: 'relative' }}>
              <img
                src={user?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                alt={user?.fullName}
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)' }}>
              {user?.fullName?.split(' ')[0]}
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="btn btn-soft-danger btn-sm"
            style={{ borderRadius: '9999px', padding: '6px 14px' }}
            title="Logout"
          >
            <LogOut size={13} /> {isBn ? 'লগআউট' : 'LOGOUT'}
          </button>
        </div>
      </div>
    </header>
  );
}
