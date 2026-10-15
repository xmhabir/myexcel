'use client';
// Updated Coach No & Description split

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Plus,
  Trash2,
  RotateCcw,
  Cloud,
  Printer,
  FileText,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  Save,
  Check,
  TrendingUp,
  Coins,
  Copy,
} from 'lucide-react';

interface CostRow {
  coachNo?: string;
  d: string;
  q: string | number;
  r: string | number;
}

interface PrevRow {
  d: string;
  r: string | number;
}

interface MainSheetTabProps {
  user: any;
  lang: 'en' | 'bn';
  onSaved?: () => void;
  editReportData?: any;
  onClearEdit?: () => void;
  onPreparePrint?: (data: any) => void;
}

const NOTES = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

export default function MainSheetTab({
  user,
  lang,
  onSaved,
  editReportData,
  onClearEdit,
  onPreparePrint,
}: MainSheetTabProps) {
  const isBn = lang === 'bn';

  // Form states
  const [docId, setDocId] = useState<string | null>(null);
  const [sheetDate, setSheetDate] = useState<string>('');
  const [counters, setCounters] = useState<string[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<string>('');
  const [shift, setShift] = useState<string>('Morning');
  const [sales, setSales] = useState<string>('');

  const [prevRows, setPrevRows] = useState<PrevRow[]>([{ d: '', r: '' }]);
  const [costRows, setCostRows] = useState<CostRow[]>([{ coachNo: '', d: '', q: '', r: '' }]);
  const [noteData, setNoteData] = useState<Record<number, string | number>>({});

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Advanced Auto-save states
  const [autoSaveStatus, setAutoSaveStatus] = useState<
    'idle' | 'saving' | 'saved_cloud' | 'saved_local'
  >('idle');
  const [lastSavedTime, setLastSavedTime] = useState<string>('');
  const [restoredDraftInfo, setRestoredDraftInfo] = useState<string | null>(null);

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialMount = useRef(true);

  // Initialize date & counters
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSheetDate(today);

    fetch('/api/counters')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.counters) {
          const names = data.counters.map((c: any) => c.name);
          setCounters(names);
          if (!selectedLoc && names.length > 0) {
            setSelectedLoc(user?.counterLoc || names[0]);
          }
        }
      })
      .catch(() => {});
  }, [user]);

  // Load draft or edit data
  useEffect(() => {
    if (editReportData) {
      setDocId(editReportData._id);
      setSheetDate(editReportData.date);
      setSelectedLoc(editReportData.loc);
      setShift(editReportData.shift || 'Morning');
      setSales(String(editReportData.sales || ''));
      setPrevRows(
        editReportData.prevAmounts?.length > 0
          ? editReportData.prevAmounts
          : [{ d: '', r: '' }]
      );
      setCostRows(
        editReportData.costs?.length > 0 ? editReportData.costs : [{ coachNo: '', d: '', q: '', r: '' }]
      );
      setNoteData(editReportData.noteData || {});
      setRestoredDraftInfo(null);
    } else {
      const localKey = `gl_draft_${user?.uid || 'guest'}`;
      const localDraftRaw = typeof window !== 'undefined' ? localStorage.getItem(localKey) : null;

      let localLoaded = false;
      if (localDraftRaw) {
        try {
          const d = JSON.parse(localDraftRaw);
          if (d.sales || d.costs?.length > 1 || d.prevAmounts?.length > 1 || d.date) {
            if (d.date) setSheetDate(d.date);
            if (d.loc) setSelectedLoc(d.loc);
            if (d.shift) setShift(d.shift);
            if (d.sales) setSales(String(d.sales));
            if (d.costs?.length) setCostRows(d.costs);
            if (d.prevAmounts?.length) setPrevRows(d.prevAmounts);
            if (d.noteData) setNoteData(d.noteData);
            localLoaded = true;
            setRestoredDraftInfo(
              isBn
                ? 'পূর্ববর্তী ড্রাফট সফলভাবে রিস্টোর করা হয়েছে'
                : 'Previous unsaved draft auto-restored'
            );
          }
        } catch {}
      }

      fetch('/api/drafts')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.draft && !localLoaded) {
            const d = data.draft;
            if (d.date) setSheetDate(d.date);
            if (d.loc) setSelectedLoc(d.loc);
            if (d.shift) setShift(d.shift);
            if (d.sales) setSales(String(d.sales));
            if (d.costs?.length) setCostRows(d.costs);
            if (d.prevAmounts?.length) setPrevRows(d.prevAmounts);
            if (d.noteData) setNoteData(d.noteData);
            setRestoredDraftInfo(
              isBn
                ? 'ক্লাউড থেকে সংরক্ষিত ড্রাফট রিস্টোর করা হয়েছে'
                : 'Restored latest cloud auto-saved draft'
            );
          }
        })
        .catch(() => {});
    }
  }, [editReportData, user, isBn]);

  // Strict Separate Financial Calculations
  // 1. Sales & Incomes (Note cash is NEVER added to this)
  const salesVal = parseFloat(sales) || 0;

  const totalPrev = prevRows.reduce((acc, row) => {
    const r = parseFloat(String(row.r)) || 0;
    return acc + r;
  }, 0);

  // 2. Operational Costs
  const totalCost = costRows.reduce((acc, row) => {
    const q = parseFloat(String(row.q)) || 0;
    const r = parseFloat(String(row.r)) || 0;
    return acc + q * r;
  }, 0);

  // 3. Desk Note Calculator (Pure standalone counter calculator tool - NEVER merged with main cash!)
  const noteCashTotal = NOTES.reduce((acc, n) => {
    const qty = parseFloat(String(noteData[n] || 0)) || 0;
    return acc + qty * n;
  }, 0);
  const totalNotePieces = NOTES.reduce((acc, n) => {
    const qty = parseFloat(String(noteData[n] || 0)) || 0;
    return acc + qty;
  }, 0);

  // 4. Main Cash Statement Calculations:
  // Useable = Sales + Previous Income (Note cash is NEVER added here)
  const useableAmount = salesVal + totalPrev;
  // Target Deposit = What must be turned in after costs
  const targetDeposit = useableAmount - totalCost;

  // Auto-Save Effect
  useEffect(() => {
    if (docId) return;

    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const localKey = `gl_draft_${user?.uid || 'guest'}`;
    const payload = {
      date: sheetDate,
      loc: selectedLoc,
      shift,
      sales,
      costs: costRows,
      prevAmounts: prevRows,
      noteData,
      updatedAt: Date.now(),
    };

    try {
      localStorage.setItem(localKey, JSON.stringify(payload));
      setAutoSaveStatus('saving');
    } catch {}

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setLastSavedTime(timeStr);
        if (data.success) {
          setAutoSaveStatus('saved_cloud');
        } else {
          setAutoSaveStatus('saved_local');
        }
      } catch {
        setAutoSaveStatus('saved_local');
      }
    }, 800);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [sheetDate, selectedLoc, shift, sales, prevRows, costRows, noteData, docId, user]);

  // Quick tally increment
  const incrementNote = (note: number, amount: number) => {
    const current = Number(noteData[note]) || 0;
    setNoteData({
      ...noteData,
      [note]: current + amount,
    });
  };

  const addPrevRow = () => {
    setPrevRows([...prevRows, { d: '', r: '' }]);
  };

  const removePrevRow = (idx: number) => {
    const updated = prevRows.filter((_, i) => i !== idx);
    setPrevRows(updated.length ? updated : [{ d: '', r: '' }]);
  };

  const addCostRow = () => {
    setCostRows([...costRows, { coachNo: '', d: '', q: '', r: '' }]);
  };

  const removeCostRow = (idx: number) => {
    const updated = costRows.filter((_, i) => i !== idx);
    setCostRows(updated.length ? updated : [{ coachNo: '', d: '', q: '', r: '' }]);
  };

  const resetNotes = () => {
    const empty: Record<number, number> = {};
    NOTES.forEach((n) => (empty[n] = 0));
    setNoteData(empty);
  };

  const discardDraft = async () => {
    if (
      !confirm(
        isBn
          ? 'আপনি কি নিশ্চিত যে ড্রাফট মুছে নতুন শীট শুরু করবেন?'
          : 'Discard unsaved draft and start clean?'
      )
    )
      return;

    const localKey = `gl_draft_${user?.uid || 'guest'}`;
    localStorage.removeItem(localKey);
    fetch('/api/drafts', { method: 'DELETE' }).catch(() => {});

    setDocId(null);
    setSales('');
    setPrevRows([{ d: '', r: '' }]);
    setCostRows([{ coachNo: '', d: '', q: '', r: '' }]);
    resetNotes();
    setRestoredDraftInfo(null);
    setAutoSaveStatus('idle');
    if (onClearEdit) onClearEdit();
  };

  const resetSheet = () => {
    setDocId(null);
    setSales('');
    setPrevRows([{ d: '', r: '' }]);
    setCostRows([{ d: '', q: '', r: '' }]);
    resetNotes();
    if (onClearEdit) onClearEdit();
  };

  const handleSaveToCloud = async () => {
    if (!sheetDate) {
      alert(isBn ? 'অনুগ্রহ করে তারিখ নির্বাচন করুন' : 'Please select a sheet date');
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    try {
      const payload = {
        date: sheetDate,
        loc: selectedLoc || user?.counterLoc || 'Counter',
        shift,
        sales: salesVal,
        cash: targetDeposit,
        deposit: targetDeposit,
        due: 0,
        costs: costRows.map((c) => ({
          coachNo: c.coachNo || '',
          d: c.d,
          q: Number(c.q) || 0,
          r: Number(c.r) || 0,
        })),
        prevAmounts: prevRows.map((p) => ({
          d: p.d,
          r: Number(p.r) || 0,
        })),
        noteData,
      };

      const url = docId ? `/api/reports/${docId}` : '/api/reports';
      const method = docId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}

        const localKey = `gl_draft_${user?.uid || 'guest'}`;
        localStorage.removeItem(localKey);
        fetch('/api/drafts', { method: 'DELETE' }).catch(() => {});

        setStatusMessage(
          docId
            ? isBn
              ? 'স্টেটমেন্ট সফলভাবে আপডেট করা হয়েছে!'
              : 'Statement successfully updated!'
            : isBn
            ? 'ক্লাউডে সফলভাবে সংরক্ষিত হয়েছে!'
            : 'Statement saved to cloud successfully!'
        );
        resetSheet();
        if (onSaved) onSaved();
      } else {
        alert(data.message || 'Error saving report');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerPrint = () => {
    if (onPreparePrint) {
      onPreparePrint({
        sheetDate,
        manager: user?.fullName,
        location: selectedLoc,
        shift,
        sales: salesVal,
        prevAmounts: prevRows.map((p) => ({ d: p.d, r: Number(p.r) || 0 })),
        costs: costRows.map((c) => ({
          coachNo: c.coachNo || '',
          d: c.d,
          q: Number(c.q) || 0,
          r: Number(c.r) || 0,
        })),
        noteData,
        printTime: new Date().toLocaleString('en-GB'),
      });
    }
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      {/* Top Header Card with Integrated Shift & Location Details */}
      <div
        className="glass-card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          border: '1.5px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <FileText size={22} color="var(--accent)" />
              {docId
                ? isBn
                  ? '📝 স্টেটমেন্ট সম্পাদনা'
                  : '📝 Edit Cash Statement'
                : isBn
                ? '🧾 প্রধান পাতা (দৈনিক ক্যাশ হিসাব)'
                : '🧾 Daily Cash Statement'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', margin: '4px 0 0 0' }}>
              {isBn
                ? 'বাম পাশে স্টিকি নোট ক্যাশ • মাঝখানে এন্ট্রি ফর্ম • ডান পাশে স্টিকি লাইভ ক্যালকুলেটর'
                : 'Sticky Notes on Left • Form Entry in Center • Sticky Live Calculator on Right'}
            </p>
          </div>

          {/* Auto-Save Status Badge & Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {!docId && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: '700',
                  background:
                    autoSaveStatus === 'saved_cloud'
                      ? 'rgba(16, 185, 129, 0.15)'
                      : autoSaveStatus === 'saved_local'
                      ? 'rgba(56, 189, 248, 0.15)'
                      : autoSaveStatus === 'saving'
                      ? 'rgba(245, 158, 11, 0.15)'
                      : 'rgba(255, 255, 255, 0.05)',
                  color:
                    autoSaveStatus === 'saved_cloud'
                      ? 'var(--success)'
                      : autoSaveStatus === 'saved_local'
                      ? 'var(--accent)'
                      : autoSaveStatus === 'saving'
                      ? 'var(--warning)'
                      : 'var(--text-muted)',
                  border: `1px solid ${
                    autoSaveStatus === 'saved_cloud'
                      ? 'rgba(16, 185, 129, 0.35)'
                      : autoSaveStatus === 'saved_local'
                      ? 'rgba(56, 189, 248, 0.35)'
                      : autoSaveStatus === 'saving'
                      ? 'rgba(245, 158, 11, 0.35)'
                      : 'var(--border-subtle)'
                  }`,
                }}
              >
                {autoSaveStatus === 'saving' && (
                  <>
                    <Clock size={12} />
                    <span>{isBn ? 'অটো-সেভ হচ্ছে...' : 'Auto-saving...'}</span>
                  </>
                )}
                {autoSaveStatus === 'saved_cloud' && (
                  <>
                    <CheckCircle2 size={12} />
                    <span>
                      {isBn
                        ? `ক্লাউডে সংরক্ষিত (${lastSavedTime})`
                        : `Cloud Saved (${lastSavedTime})`}
                    </span>
                  </>
                )}
                {autoSaveStatus === 'saved_local' && (
                  <>
                    <Sparkles size={12} />
                    <span>
                      {isBn
                        ? `লোকাল ক্যাশড (${lastSavedTime})`
                        : `Locally Saved (${lastSavedTime})`}
                    </span>
                  </>
                )}
                {autoSaveStatus === 'idle' && (
                  <>
                    <CheckCircle2 size={12} />
                    <span>{isBn ? 'অটো-সেভ সক্রিয়' : 'Auto-save Active'}</span>
                  </>
                )}
              </div>
            )}

            <button
              className="btn btn-secondary btn-sm"
              onClick={discardDraft}
              title="Discard current draft"
              style={{ padding: '5px 10px', fontSize: '11px' }}
            >
              <RotateCcw size={12} /> {isBn ? 'ড্রাফট রিসেট' : 'Discard Draft'}
            </button>
          </div>
        </div>

        {/* Integrated Shift & Location Details Inputs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <label style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
              {isBn ? 'তারিখ (Sheet Date)' : 'Sheet Date'}
            </label>
            <input
              type="date"
              value={sheetDate}
              onChange={(e) => setSheetDate(e.target.value)}
              style={{ fontWeight: '700', padding: '8px 12px', fontSize: '13px', borderRadius: '10px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
              {isBn ? 'কাউন্টার লোকেশন (Location)' : 'Counter Location'}
            </label>
            <select
              value={selectedLoc}
              onChange={(e) => setSelectedLoc(e.target.value)}
              style={{ fontWeight: '700', padding: '8px 12px', fontSize: '13px', borderRadius: '10px' }}
            >
              <option value="">-- Select Location --</option>
              {counters.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
              {isBn ? 'ডিউটি শিফট (Shift)' : 'Duty Shift'}
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              style={{ fontWeight: '700', padding: '8px 12px', fontSize: '13px', borderRadius: '10px' }}
            >
              <option value="Morning">Morning</option>
              <option value="Evening">Evening</option>
              <option value="Morning & Evening (Both)">Morning & Evening</option>
              <option value="Night">Night</option>
            </select>
          </div>
        </div>
      </div>

      {/* Restored Draft Banner Notification */}
      <AnimatePresence>
        {restoredDraftInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              padding: '12px 18px',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
              border: '1px solid var(--accent)',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: 'var(--text-main)',
              fontSize: '13px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color="var(--accent)" />
              <span>
                <b>{isBn ? 'অটো-সেভ পুনরুদ্ধার:' : 'Auto-Save Restored:'}</b> {restoredDraftInfo}.
              </span>
            </div>
            <button
              onClick={() => setRestoredDraftInfo(null)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '15px',
                padding: '0 4px',
              }}
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {statusMessage && (
        <div
          style={{
            padding: '12px 18px',
            background: 'rgba(16, 185, 129, 0.18)',
            border: '1px solid var(--success)',
            borderRadius: '12px',
            color: 'var(--success)',
            fontWeight: '700',
            fontSize: '14px',
          }}
        >
          {statusMessage}
        </div>
      )}

      {/* 3-COLUMN WORKSTATION LAYOUT:
          Left: Sticky Cash in Hand (Notes)
          Center: Main Entry Form (Sales, Previous, Costs)
          Right: Sticky Live Calculator
      */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '320px 1fr 340px',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* ================= COLUMN 1 (LEFT): DESK NOTE CALCULATOR (STANDALONE TOOL) ================= */}
        <div
          style={{
            position: 'sticky',
            top: '80px',
            maxHeight: 'calc(100vh - 100px)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            paddingRight: '2px',
          }}
        >
          <div className="glass-card" style={{ border: '1.5px solid var(--border-hover)', padding: '18px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: '900', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Coins size={17} color="var(--accent)" />
                  {isBn ? 'নোট ক্যালকুলেটর (টুল)' : 'Note Calculator'}
                </h3>
                <small style={{ color: 'var(--text-faint)', fontSize: '11px', display: 'block' }}>
                  {isBn ? 'স্বতন্ত্র গণক যন্ত্র • মূল ক্যাশের সাথে যুক্ত নয়' : 'Independent tool • Not merged with cash'}
                </small>
              </div>

              <button
                className="btn btn-sm"
                style={{ background: 'rgba(244, 63, 94, 0.1)', color: 'var(--danger)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '3px 8px', fontSize: '11px' }}
                onClick={resetNotes}
                title="Reset note counts"
              >
                <RotateCcw size={11} /> {isBn ? 'রিসেট' : 'Reset'}
              </button>
            </div>

            {/* Total Note Cash Callout Box */}
            <div
              style={{
                background: 'rgba(56, 189, 248, 0.10)',
                border: '1.5px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '12px',
                padding: '12px 14px',
                marginBottom: '14px',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  {isBn ? 'ক্যালকুলেটর মোট' : 'CALCULATOR TOTAL'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700' }}>
                  {totalNotePieces} {isBn ? 'টি নোট' : 'notes'}
                </span>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                ৳ {noteCashTotal.toLocaleString()}
              </div>
            </div>

            {/* Compact 2-column Note Denominations */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {NOTES.map((note) => {
                const count = noteData[note] || '';
                const subtotal = (parseFloat(String(count)) || 0) * note;

                return (
                  <div
                    key={note}
                    style={{
                      background: 'var(--bg-input)',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: '900', color: 'var(--accent)' }}>
                        ৳ {note}
                      </span>
                      <small style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>
                        ৳{subtotal.toLocaleString()}
                      </small>
                    </div>

                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      <input
                        type="number"
                        placeholder="0"
                        value={count}
                        onChange={(e) => {
                          setNoteData({
                            ...noteData,
                            [note]: e.target.value === '' ? '' : Number(e.target.value),
                          });
                        }}
                        style={{ textAlign: 'center', fontWeight: '800', padding: '4px 6px', fontSize: '13px', fontFamily: 'var(--font-mono)', flex: 1 }}
                      />

                      {/* Quick +1, +5 chips */}
                      <button className="tally-chip" onClick={() => incrementNote(note, 1)} title="Add 1">
                        +1
                      </button>
                      <button className="tally-chip" onClick={() => incrementNote(note, 5)} title="Add 5">
                        +5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= COLUMN 2 (CENTER): MAIN ENTRY FORM ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

          {/* Today Total Sales Card (Sticky) */}
          <div
            className="glass-card"
            style={{
              padding: '14px 18px',
              position: 'sticky',
              top: '80px',
              zIndex: 25,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid var(--accent)',
            }}
          >
            <label style={{ fontSize: '12px', fontWeight: '900', color: 'var(--accent)', display: 'block', marginBottom: '6px', letterSpacing: '0.5px' }}>
              {isBn ? 'আজকের মোট বিক্রয় (TOTAL SALES ৳)' : 'TODAY TOTAL SALES AMOUNT (৳)'}
            </label>
            <input
              type="number"
              placeholder={isBn ? 'আজকের মোট বিক্রয় লিখুন' : 'Enter today total sales'}
              value={sales}
              onChange={(e) => setSales(e.target.value)}
              style={{
                fontSize: '18px',
                fontWeight: '900',
                fontFamily: 'var(--font-mono)',
                border: '1.5px solid var(--accent)',
                color: 'var(--accent)',
                background: 'rgba(56, 189, 248, 0.05)',
                padding: '10px 14px',
                borderRadius: '12px',
              }}
            />
          </div>

          {/* Previous Amount (Income) Card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--info)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(129, 140, 248, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>2</span>
                {isBn ? 'পূর্ববর্তী জমা (Previous Amount Income)' : 'Previous Amount (Income)'}
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={addPrevRow} style={{ padding: '5px 10px', fontSize: '12px' }}>
                <Plus size={13} /> {isBn ? 'জমা যোগ করুন' : 'Add Prev'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {prevRows.map((row, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 38px', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder={isBn ? 'বিবরণ (যেমন: পূর্বের অবশিষ্টাংশ)' : 'Item Description'}
                    value={row.d}
                    onChange={(e) => {
                      const updated = [...prevRows];
                      updated[idx].d = e.target.value;
                      setPrevRows(updated);
                    }}
                    style={{ padding: '9px 12px' }}
                  />
                  <input
                    type="number"
                    placeholder={isBn ? 'টাকা' : 'Amount (৳)'}
                    value={row.r}
                    onChange={(e) => {
                      const updated = [...prevRows];
                      updated[idx].r = e.target.value;
                      setPrevRows(updated);
                    }}
                    style={{ fontWeight: '700', fontFamily: 'var(--font-mono)', padding: '9px 12px' }}
                  />
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => removePrevRow(idx)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses & Costs Card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>3</span>
                {isBn ? 'খরচের তালিকা (Today Expenses & Costs)' : 'Daily Expenses / Costs'}
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={addCostRow} style={{ padding: '5px 10px', fontSize: '12px' }}>
                <Plus size={13} /> {isBn ? 'খরচ যোগ করুন' : 'Add Expense'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 75px 95px 90px 38px', gap: '8px', fontSize: '11px', color: 'var(--text-faint)', fontWeight: '800', textTransform: 'uppercase' }}>
                <span>{isBn ? 'কোচ নং' : 'Coach No'}</span>
                <span>{isBn ? 'বিবরণ' : 'Description'}</span>
                <span>{isBn ? 'পরিমাণ' : 'Qty'}</span>
                <span>{isBn ? 'দর (৳)' : 'Rate (৳)'}</span>
                <span style={{ textAlign: 'right' }}>{isBn ? 'মোট' : 'Total'}</span>
                <span></span>
              </div>

              {costRows.map((row, idx) => {
                const q = parseFloat(String(row.q)) || 0;
                const r = parseFloat(String(row.r)) || 0;
                const rowTotal = q * r;

                return (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 75px 95px 90px 38px', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder={isBn ? 'কোচ নং' : 'Coach No'}
                      value={row.coachNo || ''}
                      onChange={(e) => {
                        const updated = [...costRows];
                        updated[idx].coachNo = e.target.value;
                        setCostRows(updated);
                      }}
                      style={{ padding: '9px 10px', fontFamily: 'var(--font-mono)' }}
                    />
                    <input
                      type="text"
                      placeholder={isBn ? 'খরচের বিবরণ' : 'Description'}
                      value={row.d}
                      onChange={(e) => {
                        const updated = [...costRows];
                        updated[idx].d = e.target.value;
                        setCostRows(updated);
                      }}
                      style={{ padding: '9px 10px' }}
                    />
                    <input
                      type="number"
                      placeholder="Qty"
                      value={row.q}
                      onChange={(e) => {
                        const updated = [...costRows];
                        updated[idx].q = e.target.value;
                        setCostRows(updated);
                      }}
                      style={{ textAlign: 'center', fontWeight: '700', padding: '9px 6px' }}
                    />
                    <input
                      type="number"
                      placeholder="Rate"
                      value={row.r}
                      onChange={(e) => {
                        const updated = [...costRows];
                        updated[idx].r = e.target.value;
                        setCostRows(updated);
                      }}
                      style={{ textAlign: 'right', fontWeight: '700', fontFamily: 'var(--font-mono)', padding: '9px 8px' }}
                    />
                    <div style={{ fontSize: '13px', fontWeight: '800', textAlign: 'right', color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
                      ৳ {rowTotal.toLocaleString()}
                    </div>
                    <button
                      className="btn btn-danger btn-sm"
                      style={{ padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onClick={() => removeCostRow(idx)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= COLUMN 3 (RIGHT): STICKY TOTAL SUMMARY ================= */}
        <div
          style={{
            position: 'sticky',
            top: '80px',
            maxHeight: 'calc(100vh - 100px)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div className="glass-card" style={{ padding: '16px' }}>

            {/* Header — minimal */}
            <p style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-faint)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '14px' }}>
              {isBn ? 'মোট সারসংক্ষেপ' : 'Total Summary'}
            </p>

            {/* Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>{isBn ? 'বিক্রয়' : 'Sales'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>৳ {salesVal.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)' }}>{isBn ? 'পূর্ববর্তী' : 'Previous'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>৳ {totalPrev.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px', color: 'var(--info)' }}>
                <span style={{ fontWeight: '700' }}>{isBn ? 'ব্যবহারযোগ্য' : 'Useable'}</span>
                <span style={{ fontWeight: '800', fontFamily: 'var(--font-mono)' }}>৳ {useableAmount.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--warning)' }}>
                <span style={{ fontWeight: '700' }}>{isBn ? 'খরচ' : 'Costs'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>- ৳ {totalCost.toLocaleString()}</span>
              </div>

              {/* Target Deposit */}
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid var(--success)',
                  borderRadius: '10px',
                  padding: '12px',
                  marginTop: '4px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--success)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {isBn ? 'জমা লক্ষ্য' : 'Deposit'}
                </div>
                <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>
                  ৳ {targetDeposit.toLocaleString()}
                </div>
              </div>

            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '11px', fontSize: '13px' }}
                onClick={handleSaveToCloud}
                disabled={isSaving}
              >
                <Cloud size={15} />
                {isSaving
                  ? isBn ? 'সংরক্ষণ...' : 'Saving...'
                  : docId
                  ? isBn ? 'আপডেট' : 'Update'
                  : isBn ? 'সেভ' : 'Save'}
              </button>

              <button
                className="btn btn-secondary"
                style={{ width: '100%', padding: '9px', fontSize: '12px' }}
                onClick={triggerPrint}
              >
                <Printer size={14} /> {isBn ? 'প্রিন্ট' : 'Print'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
