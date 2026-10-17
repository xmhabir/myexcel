'use client';

import React, { useState, useEffect } from 'react';
import { Clock, MapPin, CheckCircle, Navigation, Calendar } from 'lucide-react';

interface AttendanceTabProps {
  user: any;
  lang: 'en' | 'bn';
}

export default function AttendanceTab({ user, lang }: AttendanceTabProps) {
  const isBn = lang === 'bn';

  const [records, setRecords] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchAttendance = () => {
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.records) {
          setRecords(data.records);
        }
      });
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleMarkAttendance = () => {
    setIsSubmitting(true);
    setStatusMsg(null);

    const postAttendance = async (coords?: { latitude: number; longitude: number }) => {
      try {
        const res = await fetch('/api/attendance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(coords || {}),
        });
        const data = await res.json();
        if (data.success) {
          setStatusMsg(
            isBn
              ? 'আপনার উপস্থিতি সফলভাবে রেকর্ড করা হয়েছে!'
              : 'Attendance punch successfully recorded!'
          );
          fetchAttendance();
        } else {
          alert(data.message || 'Failed to record attendance');
        }
      } catch (err: any) {
        alert(err.message);
      } finally {
        setIsSubmitting(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          postAttendance({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {
          // If user denies or unavailable, still mark attendance
          postAttendance();
        },
        { timeout: 5000 }
      );
    } else {
      postAttendance();
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
          {isBn ? '🕒 কর্মচারী উপস্থিতি ও শিফট চেক-ইন' : '🕒 Daily Attendance & Duty Punch'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          {isBn
            ? 'ডিউটি শুরু করার পূর্বে উপস্থিতি চেক-ইন বাটন চাপুন (জিও-লোকেশন ট্র্যাকিং সমর্থিত)'
            : 'Record your arrival punch before opening counter cash statements (with GPS coordinates support)'}
        </p>
      </div>

      {statusMsg && (
        <div style={{ padding: '14px 20px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--success)', borderRadius: '12px', color: 'var(--success)', fontWeight: '600' }}>
          {statusMsg}
        </div>
      )}

      {/* Check-in Action Card */}
      <div className="glass-card" style={{ textAlign: 'center', padding: '36px 24px' }}>
        <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.08)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <Clock size={36} />
        </div>

        <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '6px' }}>
          {isBn ? 'কাউন্টার ডিউটি চেক-ইন' : 'Counter Shift Check-In'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '450px', margin: '0 auto 20px' }}>
          {user?.fullName} • {user?.counterLoc || 'Counter Station'}
        </p>

        <button
          className="btn btn-primary"
          style={{ padding: '14px 36px', fontSize: '16px', margin: '0 auto' }}
          onClick={handleMarkAttendance}
          disabled={isSubmitting}
        >
          <Navigation size={18} />
          {isSubmitting
            ? isBn
              ? 'রেকর্ড হচ্ছে...'
              : 'Verifying GPS & Recording...'
            : isBn
            ? 'উপস্থিতি চেক-ইন সম্পন্ন করুন'
            : 'CHECK IN NOW'}
        </button>
      </div>

      {/* Attendance History */}
      <div className="glass-card">
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px' }}>
          {isBn ? 'উপস্থিতি রেকর্ড লগ' : 'Attendance Punch History'}
        </h3>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{isBn ? 'কর্মচারী' : 'Staff Member'}</th>
                <th>{isBn ? 'তারিখ' : 'Date'}</th>
                <th>{isBn ? 'সময়' : 'Punch Time'}</th>
                <th>{isBn ? 'কাউন্টার' : 'Counter Location'}</th>
                <th>{isBn ? 'জিপিএস স্থানাঙ্ক' : 'GPS Coordinates'}</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    {isBn ? 'কোনো উপস্থিতি রেকর্ড পাওয়া যায়নি' : 'No attendance punches found yet'}
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <b>{r.name}</b>
                    </td>
                    <td>{r.date}</td>
                    <td>
                      <span className="badge badge-success">
                        <Clock size={11} /> {r.time}
                      </span>
                    </td>
                    <td>{r.counterLoc || 'Counter'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                      {r.latitude && r.longitude ? (
                        <span>
                          📍 {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-faint)' }}>Station terminal punch</span>
                      )}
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
