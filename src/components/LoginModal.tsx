'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bus, Lock, AtSign, ArrowRight, ShieldCheck, UserCheck, Sparkles, User } from 'lucide-react';

interface LoginModalProps {
  onSuccess: (user: any) => void;
  lang: 'en' | 'bn';
}

export default function LoginModal({ onSuccess, lang }: LoginModalProps) {
  const isBn = lang === 'bn';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e?: React.FormEvent, customId?: string, customPass?: string) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const loginId = customId ?? identifier;
    const loginPass = customPass ?? password;

    try {
      await fetch('/api/seed').catch(() => {});

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginId, password: loginPass }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        onSuccess(data.user);
      } else {
        setErrorMsg(data.message || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  const fillAndLogin = (id: string, p: string) => {
    setIdentifier(id);
    setPassword(p);
    handleLogin(undefined, id, p);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at center, #111827 0%, #030712 100%)',
        padding: '20px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '430px',
          padding: '40px 32px',
          boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.9), 0 0 40px rgba(56, 189, 248, 0.25)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          textAlign: 'center',
        }}
      >
        {/* Brand Icon */}
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, var(--accent) 0%, #0284c7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
            color: '#020617',
            boxShadow: '0 0 30px var(--accent-glow)',
          }}
        >
          <Bus size={34} strokeWidth={2.5} />
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: '900', letterSpacing: '0.5px', color: 'var(--accent)' }}>
          TRANSPORT ERP
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '26px' }}>
          Karim Group • Enterprise Network 2026
        </p>

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid var(--danger)',
              color: 'var(--danger)',
              fontSize: '13px',
              fontWeight: '700',
              marginBottom: '20px',
            }}
          >
            {errorMsg}
          </motion.div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Username or Email field */}
          <div style={{ position: 'relative' }}>
            <User
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}
            />
            <input
              type="text"
              placeholder={isBn ? 'ইউজারনেম অথবা ইমেইল' : 'Username or Email'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              autoComplete="username"
              style={{ paddingLeft: '44px' }}
            />
          </div>

          {/* Password field */}
          <div style={{ position: 'relative' }}>
            <Lock
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}
            />
            <input
              type="password"
              placeholder={isBn ? 'পাসওয়ার্ড' : 'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{ paddingLeft: '44px' }}
            />
          </div>

          {/* Helper hint */}
          <p style={{ fontSize: '11px', color: 'var(--text-faint)', margin: '-6px 0 0', textAlign: 'left' }}>
            <AtSign size={11} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            {isBn
              ? 'ইউজারনেম (যেমন: admin) অথবা ইমেইল ব্যবহার করুন'
              : 'Use your username (e.g. admin) or full email address'}
          </p>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '14px', fontSize: '15px', marginTop: '6px' }}
            disabled={isLoading}
          >
            {isLoading
              ? isBn
                ? 'লগইন যাচাই হচ্ছে...'
                : 'Verifying Session...'
              : isBn
              ? 'নিরাপদ লগইন'
              : 'SECURE LOGIN'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div style={{ marginTop: '26px', borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--text-faint)', fontSize: '12px', fontWeight: '700', marginBottom: '8px' }}>
            <Sparkles size={14} color="var(--accent)" />
            <span>{isBn ? 'এক-ক্লিকে তাৎক্ষণিক ডেমো লগইন:' : 'Instant 1-Click Demo Access:'}</span>
          </div>

          {/* Show demo credentials */}
          <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '10px', fontFamily: 'var(--font-mono)' }}>
            admin / admin123 &nbsp;•&nbsp; staff / staff123
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '12px', padding: '9px 12px' }}
              onClick={() => fillAndLogin('admin', 'admin123')}
            >
              <ShieldCheck size={15} color="var(--accent)" /> Admin Demo
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '12px', padding: '9px 12px' }}
              onClick={() => fillAndLogin('staff', 'staff123')}
            >
              <UserCheck size={15} color="var(--success)" /> Staff Demo
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
