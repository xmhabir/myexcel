'use client';

import React, { useState, useEffect, useRef } from 'react';
import { User, Lock, Camera, Check, AtSign, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

interface ProfileTabProps {
  user: any;
  lang: 'en' | 'bn';
  onProfileUpdated: (updatedUser: any) => void;
}

export default function ProfileTab({ user, lang, onProfileUpdated }: ProfileTabProps) {
  const isBn = lang === 'bn';

  // Profile fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Username change state
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [usernameMsg, setUsernameMsg] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Live username availability check
  useEffect(() => {
    const val = newUsername.trim().toLowerCase();

    // If unchanged from current, just reset status
    if (val === (user?.username || '').toLowerCase()) {
      setUsernameStatus('idle');
      setUsernameMsg('');
      return;
    }

    if (!val) {
      setUsernameStatus('idle');
      setUsernameMsg('');
      return;
    }

    setUsernameStatus('checking');
    setUsernameMsg('');

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(val)}`);
        const data = await res.json();
        if (data.available) {
          setUsernameStatus('available');
        } else {
          setUsernameStatus('taken');
        }
        setUsernameMsg(data.message || '');
      } catch {
        setUsernameStatus('idle');
      }
    }, 600);
  }, [newUsername, user?.username]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoURL(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (password && password !== confirmPassword) {
      setMsg({ type: 'error', text: isBn ? 'পাসওয়ার্ড দুটি মিলছে না' : 'Passwords do not match' });
      return;
    }

    if (usernameStatus === 'taken') {
      setMsg({ type: 'error', text: isBn ? 'ইউজারনেমটি ইতিমধ্যে ব্যবহৃত' : 'Username is already taken' });
      return;
    }

    setIsUpdating(true);
    try {
      const body: any = {
        fullName,
        photoURL,
        password: password || undefined,
      };

      // Only send username if it changed
      const trimmedUsername = newUsername.trim().toLowerCase();
      const currentUsername = (user?.username || '').toLowerCase();
      if (trimmedUsername !== currentUsername) {
        body.username = trimmedUsername || null;
      }

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (data.success) {
        setMsg({
          type: 'success',
          text: isBn ? 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে!' : 'Profile updated successfully!',
        });
        setPassword('');
        setConfirmPassword('');
        setUsernameStatus('idle');
        if (data.user) onProfileUpdated(data.user);
      } else {
        setMsg({ type: 'error', text: data.message || 'Update failed' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const usernameInputBorder =
    usernameStatus === 'available'
      ? '1.5px solid var(--success)'
      : usernameStatus === 'taken'
      ? '1.5px solid var(--danger)'
      : usernameStatus === 'checking'
      ? '1.5px solid var(--warning)'
      : '1px solid var(--border-subtle)';

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
          {isBn ? '👤 আমার প্রোফাইল ও নিরাপত্তা' : '👤 My Profile & Account Settings'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          {isBn
            ? 'আপনার প্রোফাইল ছবি, নাম, ইউজারনেম এবং পাসওয়ার্ড পরিবর্তন করুন'
            : 'Manage your profile picture, display name, login username, and password'}
        </p>
      </div>

      {msg && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '12px',
            background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
            border: `1px solid ${msg.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
            color: msg.type === 'success' ? 'var(--success)' : 'var(--danger)',
            fontWeight: '600',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {msg.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          {msg.text}
        </div>
      )}

      <div className="glass-card">
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Avatar Section */}
          <div style={{ textAlign: 'center', marginBottom: '4px' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img
                src={photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Staff'}
                alt="Profile"
                style={{
                  width: '110px',
                  height: '110px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid var(--accent)',
                  boxShadow: '0 0 24px var(--accent-glow)',
                }}
              />
              <label
                style={{
                  position: 'absolute',
                  bottom: '4px',
                  right: '4px',
                  background: 'var(--accent)',
                  color: 'var(--bg-primary)',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
                }}
              >
                <Camera size={16} />
                <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
            <div style={{ marginTop: '10px' }}>
              <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-success'}`}>
                {user?.role === 'admin' ? 'SYSTEM ADMINISTRATOR' : 'AUTHORIZED CASHIER'}
              </span>
            </div>
          </div>

          {/* Email (read-only) */}
          <div>
            <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              {isBn ? 'লগইন ইমেইল (পরিবর্তন করা যাবে না)' : 'Account Email (read-only)'}
            </label>
            <input
              type="text"
              value={user?.email || ''}
              disabled
              style={{ opacity: 0.55, cursor: 'not-allowed', background: 'rgba(0,0,0,0.2)' }}
            />
          </div>

          {/* Full Name */}
          <div>
            <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              {isBn ? 'পূর্ণ নাম' : 'Full Name'}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          {/* ─── USERNAME CHANGE SECTION ─── */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '6px', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AtSign size={15} />
              {isBn ? 'ইউজারনেম পরিবর্তন করুন' : 'Change Username'}
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--text-faint)', marginBottom: '10px' }}>
              {isBn
                ? '৩–২০ অক্ষর, শুধু অক্ষর/সংখ্যা/আন্ডারস্কোর। লগইনে ইমেইল বা ইউজারনেম উভয়ই চলবে।'
                : '3–20 chars · letters, numbers, underscore only · Used alongside email to log in'}
            </p>

            <div style={{ position: 'relative' }}>
              <AtSign
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}
              />
              <input
                type="text"
                placeholder={isBn ? 'নতুন ইউজারনেম লিখুন' : 'new_username'}
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value.replace(/\s/g, '').toLowerCase())}
                autoComplete="username"
                style={{
                  paddingLeft: '36px',
                  paddingRight: '38px',
                  fontFamily: 'var(--font-mono)',
                  border: usernameInputBorder,
                  transition: 'border-color 0.2s',
                }}
              />
              {/* Status icon on the right */}
              <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}>
                {usernameStatus === 'checking' && (
                  <Loader2 size={16} color="var(--warning)" style={{ animation: 'spin 1s linear infinite' }} />
                )}
                {usernameStatus === 'available' && <CheckCircle2 size={16} color="var(--success)" />}
                {usernameStatus === 'taken' && <XCircle size={16} color="var(--danger)" />}
              </span>
            </div>

            {/* Availability message */}
            {usernameMsg && usernameStatus !== 'idle' && (
              <p
                style={{
                  fontSize: '12px',
                  marginTop: '5px',
                  fontWeight: '600',
                  color:
                    usernameStatus === 'available'
                      ? 'var(--success)'
                      : usernameStatus === 'taken'
                      ? 'var(--danger)'
                      : 'var(--warning)',
                }}
              >
                {usernameMsg}
              </p>
            )}

            {/* Current username hint */}
            {user?.username && (
              <p style={{ fontSize: '11px', color: 'var(--text-faint)', marginTop: '5px' }}>
                {isBn ? 'বর্তমান ইউজারনেম:' : 'Current username:'}{' '}
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                  {user.username}
                </span>
              </p>
            )}
          </div>

          {/* ─── PASSWORD CHANGE SECTION ─── */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '10px', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={15} />
              {isBn ? 'পাসওয়ার্ড পরিবর্তন (ঐচ্ছিক)' : 'Change Password (optional)'}
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="password"
                placeholder={isBn ? 'নতুন পাসওয়ার্ড (যদি পরিবর্তন করতে চান)' : 'New Password (leave blank to keep current)'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {password && (
                <input
                  type="password"
                  placeholder={isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              )}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px', fontSize: '15px' }}
            disabled={isUpdating || usernameStatus === 'taken' || usernameStatus === 'checking'}
          >
            {isUpdating
              ? isBn ? 'আপডেট হচ্ছে...' : 'Saving changes...'
              : isBn ? 'প্রোফাইল সংরক্ষণ করুন' : 'SAVE PROFILE CHANGES'}
          </button>
        </form>
      </div>
    </div>
  );
}

