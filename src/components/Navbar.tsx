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
  Bus,
} from 'lucide-react';

interface NavbarProps {
  user: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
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
    },
    {
      id: 'create',
      labelEn: 'MAIN SHEET',
      labelBn: 'প্রধান পাতা',
      icon: <FileSpreadsheet size={15} />,
    },
    ...(user?.role === 'admin'
      ? [
          {
            id: 'adminPanel',
            labelEn: 'ADMIN CONSOLE',
            labelBn: 'অ্যাডমিন',
            icon: <ShieldCheck size={15} />,
          },
        ]
      : []),
    {
      id: 'staffHistoryPage',
      labelEn: 'HISTORY',
      labelBn: 'ইতিহাস',
      icon: <History size={15} />,
    },
    {
      id: 'profilePage',
      labelEn: 'PROFILE',
      labelBn: 'প্রোফাইল',
      icon: <UserCircle size={15} />,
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
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
          onClick={() => setActiveTab('home')}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent) 0%, #0284c7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 14px var(--accent-glow)',
            }}
          >
            <Bus size={22} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '17px', fontWeight: '900', letterSpacing: '0.5px', color: 'var(--accent)' }}>
                TRANSPORT
              </span>
              <span className="badge badge-accent" style={{ fontSize: '9px', padding: '2px 7px' }}>
                ERP 2026
              </span>
            </div>
            <small style={{ color: 'var(--text-faint)', fontSize: '11px', display: 'block', lineHeight: 1 }}>
              Karim Group Transport Network
            </small>
          </div>
        </div>

        {/* Navigation Tabs - High Performance, Zero Lag */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  fontSize: '13px',
                  fontWeight: '700',
                  border: isActive
                    ? '1px solid var(--accent)'
                    : '1px solid transparent',
                  background: isActive
                    ? 'var(--accent)'
                    : 'transparent',
                  color: isActive
                    ? isDark ? '#020617' : '#ffffff'
                    : 'var(--text-muted)',
                  cursor: 'pointer',
                  boxShadow: isActive ? '0 2px 12px var(--accent-glow)' : 'none',
                  transition: 'background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease',
                }}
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
            {isDark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#6366f1" />}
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
              <span
                className="radar-dot"
                style={{
                  background: 'var(--success)',
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '6px',
                  height: '6px',
                }}
              />
            </div>
            <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)' }}>
              {user?.fullName?.split(' ')[0]}
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="btn btn-danger btn-sm"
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
