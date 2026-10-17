'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  MapPin,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Download,
  Search,
  Filter,
  UserPlus,
  Trash2,
  Save,
  CheckCircle,
  XCircle,
  Edit3,
  Printer,
  Plus,
  Loader2,
} from 'lucide-react';

interface AdminTabProps {
  user: any;
  lang: 'en' | 'bn';
  onEditReport: (report: any) => void;
  onPrintReport: (report: any) => void;
}

export default function AdminTab({ user, lang, onEditReport, onPrintReport }: AdminTabProps) {
  const isBn = lang === 'bn';

  // State
  const [analytics, setAnalytics] = useState<any>(null);
  const [masterReports, setMasterReports] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [counters, setCounters] = useState<string[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState<boolean>(true);

  // Filter states
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterStaff, setFilterStaff] = useState<string>('');

  // New staff form state
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPosition, setNewPosition] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // New counter state
  const [newCounterName, setNewCounterName] = useState('');

  // Editable staff changes mapping
  const [staffEdits, setStaffEdits] = useState<Record<string, any>>({});

  // Fetch initial data
  const loadData = async () => {
    setIsLoadingStaff(true);
    try {
      // 1. Analytics
      fetch('/api/analytics')
        .then((r) => r.json())
        .then((aData) => { if (aData?.success) setAnalytics(aData.analytics); })
        .catch(() => {});

      // 2. Staff List
      const uRes = await fetch('/api/admin/users').catch(() => null);
      if (uRes) {
        const uData = await uRes.json().catch(() => null);
        if (uData?.success && uData.users) {
          setStaffList(uData.users);
        }
      }

      // 3. Counters
      fetch('/api/counters')
        .then((r) => r.json())
        .then((cData) => {
          if (cData?.success && cData.counters) {
            setCounters(cData.counters.map((c: any) => c.name));
          }
        })
        .catch(() => {});

      // 4. Reports
      loadReports();
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoadingStaff(false);
    }
  };

  const loadReports = async () => {
    try {
      let url = '/api/reports?scope=admin';
      if (filterDate) url += `&date=${filterDate}`;
      if (filterStaff) url += `&staff=${encodeURIComponent(filterStaff)}`;

      const rRes = await fetch(url);
      const rData = await rRes.json();
      if (rData.success) setMasterReports(rData.reports || []);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApplyFilter = () => {
    loadReports();
  };

  const handleResetFilter = () => {
    setFilterDate('');
    setFilterStaff('');
    fetch('/api/reports?scope=admin')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setMasterReports(data.reports || []);
      });
  };

  // Staff management actions
  const handleStaffFieldChange = (id: string, field: string, value: any) => {
    setStaffEdits((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        [field]: value,
      },
    }));
  };

  const handleSaveStaff = async (staffId: string) => {
    const edits = staffEdits[staffId];
    if (!edits) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: staffId, ...edits }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Staff data successfully updated!');
        setStaffEdits((prev) => {
          const cp = { ...prev };
          delete cp[staffId];
          return cp;
        });
        loadData();
      } else {
        alert(data.message || 'Error updating staff');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteStaff = async (staffId: string, name: string) => {
    if (!confirm(`Permanently remove employee account "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/users?id=${staffId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert('Employee deleted');
        loadData();
      } else {
        alert(data.message);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRegisterStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail || !newPassword) {
      alert('Please fill name, email and password');
      return;
    }

    setIsRegistering(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newName,
          username: newUsername || undefined,
          email: newEmail,
          password: newPassword,
          position: newPosition,
          counterLoc: newLoc,
          role: 'staff',
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Staff registered successfully!');
        setNewName('');
        setNewUsername('');
        setNewEmail('');
        setNewPassword('');
        setNewPosition('');
        setNewLoc('');
        loadData();
      } else {
        alert(data.message || 'Failed to add staff');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  // Counter management
  const handleAddCounter = async () => {
    if (!newCounterName.trim()) return;

    try {
      const res = await fetch('/api/counters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCounterName.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setNewCounterName('');
        loadData();
      }
    } catch {}
  };

  const handleDeleteCounter = async (name: string) => {
    if (!confirm(`Delete counter location "${name}"?`)) return;
    try {
      const res = await fetch(`/api/counters?name=${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        loadData();
      }
    } catch {}
  };

  // Delete report
  const handleDeleteReport = async (id: string) => {
    if (!confirm('Are you sure you want to delete this statement record?')) return;
    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert('Report deleted');
        loadReports();
      }
    } catch {}
  };

  // Export to Excel / CSV
  const handleExportCSV = () => {
    if (masterReports.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Manager', 'Date', 'Time', 'Location', 'Shift', 'Sales', 'Cost', 'Cash', 'Due'];
    const rows = masterReports.map((r) => [
      `"${r.manager || ''}"`,
      `"${r.date}"`,
      `"${r.sheetTime || ''}"`,
      `"${r.loc || ''}"`,
      `"${r.shift || ''}"`,
      r.sales || 0,
      r.cost || 0,
      r.cash || 0,
      r.due || 0,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `My_Excel_Reports_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '900', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield size={28} color="var(--accent)" />
            {isBn ? '👑 কেন্দ্রীয় প্রশাসনিক কন্ট্রোল প্যানেল' : '👑 Central Executive Admin Console'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {isBn
              ? 'সকল কাউন্টারের মোট রাজস্ব, বকেয়া নিরীক্ষা, কর্মচারী ও লোকেশন ব্যবস্থাপনা'
              : 'Fleet-wide financial auditing, staff credential governance & branch counter configuration'}
          </p>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
          <Download size={14} /> {isBn ? 'এক্সেল / CSV ডাউনলোড' : 'Export Excel / CSV'}
        </button>
      </div>

      {/* Analytics KPI Ribbon */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="glass-card">
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
            {isBn ? 'সকল কাউন্টারের মোট বিক্রয়' : 'Fleet Total Sales'}
          </span>
          <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--accent)', marginTop: '4px' }}>
            ৳ {(analytics?.totalSales || 0).toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '11px' }}>
            {analytics?.totalReports || 0} {isBn ? 'টি অনুমোদিত শীট' : 'audited sheets'}
          </small>
        </div>

        <div className="glass-card" style={{ border: '1px solid rgba(244, 63, 94, 0.3)' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--danger)' }}>
            {isBn ? 'সর্বমোট বকেয়া (Unsettled Due)' : 'Total Outstanding Due'}
          </span>
          <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--danger)', marginTop: '4px' }}>
            ৳ {(analytics?.totalDue || 0).toLocaleString()}
          </div>
          <small style={{ color: 'var(--danger)', fontSize: '11px' }}>
            {isBn ? 'কাউন্টার ঘাটতি হিসাব' : 'Discrepancy audit total'}
          </small>
        </div>

        <div className="glass-card">
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--warning)' }}>
            {isBn ? 'সর্বমোট খরচ (Fleet Cost)' : 'Total Operational Cost'}
          </span>
          <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--warning)', marginTop: '4px' }}>
            ৳ {(analytics?.totalCost || 0).toLocaleString()}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '11px' }}>
            {isBn ? 'তেল, মেরামত ও বিবিধ খরচ' : 'Fuel, maintenance & terminal fees'}
          </small>
        </div>

        <div className="glass-card">
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--success)' }}>
            {isBn ? 'সক্রিয় কর্মচারী সংখ্যা' : 'Active Duty Staff'}
          </span>
          <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--success)', marginTop: '4px' }}>
            {analytics?.activeStaffCount || 0} / {analytics?.staffCount || 0}
          </div>
          <small style={{ color: 'var(--text-faint)', fontSize: '11px' }}>
            {counters.length} {isBn ? 'টি সক্রিয় কাউন্টার শাখা' : 'branch counters'}
          </small>
        </div>
      </div>

      {/* Master History (All Staff) */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '17px', fontWeight: '800' }}>
              🌍 {isBn ? 'মাস্টার হিস্ট্রি (সকল কর্মচারীর হিসাব)' : 'Master Cash History (All Staff)'}
            </h3>
            <small style={{ color: 'var(--text-muted)' }}>
              {isBn ? 'তারিখ ও ক্যাশিয়ার অনুসারে ফিল্টার ও নিরীক্ষা করুন' : 'Filter by date and staff cashier for complete transparency'}
            </small>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{ width: '150px', padding: '8px 12px', fontSize: '13px' }}
            />

            <select
              value={filterStaff}
              onChange={(e) => setFilterStaff(e.target.value)}
              style={{ width: '180px', padding: '8px 12px', fontSize: '13px' }}
            >
              <option value="">-- {isBn ? 'সকল স্টাফ' : 'All Staff'} --</option>
              {staffList
                .filter((s) => s.role !== 'admin')
                .map((s) => (
                  <option key={s._id} value={s.fullName}>
                    {s.fullName}
                  </option>
                ))}
            </select>

            <button className="btn btn-primary btn-sm" onClick={handleApplyFilter}>
              <Filter size={14} /> {isBn ? 'ফিল্টার প্রয়োগ' : 'Apply'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleResetFilter}>
              {isBn ? 'রিসেট' : 'Reset'}
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{isBn ? 'ম্যানেজার / ক্যাশিয়ার' : 'Manager / Staff'}</th>
                <th>{isBn ? 'তারিখ' : 'Date'}</th>
                <th>{isBn ? 'সময়' : 'Time'}</th>
                <th>{isBn ? 'কাউন্টার' : 'Location'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'বিক্রয়' : 'Sales'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'খরচ' : 'Cost'}</th>
                <th style={{ textAlign: 'right' }}>{isBn ? 'বকেয়া' : 'Due'}</th>
                <th style={{ textAlign: 'center' }}>{isBn ? 'অ্যাকশন' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {masterReports.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    {isBn ? 'কোনো রেকর্ড পাওয়া যায়নি' : 'No records found matching filters'}
                  </td>
                </tr>
              ) : (
                masterReports.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <b style={{ color: 'var(--accent)' }}>{r.manager || 'N/A'}</b>
                    </td>
                    <td>{r.date}</td>
                    <td style={{ color: 'var(--text-faint)', fontSize: '12px' }}>{r.sheetTime || ''}</td>
                    <td>{r.loc}</td>
                    <td style={{ textAlign: 'right', fontWeight: '700' }}>৳ {Number(r.sales).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--warning)' }}>৳ {Number(r.cost).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: Number(r.due) > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: '800' }}>
                      ৳ {Number(r.due).toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 8px' }}
                          title="Edit"
                          onClick={() => onEditReport(r)}
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '4px 8px' }}
                          title="Print"
                          onClick={() => onPrintReport(r)}
                        >
                          <Printer size={12} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ padding: '4px 8px' }}
                          title="Delete"
                          onClick={() => handleDeleteReport(r._id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2 Column: Staff Console & Counter Manager */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px', alignItems: 'start' }}>
        {/* Left: Staff Management Console */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card">
            <h3 style={{ fontSize: '17px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={20} color="var(--accent)" />
              {isBn ? 'কর্মচারী একাউন্ট ও পারমিশন কন্ট্রোল' : 'Staff Management Console'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {isLoadingStaff ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '50px 20px', gap: '14px' }}>
                  <Loader2 className="spinner-icon" size={32} strokeWidth={2.6} color="var(--text-main)" />
                  <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-muted)' }}>
                    {isBn ? 'কর্মচারীদের তথ্য লোড হচ্ছে...' : 'Loading Staff Management Console...'}
                  </span>
                </div>
              ) : staffList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <Users size={36} style={{ margin: '0 auto 12px', opacity: 0.35 }} />
                  <p style={{ fontWeight: '800', fontSize: '14px', color: 'var(--text-main)' }}>
                    {isBn ? 'কোনো কর্মচারী পাওয়া যায়নি' : 'No Staff Members Registered'}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-faint)', marginTop: '4px' }}>
                    {isBn ? 'নতুন কর্মচারী যোগ করতে ডান পাশের ফর্ম ব্যবহার করুন' : 'Use the form on the right to register a new employee.'}
                  </p>
                </div>
              ) : (
                (staffList.filter((s) => s.role !== 'admin').length > 0
                  ? staffList.filter((s) => s.role !== 'admin')
                  : staffList
                ).map((staff) => {
                  const edits = staffEdits[staff._id] || {};
                  const currentStatus = edits.status !== undefined ? edits.status : staff.status;
                  const currentName = edits.fullName !== undefined ? edits.fullName : staff.fullName;
                  const currentEmail = edits.email !== undefined ? edits.email : staff.email;
                  const currentLoc = edits.counterLoc !== undefined ? edits.counterLoc : staff.counterLoc || '';
                  const currentPos = edits.position !== undefined ? edits.position : staff.position || '';

                  return (
                    <div
                      key={staff._id}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '14px',
                        padding: '16px',
                        display: 'grid',
                        gridTemplateColumns: '80px 1fr 160px',
                        gap: '16px',
                        alignItems: 'center',
                        position: 'relative',
                      }}
                    >
                      {/* Status indicator dot */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: currentStatus === 'On' ? 'var(--success)' : 'var(--danger)',
                          boxShadow: `0 0 10px ${currentStatus === 'On' ? 'var(--success)' : 'var(--danger)'}`,
                        }}
                      />

                      {/* Photo & Role */}
                      <div style={{ textAlign: 'center' }}>
                        <img
                          src={staff.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(staff.fullName)}`}
                          alt={staff.fullName}
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '12px',
                            objectFit: 'cover',
                            border: '2px solid var(--accent)',
                          }}
                        />
                        <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent)', display: 'block', marginTop: '4px' }}>
                          {staff.role === 'admin' ? 'ADMIN' : 'STAFF'}
                        </span>
                      </div>

                      {/* Inputs */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={currentName}
                            onChange={(e) => handleStaffFieldChange(staff._id, 'fullName', e.target.value)}
                            style={{ padding: '8px', fontSize: '13px' }}
                          />
                          <input
                            type="text"
                            placeholder="Username (login)"
                            value={edits.username !== undefined ? edits.username : (staff.username || '')}
                            onChange={(e) => handleStaffFieldChange(staff._id, 'username', e.target.value)}
                            style={{ padding: '8px', fontSize: '13px', fontFamily: 'var(--font-mono)' }}
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input
                            type="email"
                            placeholder="Email"
                            value={currentEmail}
                            onChange={(e) => handleStaffFieldChange(staff._id, 'email', e.target.value)}
                            style={{ padding: '8px', fontSize: '13px' }}
                          />
                          <input
                            type="text"
                            placeholder="Counter Location"
                            value={currentLoc}
                            onChange={(e) => handleStaffFieldChange(staff._id, 'counterLoc', e.target.value)}
                            style={{ padding: '8px', fontSize: '13px' }}
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input
                            type="text"
                            placeholder="Position"
                            value={currentPos}
                            onChange={(e) => handleStaffFieldChange(staff._id, 'position', e.target.value)}
                            style={{ padding: '8px', fontSize: '13px' }}
                          />
                        </div>
                      </div>

                      {/* Status toggle & Actions */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <select
                          value={currentStatus}
                          onChange={(e) => handleStaffFieldChange(staff._id, 'status', e.target.value)}
                          style={{
                            padding: '8px',
                            fontSize: '12px',
                            fontWeight: '700',
                            borderColor: currentStatus === 'On' ? 'var(--success)' : 'var(--danger)',
                          }}
                        >
                          <option value="On">Status: ON (Active)</option>
                          <option value="Off">Status: OFF (Disabled)</option>
                        </select>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => handleSaveStaff(staff._id)}
                          >
                            <Save size={12} /> {isBn ? 'সেভ' : 'Save'}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            style={{ padding: '6px 10px' }}
                            onClick={() => handleDeleteStaff(staff._id, staff.fullName)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Counter Locations & New Employee */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Counter Locations */}
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} color="var(--accent)" />
              {isBn ? 'কাউন্টার লোকেশন তালিকা' : 'Manage Counter Locations'}
            </h3>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input
                type="text"
                placeholder={isBn ? 'কাউন্টারের নাম লিখুন' : 'New Counter Name'}
                value={newCounterName}
                onChange={(e) => setNewCounterName(e.target.value)}
                style={{ fontSize: '13px', padding: '9px 12px' }}
              />
              <button className="btn btn-primary btn-sm" onClick={handleAddCounter}>
                <Plus size={14} /> {isBn ? 'যোগ' : 'Add'}
              </button>
            </div>

            <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {counters.map((c) => (
                <div
                  key={c}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                >
                  <span>{c}</span>
                  <button
                    onClick={() => handleDeleteCounter(c)}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex' }}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Staff Form */}
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserPlus size={18} color="var(--success)" />
              {isBn ? 'নতুন কর্মচারী নিয়োগ' : 'Add New Staff Employee'}
            </h3>

            <form onSubmit={handleRegisterStaff} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder={isBn ? 'পুরো নাম' : 'Full Name'}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder={isBn ? 'ইউজারনেম (লগইনের জন্য)' : 'Username (for login, optional)'}
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)' }}
              />
              <input
                type="email"
                placeholder={isBn ? 'লগইন ইমেইল' : 'Login Email'}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder={isBn ? 'পাসওয়ার্ড' : 'Initial Password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder={isBn ? 'পদবী (যেমন: সিনিয়র ক্যাশিয়ার)' : 'Position (e.g. Cashier)'}
                value={newPosition}
                onChange={(e) => setNewPosition(e.target.value)}
              />
              <select value={newLoc} onChange={(e) => setNewLoc(e.target.value)}>
                <option value="">-- {isBn ? 'কাউন্টার নির্ধারণ' : 'Assign Counter'} --</option>
                {counters.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '6px' }}
                disabled={isRegistering}
              >
                {isRegistering
                  ? isBn
                    ? 'তৈরি হচ্ছে...'
                    : 'Registering...'
                  : isBn
                  ? 'নিবন্ধন সম্পন্ন করুন'
                  : 'REGISTER EMPLOYEE'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
