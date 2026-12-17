import React, { useState } from 'react';
import {
  QrCode,
  ShieldCheck,
  Plus,
  CheckCircle2,
  LogOut,
  X,
  Search,
  UserCheck,
} from 'lucide-react';

// Deterministic visual QR matrix based on code string
export function MiniQR({ code, size = 84 }) {
  const cells = 9;
  const seed = [...String(code)].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const rects = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
      const isCornerCenter = (r === 1 && c === 1) || (r === 1 && c === cells - 2) || (r === cells - 2 && c === 1);
      const hash = ((seed >> ((r * cells + c) % 16)) + r * 7 + c * 13) % 2 === 0;
      if (isCorner || hash) {
        rects.push(
          <rect
            key={`${r}-${c}`}
            x={c * 10 + 4}
            y={r * 10 + 4}
            width={8.5}
            height={8.5}
            rx={1.5}
            fill={isCornerCenter ? '#6C5CE7' : '#111827'}
          />
        );
      }
    }
  }
  return (
    <svg
      viewBox={`0 0 ${cells * 10 + 8} ${cells * 10 + 8}`}
      width={size}
      height={size}
      className="bg-white p-1.5 rounded-xl border border-slate-200 shrink-0"
    >
      {rects}
    </svg>
  );
}

export default function GatePassView({
  gatePasses,
  tenants,
  properties,
  onCreateGatePass,
  onUpdateGatePassStatus,
}) {
  const [verifyCode, setVerifyCode] = useState('');
  const [showModal, setShowModal] = useState(false);

  const firstTenant = tenants[0];
  const [form, setForm] = useState({
    tenantId: firstTenant?.id || '',
    visitorName: '',
    visitorPhone: '',
    purpose: 'Guest / Family Visit',
    validDate: new Date().toISOString().slice(0, 10),
    validWindow: '10:00 AM - 6:00 PM',
  });

  const verifiedPass = verifyCode.trim()
    ? gatePasses.find((g) => g.code.toLowerCase() === verifyCode.trim().toLowerCase())
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = tenants.find((x) => x.id === form.tenantId);
    if (!t || !form.visitorName.trim()) return;
    onCreateGatePass({
      visitorName: form.visitorName,
      visitorPhone: form.visitorPhone,
      purpose: form.purpose,
      propertyId: t.propertyId,
      unitId: t.unitId,
      tenantId: t.id,
      validDate: form.validDate,
      validWindow: form.validWindow,
    });
    setShowModal(false);
    setForm({ ...form, visitorName: '', visitorPhone: '' });
  };

  const statusStyles = {
    Active: 'bg-indigo-50 text-[#6C5CE7]',
    'Checked In': 'bg-emerald-50 text-emerald-700',
    'Checked Out': 'bg-slate-100 text-slate-500',
    Revoked: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Visitor Gate Passes (QR Security)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Issue one-time QR access passes for gated estates and verify visitor check-ins
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Issue Visitor Pass
        </button>
      </div>

      {/* Security Gate Verifier Bar */}
      <div className="rounded-[24px] p-5 bg-gradient-to-r from-[#111827] to-[#2B2559] text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold">Security Desk — Quick Code Verifier</h3>
            <p className="text-xs text-slate-300">
              Enter a visitor's 6-digit pass code (e.g. <span className="font-mono text-white">RW-849201</span>) to verify entry
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="Enter code (e.g. RW-849201)"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/15 border border-white/20 text-white placeholder:text-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          {verifiedPass && (
            <button
              onClick={() => {
                onUpdateGatePassStatus(verifiedPass.id, 'Checked In');
                setVerifyCode('');
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Verify & Check In
            </button>
          )}
        </div>
      </div>

      {/* Gate Passes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {gatePasses.map((gp) => {
          const prop = properties.find((p) => p.id === gp.propertyId);
          const unit = prop?.units.find((u) => u.id === gp.unitId);
          const host = tenants.find((t) => t.id === gp.tenantId);

          return (
            <div key={gp.id} className="bento-card p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      statusStyles[gp.status]
                    }`}
                  >
                    {gp.status}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-2 truncate">
                    {gp.visitorName}
                  </h4>
                  <p className="text-xs text-slate-400">{gp.purpose}</p>
                  <p className="font-mono text-sm font-extrabold text-[#6C5CE7] mt-2 tracking-wider">
                    {gp.code}
                  </p>
                </div>
                <MiniQR code={gp.code} size={78} />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 text-xs space-y-1 text-slate-600">
                <p>
                  <strong className="text-slate-800">Host:</strong> {host?.name} ({unit?.number})
                </p>
                <p>
                  <strong className="text-slate-800">Estate:</strong> {prop?.name}
                </p>
                <p>
                  <strong className="text-slate-800">Valid:</strong> {gp.validDate} • {gp.validWindow}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const txt = `RentWise Estate Gate Pass\nGuest: ${gp.visitorName}\nCode: ${gp.code}\nEstate: ${prop?.name || ''} (${unit?.number || ''})\nValid: ${gp.validDate} • ${gp.validWindow}`;
                      navigator.clipboard?.writeText(txt);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                    title="Copy gate pass details"
                  >
                    Copy
                  </button>
                  <a
                    href={`https://wa.me/${(gp.visitorPhone || '').replace(/\D/g, '')}?text=${encodeURIComponent(
                      `RentWise Estate Gate Pass\nGuest: ${gp.visitorName}\nAccess Code: ${gp.code}\nEstate: ${prop?.name || ''} (${unit?.number || ''})\nValid: ${gp.validDate} (${gp.validWindow})\nShow this code at the security gate.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold"
                  >
                    WhatsApp
                  </a>
                </div>
                <div className="flex gap-1.5">
                  {gp.status === 'Active' && (
                    <button
                      onClick={() => onUpdateGatePassStatus(gp.id, 'Checked In')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" /> Check In
                    </button>
                  )}
                  {gp.status === 'Checked In' && (
                    <button
                      onClick={() => onUpdateGatePassStatus(gp.id, 'Checked Out')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Check Out
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issue Gate Pass Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">Generate Visitor Gate Pass</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Host Tenant</label>
                <select
                  value={form.tenantId}
                  onChange={(e) => setForm({ ...form, tenantId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Visitor Name</label>
                <input
                  required
                  value={form.visitorName}
                  onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                  placeholder="e.g. Jordan Rivera"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Visitor Phone</label>
                  <input
                    value={form.visitorPhone}
                    onChange={(e) => setForm({ ...form, visitorPhone: e.target.value })}
                    placeholder="+1 (555) 200-4411"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Purpose</label>
                  <select
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Guest / Family Visit</option>
                    <option>Courier / Delivery</option>
                    <option>Maintenance / Repair</option>
                    <option>Property Viewing</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Valid Date</label>
                  <input
                    type="date"
                    value={form.validDate}
                    onChange={(e) => setForm({ ...form, validDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Time Window</label>
                  <input
                    value={form.validWindow}
                    onChange={(e) => setForm({ ...form, validWindow: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#6C5CE7] cursor-pointer"
                >
                  Generate QR Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
