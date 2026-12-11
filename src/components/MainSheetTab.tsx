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
  CloudUpload,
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
  isOnline?: boolean;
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
  onNewSheet?: () => void;
  onClearEdit?: () => void;
  onPreparePrint?: (data: any) => void;
}

const NOTES = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

export default function MainSheetTab({
  user,
  lang,
  onSaved,
  editReportData,
  onNewSheet,
  onClearEdit,
  onPreparePrint,
}: MainSheetTabProps) {
  const isBn = lang === 'bn';

  // Form states
  const [docId, setDocId] = useState<string | null>(null);
  const docIdRef = useRef<string | null>(null);
  const [sheetDate, setSheetDate] = useState<string>('');
  const [counters, setCounters] = useState<string[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [activeCoachRow, setActiveCoachRow] = useState<number | null>(null);
  const [selectedLoc, setSelectedLoc] = useState<string>('');
  const [shift, setShift] = useState<string>('Morning');
  const [sales, setSales] = useState<string>('');

  const [prevRows, setPrevRows] = useState<PrevRow[]>([{ d: '', r: '' }]);
  const [loanGivenRows, setLoanGivenRows] = useState<PrevRow[]>([{ d: '', r: '' }]);
  const [costRows, setCostRows] = useState<CostRow[]>([
    {
      coachNo: '',
      d: '',
      q: 1,
      r: '',
    },
  ]);
  const [noteData, setNoteData] = useState<Record<number, string | number>>({});

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Live Auto-save to Database states
  const [autoSaveStatus, setAutoSaveStatus] = useState<
    'idle' | 'saving' | 'saved_cloud'
  >('idle');
  const [lastSavedTime, setLastSavedTime] = useState<string>('');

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
      .catch(() => { });

    fetch('/api/coaches')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.coaches)) {
          setCoaches(data.coaches);
        }
      })
      .catch(() => { });
  }, [user]);

  // Load report data if provided, or initialize fresh blank sheet
  useEffect(() => {
    if (editReportData) {
      setDocId(editReportData._id);
      docIdRef.current = editReportData._id;
      setSheetDate(editReportData.date);
      setSelectedLoc(editReportData.loc);
      setShift(editReportData.shift || 'Morning');
      setSales(String(editReportData.sales || ''));
      setPrevRows(
        editReportData.prevAmounts?.length > 0
          ? editReportData.prevAmounts
          : [{ d: '', r: '' }]
      );
      setLoanGivenRows(
        editReportData.loanGiven?.length > 0
          ? editReportData.loanGiven
          : [{ d: '', r: '' }]
      );
      setCostRows(
        editReportData.costs?.length > 0
          ? editReportData.costs
          : [{ coachNo: '', d: '', q: 1, r: '' }]
      );
      setNoteData(editReportData.noteData || {});
      setAutoSaveStatus('saved_cloud');
    } else {
      setDocId(null);
      docIdRef.current = null;
      setSales('');
      setPrevRows([{ d: '', r: '' }]);
      setLoanGivenRows([{ d: '', r: '' }]);
      setCostRows([{ coachNo: '', d: '', q: 1, r: '' }]);
      setNoteData({});
      setAutoSaveStatus('idle');
      setLastSavedTime('');
    }
  }, [editReportData, user]);

  // Strict Separate Financial Calculations
  // 1. Sales & Incomes (Note cash is NEVER added to this)
  const salesVal = parseFloat(sales) || 0;

  // Helper to extract amount from row (supports direct amount or numeric entry in description field)
  const getAmountFromRow = (row: { d?: string; r?: string | number }) => {
    const directR = parseFloat(String(row?.r ?? ''));
    if (!isNaN(directR) && directR !== 0) return directR;
    const dStr = String(row?.d ?? '').trim();
    if (dStr && /^-?[0-9]+(\.[0-9]+)?$/.test(dStr)) {
      return parseFloat(dStr) || 0;
    }
    return 0;
  };

  const totalPrev = prevRows.reduce((acc, row) => {
    return acc + getAmountFromRow(row);
  }, 0);

  const totalLoanGiven = loanGivenRows.reduce((acc, row) => {
    return acc + getAmountFromRow(row);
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
  // Useable = Sales + Loan Taken (Income)
  const useableAmount = salesVal + totalPrev;
  // Target Deposit = Useable - Operational Costs - Loan Given (Expense)
  const targetDeposit = useableAmount - totalCost - totalLoanGiven;

  // Real-time Database Auto-Save Effect (Auto-saves directly to DB & shows in history)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const hasContent =
      salesVal > 0 ||
      costRows.some((c) => c.coachNo?.trim() || c.d?.trim() || Number(c.r) > 0) ||
      prevRows.some((p) => p.d?.trim() || Number(p.r) > 0) ||
      loanGivenRows.some((l) => l.d?.trim() || Number(l.r) > 0) ||
      Object.values(noteData).some((v) => Number(v) > 0);

    if (!hasContent) {
      return;
    }

    setAutoSaveStatus('saving');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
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
            d: c.d || '',
            q: Number(c.q) || 0,
            r: Number(c.r) || 0,
            isOnline: Boolean(c.isOnline),
          })),
          prevAmounts: prevRows.map((p) => {
            const amt = getAmountFromRow(p);
            const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(p.d || '').trim());
            return {
              d: isNumericD && (!p.r || p.r === '0') ? (isBn ? 'লোন জমা' : 'Loan Taken') : (p.d || (isBn ? 'লোন জমা' : 'Loan Taken')),
              r: amt,
            };
          }),
          loanGiven: loanGivenRows.map((l) => {
            const amt = getAmountFromRow(l);
            const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(l.d || '').trim());
            return {
              d: isNumericD && (!l.r || l.r === '0') ? (isBn ? 'লোন প্রদান' : 'Loan Given') : (l.d || (isBn ? 'লোন প্রদান' : 'Loan Given')),
              r: amt,
            };
          }),
          noteData,
        };

        const currentId = docIdRef.current;
        const url = currentId ? `/api/reports/${currentId}` : '/api/reports';
        const method = currentId ? 'PUT' : 'POST';

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (data.success && data.report) {
          if (!currentId) {
            docIdRef.current = data.report._id;
            setDocId(data.report._id);
          }
          if (typeof window !== 'undefined') {
            localStorage.setItem('gl_last_open_report_id', data.report._id);
          }
          const now = new Date();
          const timeStr = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          setLastSavedTime(timeStr);
          setAutoSaveStatus('saved_cloud');
          if (onSaved) onSaved();
        } else {
          setAutoSaveStatus('idle');
        }
      } catch {
        setAutoSaveStatus('idle');
      }
    }, 600);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [sheetDate, selectedLoc, shift, sales, prevRows, loanGivenRows, costRows, noteData]);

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

  const addLoanGivenRow = () => {
    setLoanGivenRows([...loanGivenRows, { d: '', r: '' }]);
  };

  const removeLoanGivenRow = (idx: number) => {
    const updated = loanGivenRows.filter((_, i) => i !== idx);
    setLoanGivenRows(updated.length ? updated : [{ d: '', r: '' }]);
  };

  const addCostRow = () => {
    setCostRows((prev) => [
      ...prev,
      {
        coachNo: '',
        d: '',
        q: 1,
        r: '',
      },
    ]);
  };

  const removeCostRow = (idx: number) => {
    const updated = costRows.filter((_, i) => i !== idx);
    setCostRows(updated.length ? updated : [{ coachNo: '', d: '', q: 1, r: '' }]);
  };

  const applyCoachPresetToRow = (item: CostRow, matched: any, coachNoValue: string): CostRow => {
    const nextQty = !item.q || Number(item.q) === 0 ? 1 : item.q;
    const baseRate = Number(matched.rate ?? 0);
    const adjustedRate = item.isOnline ? Math.max(0, baseRate - 90) : baseRate;
    return {
      ...item,
      coachNo: coachNoValue,
      d: matched.description || matched.endingPoint || '',
      r: adjustedRate,
      q: nextQty,
    };
  };

  const handleCoachNoChange = (idx: number, value: string) => {
    const trimmed = value.trim();
    const matched =
      trimmed.length >= 2
        ? coaches.find((c) => String(c.coachNo).trim() === trimmed)
        : undefined;

    setActiveCoachRow(idx);
    setCostRows((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (matched) {
          return applyCoachPresetToRow(item, matched, value);
        }
        return { ...item, coachNo: value };
      })
    );
  };

  const selectCoachPreset = (idx: number, coach: any) => {
    setCostRows((prev) =>
      prev.map((item, i) =>
        i === idx ? applyCoachPresetToRow(item, coach, coach.coachNo) : item
      )
    );
    setActiveCoachRow(null);
  };

  const toggleRowOnline = (idx: number) => {
    setCostRows((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const nextOnline = !item.isOnline;
        const currentRate = parseFloat(String(item.r));
        const hasRate = !isNaN(currentRate) && String(item.r ?? '').trim() !== '';
        let nextRate: string | number = item.r;
        if (hasRate) {
          nextRate = nextOnline ? Math.max(0, currentRate - 90) : currentRate + 90;
        }
        return {
          ...item,
          isOnline: nextOnline,
          r: nextRate,
        };
      })
    );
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
    fetch('/api/drafts', { method: 'DELETE' }).catch(() => { });

    setDocId(null);
    docIdRef.current = null;
    setSales('');
    setPrevRows([{ d: '', r: '' }]);
    setLoanGivenRows([{ d: '', r: '' }]);
    setCostRows([{ coachNo: '', d: '', q: 1, r: '' }]);
    resetNotes();
    setAutoSaveStatus('idle');
    if (onClearEdit) onClearEdit();
  };

  const resetSheet = () => {
    setDocId(null);
    docIdRef.current = null;
    setSales('');
    setPrevRows([{ d: '', r: '' }]);
    setLoanGivenRows([{ d: '', r: '' }]);
    setCostRows([{ coachNo: '', d: '', q: 1, r: '' }]);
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
          isOnline: Boolean(c.isOnline),
        })),
        prevAmounts: prevRows.map((p) => {
          const amt = getAmountFromRow(p);
          const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(p.d || '').trim());
          return {
            d: isNumericD && (!p.r || p.r === '0') ? (isBn ? 'লোন জমা' : 'Loan Taken') : (p.d || (isBn ? 'লোন জমা' : 'Loan Taken')),
            r: amt,
          };
        }),
        loanGiven: loanGivenRows.map((l) => {
          const amt = getAmountFromRow(l);
          const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(l.d || '').trim());
          return {
            d: isNumericD && (!l.r || l.r === '0') ? (isBn ? 'লোন প্রদান' : 'Loan Given') : (l.d || (isBn ? 'লোন প্রদান' : 'Loan Given')),
            r: amt,
          };
        }),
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
        } catch { }

        const localKey = `gl_draft_${user?.uid || 'guest'}`;
        localStorage.removeItem(localKey);
        fetch('/api/drafts', { method: 'DELETE' }).catch(() => { });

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
        manager: user?.fullName || user?.username,
        fullName: user?.fullName || user?.username,
        username: user?.username || user?.fullName,
        location: selectedLoc,
        shift,
        sales: salesVal,
        prevAmounts: prevRows.map((p) => {
          const amt = getAmountFromRow(p);
          const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(p.d || '').trim());
          return {
            d: isNumericD && (!p.r || p.r === '0') ? (isBn ? 'লোন জমা' : 'Loan Taken') : (p.d || (isBn ? 'লোন জমা' : 'Loan Taken')),
            r: amt,
          };
        }),
        loanGiven: loanGivenRows.map((l) => {
          const amt = getAmountFromRow(l);
          const isNumericD = /^-?[0-9]+(\.[0-9]+)?$/.test(String(l.d || '').trim());
          return {
            d: isNumericD && (!l.r || l.r === '0') ? (isBn ? 'লোন প্রদান' : 'Loan Given') : (l.d || (isBn ? 'লোন প্রদান' : 'Loan Given')),
            r: amt,
          };
        }),
        costs: costRows.map((c) => ({
          coachNo: c.coachNo || '',
          d: c.d,
          q: Number(c.q) || 0,
          r: Number(c.r) || 0,
          isOnline: Boolean(c.isOnline),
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
                    : autoSaveStatus === 'saving'
                      ? 'rgba(245, 158, 11, 0.15)'
                      : 'rgba(255, 255, 255, 0.05)',
                color:
                  autoSaveStatus === 'saved_cloud'
                    ? 'var(--success)'
                    : autoSaveStatus === 'saving'
                      ? 'var(--warning)'
                      : 'var(--text-muted)',
                border: `1px solid ${autoSaveStatus === 'saved_cloud'
                  ? 'rgba(16, 185, 129, 0.35)'
                  : autoSaveStatus === 'saving'
                    ? 'rgba(245, 158, 11, 0.35)'
                    : 'var(--border-subtle)'
                  }`,
              }}
            >
              {autoSaveStatus === 'saving' && (
                <>
                  <Clock size={12} />
                  <span>{isBn ? 'ডাটাবেজে সেভ হচ্ছে...' : 'Saving to Database...'}</span>
                </>
              )}
              {autoSaveStatus === 'saved_cloud' && (
                <>
                  <CheckCircle2 size={12} />
                  <span>
                    {isBn
                      ? `ডাটাবেজে সংরক্ষিত (${lastSavedTime})`
                      : `DB Auto-saved (${lastSavedTime})`}
                  </span>
                </>
              )}
              {autoSaveStatus === 'idle' && (
                <>
                  <CheckCircle2 size={12} />
                  <span>{isBn ? 'ডাটাবেজ অটো-সেভ সক্রিয়' : 'DB Auto-save Active'}</span>
                </>
              )}
            </div>

            {onNewSheet && (
              <button
                className="btn btn-primary btn-sm"
                onClick={onNewSheet}
                title="Create a brand new blank sheet"
                style={{ padding: '6px 14px', fontSize: '12px', fontWeight: '800' }}
              >
                <Plus size={13} /> {isBn ? 'নতুন শীট' : '+ New Sheet'}
              </button>
            )}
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
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '12px',
                padding: '12px 14px',
                marginBottom: '14px',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  {isBn ? 'ক্যালকুলেটর মোট' : 'CALCULATOR TOTAL'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700' }}>
                  {totalNotePieces} {isBn ? 'টি নোট' : 'notes'}
                </span>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-main)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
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
              boxShadow: 'var(--shadow-card)',
              border: '1px solid var(--border-hover)',
            }}
          >
            <label style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>1</span>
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
                border: '1px solid var(--border-hover)',
                color: 'var(--text-main)',
                background: 'var(--bg-input)',
                padding: '10px 14px',
                borderRadius: '12px',
              }}
            />
          </div>

          {/* Previous Amount (Income) Card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>2</span>
                {isBn ? 'লোন নেওয়া হয়েছে (Loan Taken Income)' : 'Loan Taken (Income)'}
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={addPrevRow} style={{ padding: '5px 10px', fontSize: '12px' }}>
                <Plus size={13} /> {isBn ? 'জমা যোগ করুন' : 'Add Prev'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 38px', gap: '8px', fontSize: '11px', color: 'var(--text-faint)', fontWeight: '800', textTransform: 'uppercase' }}>
                <span>{isBn ? 'বিবরণ (কার থেকে নেওয়া)' : 'Description / Source'}</span>
                <span>{isBn ? 'টাকা (৳)' : 'Amount (৳)'}</span>
                <span></span>
              </div>
              {prevRows.map((row, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 38px', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder={isBn ? 'কার কাছ থেকে নেওয়া (নাম/বিবরণ)' : 'Person / Source Description'}
                    value={row.d}
                    onChange={(e) => {
                      const value = e.target.value;
                      setPrevRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, d: value } : item))
                      );
                    }}
                    style={{ padding: '9px 12px' }}
                  />
                  <input
                    type="number"
                    placeholder={isBn ? 'টাকা (৳)' : 'Amount (৳)'}
                    value={row.r}
                    onChange={(e) => {
                      const value = e.target.value;
                      setPrevRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, r: value } : item))
                      );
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

          {/* Loan Given (Expense) Card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>3</span>
                {isBn ? 'লোন দেওয়া হয়েছে (Loan Given Expense)' : 'Loan Given (Expense)'}
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={addLoanGivenRow} style={{ padding: '5px 10px', fontSize: '12px' }}>
                <Plus size={13} /> {isBn ? 'খরচ যোগ করুন' : 'Add Loan Given'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 38px', gap: '8px', fontSize: '11px', color: 'var(--text-faint)', fontWeight: '800', textTransform: 'uppercase' }}>
                <span>{isBn ? 'বিবরণ (কাকে দেওয়া হয়েছে)' : 'Description / Recipient'}</span>
                <span>{isBn ? 'টাকা (৳)' : 'Amount (৳)'}</span>
                <span></span>
              </div>
              {loanGivenRows.map((row, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 38px', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder={isBn ? 'কাকে দেওয়া হয়েছে (নাম/বিবরণ)' : 'Person / Recipient Description'}
                    value={row.d}
                    onChange={(e) => {
                      const value = e.target.value;
                      setLoanGivenRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, d: value } : item))
                      );
                    }}
                    style={{ padding: '9px 12px' }}
                  />
                  <input
                    type="number"
                    placeholder={isBn ? 'টাকা (৳)' : 'Amount (৳)'}
                    value={row.r}
                    onChange={(e) => {
                      const value = e.target.value;
                      setLoanGivenRows((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, r: value } : item))
                      );
                    }}
                    style={{ fontWeight: '700', fontFamily: 'var(--font-mono)', padding: '9px 12px' }}
                  />
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => removeLoanGivenRow(idx)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Expenses & Costs Card */}

          <div className="glass-card" style={{ overflow: 'visible', zIndex: 20 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h3
                style={{
                  fontSize: '15px',
                  fontWeight: '800',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'var(--text-main)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                  }}
                >
                  4
                </span>
                {isBn
                  ? 'খরচের তালিকা (Today Expenses & Costs)'
                  : 'Daily Expenses / Costs'}
              </h3>

              <button
                className="btn btn-secondary btn-sm"
                onClick={addCostRow}
                style={{ padding: '5px 10px', fontSize: '12px' }}
              >
                <Plus size={13} /> {isBn ? 'খরচ যোগ করুন' : 'Add Expense'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 1fr 68px 88px 66px 85px 36px',
                  gap: '8px',
                  fontSize: '11px',
                  color: 'var(--text-faint)',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                }}
              >
                <span>{isBn ? 'কোচ নং' : 'Coach No'}</span>
                <span>{isBn ? 'বিবরণ' : 'Description'}</span>
                <span>{isBn ? 'পরিমাণ' : 'Qty'}</span>
                <span>{isBn ? 'দর (৳)' : 'Rate (৳)'}</span>
                <span style={{ textAlign: 'center' }}>{isBn ? 'অনলাইন' : 'Online'}</span>
                <span style={{ textAlign: 'right' }}>
                  {isBn ? 'মোট' : 'Total'}
                </span>
                <span></span>
              </div>

              {costRows.map((row, idx) => {
                const q = parseFloat(String(row.q)) || 0;
                const r = parseFloat(String(row.r)) || 0;
                const rowTotal = q * r;

                return (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '110px 1fr 68px 88px 66px 85px 36px',
                      gap: '8px',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        placeholder={isBn ? 'কোচ নং' : 'Coach No'}
                        value={row.coachNo || ''}
                        onFocus={() => setActiveCoachRow(idx)}
                        onBlur={() => {
                          setTimeout(() => {
                            setActiveCoachRow((prev) => (prev === idx ? null : prev));
                          }, 120);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setActiveCoachRow(null);
                        }}
                        onChange={(e) => handleCoachNoChange(idx, e.target.value)}
                        style={{
                          padding: '9px 10px',
                          fontFamily: 'var(--font-mono)',
                          width: '100%',
                        }}
                      />

                      {activeCoachRow === idx &&
                        String(row.coachNo || '').trim().length >= 2 &&
                        (() => {
                          const query = String(row.coachNo || '').trim().toLowerCase();
                          const matches = coaches.filter((c) =>
                            String(c.coachNo || '').trim().toLowerCase().startsWith(query)
                          );
                          if (matches.length === 0) return null;
                          return (
                            <div
                              style={{
                                position: 'absolute',
                                top: 'calc(100% + 4px)',
                                left: 0,
                                minWidth: '300px',
                                maxHeight: '220px',
                                overflowY: 'auto',
                                background: 'var(--bg-input)',
                                border: '1px solid var(--border-hover)',
                                borderRadius: '10px',
                                boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
                                zIndex: 100,
                                padding: '4px',
                              }}
                            >
                              {matches.map((c) => (
                                <button
                                  key={c._id || c.coachNo}
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    selectCoachPreset(idx, c);
                                  }}
                                  style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '8px 10px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--text-main)',
                                    borderRadius: '7px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '10px',
                                    fontSize: '12px',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'transparent';
                                  }}
                                >
                                  <div>
                                    <span style={{ fontWeight: '800', fontFamily: 'var(--font-mono)' }}>
                                      {c.coachNo}
                                    </span>
                                    <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>
                                      {c.startingPoint} → {c.endingPoint} ({c.departure})
                                    </span>
                                  </div>
                                  <span style={{ fontWeight: '800', fontFamily: 'var(--font-mono)', color: 'var(--warning)' }}>
                                    ৳{c.rate}
                                  </span>
                                </button>
                              ))}
                            </div>
                          );
                        })()}
                    </div>

                    <input
                      type="text"
                      placeholder={isBn ? 'খরচের বিবরণ' : 'Description'}
                      value={row.d ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCostRows((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, d: value } : item
                          )
                        );
                      }}
                      style={{ padding: '9px 10px' }}
                    />

                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="Qty"
                      value={row.q ?? 1}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCostRows((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, q: value } : item
                          )
                        );
                      }}
                      style={{
                        textAlign: 'center',
                        fontWeight: '700',
                        padding: '9px 6px',
                      }}
                    />

                    <input
                      type="number"
                      placeholder="Rate"
                      value={row.r ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCostRows((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, r: value } : item
                          )
                        );
                      }}
                      style={{
                        textAlign: 'right',
                        fontWeight: '700',
                        fontFamily: 'var(--font-mono)',
                        padding: '9px 8px',
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => toggleRowOnline(idx)}
                      title={isBn ? 'অনলাইন হলে ৯০৳ কমবে' : 'Toggle Online (-৳90 line cost)'}
                      style={{
                        padding: '8px 6px',
                        fontSize: '11px',
                        fontWeight: '800',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        border: row.isOnline
                          ? '1px solid var(--success)'
                          : '1px solid var(--border-subtle)',
                        background: row.isOnline
                          ? 'rgba(16, 185, 129, 0.16)'
                          : 'rgba(255, 255, 255, 0.04)',
                        color: row.isOnline ? 'var(--success)' : 'var(--text-faint)',
                        transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                      }}
                    >
                      {row.isOnline ? (isBn ? 'অনলাইন' : 'Online') : (isBn ? 'অফ' : 'Off')}
                    </button>

                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: '800',
                        textAlign: 'right',
                        color: 'var(--text-main)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      ৳ {rowTotal.toLocaleString()}
                    </div>

                    <button
                      className="btn btn-danger btn-sm"
                      style={{
                        padding: '0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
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
                <span style={{ color: 'var(--text-muted)' }}>{isBn ? 'লোন নেওয়া (জমা)' : 'Loan Taken'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>+ ৳ {totalPrev.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px', color: 'var(--text-main)' }}>
                <span style={{ fontWeight: '700' }}>{isBn ? 'ব্যবহারযোগ্য' : 'Useable'}</span>
                <span style={{ fontWeight: '800', fontFamily: 'var(--font-mono)' }}>৳ {useableAmount.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-main)' }}>
                <span style={{ fontWeight: '700' }}>{isBn ? 'লোন দেওয়া (খরচ)' : 'Loan Given'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>- ৳ {totalLoanGiven.toLocaleString()}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-main)' }}>
                <span style={{ fontWeight: '700' }}>{isBn ? 'দৈনিক খরচ' : 'Daily Costs'}</span>
                <span style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>- ৳ {totalCost.toLocaleString()}</span>
              </div>

              {/* Target Deposit */}
              <div
                style={{
                  background: 'var(--text-main)',
                  color: 'var(--bg-primary)',
                  borderRadius: '10px',
                  padding: '12px',
                  marginTop: '4px',
                  textAlign: 'center',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: '800', opacity: 0.85, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {isBn ? 'জমা লক্ষ্য' : 'Deposit'}
                </div>
                <div style={{ fontSize: '24px', fontWeight: '900', fontFamily: 'var(--font-mono)' }}>
                  ৳ {targetDeposit.toLocaleString()}
                </div>
              </div>

            </div>

            {/* Live Auto-Save to Database Status & Print */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background:
                    autoSaveStatus === 'saving'
                      ? 'rgba(245, 158, 11, 0.12)'
                      : 'rgba(16, 185, 129, 0.12)',
                  border:
                    autoSaveStatus === 'saving'
                      ? '1.5px solid rgba(245, 158, 11, 0.35)'
                      : '1.5px solid rgba(16, 185, 129, 0.35)',
                  color: autoSaveStatus === 'saving' ? 'var(--warning)' : 'var(--success)',
                  fontSize: '12px',
                  fontWeight: '800',
                  textAlign: 'center',
                  boxShadow:
                    autoSaveStatus === 'saving'
                      ? '0 0 12px rgba(245, 158, 11, 0.2)'
                      : '0 0 12px rgba(16, 185, 129, 0.15)',
                  transition: 'all 0.2s ease',
                }}
              >
                {autoSaveStatus === 'saving' ? (
                  <>
                    <CloudUpload size={15} />
                    <span>{isBn ? 'ডাটাবেজে সেভ হচ্ছে...' : 'Saving to Database...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} color="var(--success)" />
                    <span>
                      {lastSavedTime
                        ? `${isBn ? 'ডাটাবেজে সংরক্ষিত' : 'Auto-saved to DB'} (${lastSavedTime})`
                        : isBn
                          ? 'ডাটাবেজ অটো-সেভ সক্রিয়'
                          : 'Auto-save to DB Active'}
                    </span>
                  </>
                )}
              </div>

              <button
                className="btn btn-secondary"
                style={{ width: '100%', padding: '10px', fontSize: '13px', fontWeight: '700' }}
                onClick={triggerPrint}
              >
                <Printer size={15} /> {isBn ? 'প্রিন্ট রশিদ' : 'Print Sheet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}