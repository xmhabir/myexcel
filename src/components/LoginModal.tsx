'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Lock, AtSign, ArrowRight, User, Loader2 } from 'lucide-react';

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

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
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

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at center, #141416 0%, #0a0a0a 100%)',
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
          boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.9), 0 0 40px rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--border-hover)',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated Top Loading Bar */}
        {isLoading && (
          <div className="login-loading-bar-track">
            <div className="login-loading-bar-thumb" />
          </div>
        )}

        {/* Brand Icon */}
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '18px',
            background: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px',
            color: 'var(--bg-primary)',
            boxShadow: '0 0 30px var(--accent-glow)',
          }}
        >
          <FileSpreadsheet size={34} strokeWidth={2.5} />
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: '900', letterSpacing: '0.5px', color: 'var(--accent)' }}>
          My Excel
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: isLoading ? '16px' : '26px' }}>
          Smart Workspace
        </p>

        {/* Expandable Top Loading Space & Status */}
        <div
          style={{
            maxHeight: isLoading ? '54px' : '0px',
            opacity: isLoading ? 1 : 0,
            overflow: 'hidden',
            transition: 'max-height 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease, margin 0.2s ease',
            marginBottom: isLoading ? '18px' : '0px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: isLoading ? '1px solid var(--border-hover)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            padding: isLoading ? '11px 16px' : '0px',
          }}
        >
          <Loader2 className="spinner-icon" size={17} strokeWidth={2.8} color="var(--text-main)" />
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>
            {isBn ? 'লগইন যাচাই হচ্ছে... অপেক্ষা করুন' : 'Verifying Credentials... Please wait'}
          </span>
        </div>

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
              disabled={isLoading}
              autoComplete="username"
              style={{ paddingLeft: '44px', opacity: isLoading ? 0.7 : 1 }}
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
              disabled={isLoading}
              autoComplete="current-password"
              style={{ paddingLeft: '44px', opacity: isLoading ? 0.7 : 1 }}
            />
          </div>

          {/* Helper hint */}
          <p style={{ fontSize: '11px', color: 'var(--text-faint)', margin: '-6px 0 0', textAlign: 'left' }}>
            <AtSign size={11} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            {isBn
              ? 'ইউজারনেম অথবা ইমেইল ব্যবহার করুন'
              : 'Use your username or full email address'}
          </p>

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              padding: '14px',
              fontSize: '15px',
              marginTop: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="spinner-icon" size={17} strokeWidth={2.8} />
                <span>{isBn ? 'লগইন যাচাই হচ্ছে...' : 'Verifying Session...'}</span>
              </>
            ) : (
              <>
                <span>{isBn ? 'নিরাপদ লগইন' : 'SECURE LOGIN'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
