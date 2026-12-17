import React, { useState, useRef } from 'react';
import {
  FileSignature,
  Plus,
  CheckCircle2,
  Clock,
  Printer,
  Eraser,
  X,
  Building2,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

export default function LeasesView({
  leases,
  tenants,
  properties,
  landlord,
  onCreateLease,
  onSignLease,
}) {
  const { fmt } = useCurrency();
  const [selectedLeaseId, setSelectedLeaseId] = useState(leases[0]?.id || null);
  const [signingRole, setSigningRole] = useState(null); // 'landlord' | 'tenant' | null
  const [showNewModal, setShowNewModal] = useState(false);

  const firstTenant = tenants[0];
  const [form, setForm] = useState({
    tenantId: firstTenant?.id || '',
    startDate: '2026-12-17',
    endDate: '2027-12-16',
    monthlyRent: firstTenant?.monthlyRent || 1500,
    serviceCharge: 165,
    deposit: firstTenant?.deposit || 3000,
    clauses:
      '1. Monthly rent is due on the 1st of each calendar month.\n2. Tenant agrees to pay monthly estate service charges for security, waste, and common lighting.\n3. Security deposit is refundable within 14 days of move-out inspection.\n4. 30 days written notice is required prior to vacating the apartment.',
  });

  // Canvas signature state
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);

  const activeLease = leases.find((l) => l.id === selectedLeaseId) || leases[0] || null;
  const activeTenant = activeLease && tenants.find((t) => t.id === activeLease.tenantId);
  const activeProp = activeLease && properties.find((p) => p.id === activeLease.propertyId);
  const activeUnit = activeProp?.units.find((u) => u.id === activeLease?.unitId);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvasRef.current.width / rect.width),
      y: (e.clientY - rect.top) * (canvasRef.current.height / rect.height),
    };
  };

  const handlePointerDown = (e) => {
    isDrawing.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#111827';
  };

  const handlePointerMove = (e) => {
    if (!isDrawing.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawing.current = false;
  };

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const saveSignature = () => {
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSignLease(activeLease.id, signingRole, dataUrl);
    setSigningRole(null);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const t = tenants.find((x) => x.id === form.tenantId);
    if (!t) return;
    const newId = onCreateLease({
      tenantId: t.id,
      propertyId: t.propertyId,
      unitId: t.unitId,
      startDate: form.startDate,
      endDate: form.endDate,
      monthlyRent: Number(form.monthlyRent),
      serviceCharge: Number(form.serviceCharge),
      deposit: Number(form.deposit),
      clauses: form.clauses,
    });
    setSelectedLeaseId(newId);
    setShowNewModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Digital Lease Agreements & E-Signature
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-generate tenancy contracts, capture browser e-signatures, and print signed copies
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Generate Lease Agreement
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List of Leases */}
        <div className="lg:col-span-4 space-y-3">
          {leases.map((l) => {
            const t = tenants.find((x) => x.id === l.tenantId);
            const p = properties.find((x) => x.id === l.propertyId);
            const u = p?.units.find((x) => x.id === l.unitId);
            const fullySigned = l.landlordSigned && l.tenantSigned;
            const isSelected = activeLease?.id === l.id;

            return (
              <div
                key={l.id}
                onClick={() => setSelectedLeaseId(l.id)}
                className={`bento-card p-4 cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-[#6C5CE7] shadow-md' : 'hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-bold text-slate-400">{l.id}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      fullySigned
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {fullySigned ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Fully Signed
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" /> Awaiting Signature
                      </>
                    )}
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">{t?.name || 'Tenant'}</h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-[#6C5CE7]" />
                  {p?.name} • {u?.number}
                </p>
                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs">
                  <span className="text-slate-400">
                    {l.startDate} → {l.endDate}
                  </span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {fmt(l.monthlyRent)}/mo
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Contract Preview & E-Sign */}
        {activeLease && (
          <div className="lg:col-span-8 bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6C5CE7]">
                  Residential Tenancy Agreement
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {activeProp?.name} — {activeUnit?.number}
                </h3>
              </div>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>

            <div id="printable-receipt" className="space-y-5 text-xs text-slate-700 leading-relaxed">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Landlord / Estate Manager</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5">{landlord.fullName}</p>
                  <p>{landlord.companyName}</p>
                  <p className="text-slate-500">{landlord.email}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Tenant (Resident)</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5">{activeTenant?.name}</p>
                  <p>{activeTenant?.email}</p>
                  <p className="text-slate-500">{activeTenant?.phone}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Monthly Rent</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {fmt(activeLease.monthlyRent)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Service Charge</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {fmt(activeLease.serviceCharge)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Security Deposit</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {fmt(activeLease.deposit)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Lease Term</p>
                  <p className="text-[11px] font-bold text-slate-800 mt-0.5 leading-snug whitespace-nowrap">
                    {activeLease.startDate}
                    <br />→ {activeLease.endDate}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 whitespace-pre-line">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                  Terms & Covenants
                </p>
                {activeLease.clauses}
              </div>

              {/* Signature Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Landlord Signature */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between min-h-[126px]">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Landlord Signature
                  </p>
                  {activeLease.landlordSigned ? (
                    <div className="my-2">
                      {activeLease.landlordSigData ? (
                        <img
                          src={activeLease.landlordSigData}
                          alt="Landlord signature"
                          className="h-12 object-contain"
                        />
                      ) : (
                        <p className="font-serif italic text-xl text-slate-800">
                          {landlord.fullName}
                        </p>
                      )}
                      <p className="text-[10px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Digitally Signed
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSigningRole('landlord')}
                      className="mt-3 py-2 px-3 rounded-xl bg-[#111827] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileSignature className="w-3.5 h-3.5" /> Sign as Landlord
                    </button>
                  )}
                </div>

                {/* Tenant Signature */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between min-h-[126px]">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Tenant Signature
                  </p>
                  {activeLease.tenantSigned ? (
                    <div className="my-2">
                      {activeLease.tenantSigData ? (
                        <img
                          src={activeLease.tenantSigData}
                          alt="Tenant signature"
                          className="h-12 object-contain"
                        />
                      ) : (
                        <p className="font-serif italic text-xl text-slate-800">
                          {activeTenant?.name}
                        </p>
                      )}
                      <p className="text-[10px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Digitally Signed
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSigningRole('tenant')}
                      className="mt-3 py-2 px-3 rounded-xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileSignature className="w-3.5 h-3.5" /> Capture Tenant E-Signature
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* E-Signature Pad Modal */}
      {signingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-slate-900 capitalize">
                Draw {signingRole} E-Signature
              </h3>
              <button
                onClick={() => setSigningRole(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Sign below using your mouse or touch screen to legally endorse this lease agreement.
            </p>
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden">
              <canvas
                ref={canvasRef}
                width={420}
                height={180}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-44 touch-none cursor-crosshair"
              />
            </div>
            <div className="flex items-center justify-between mt-4">
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" /> Clear Pad
              </button>
              <button
                type="button"
                onClick={saveSignature}
                className="px-5 py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-xs font-bold shadow-md cursor-pointer"
              >
                Apply E-Signature
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate New Lease Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Generate Tenancy Lease</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tenant</label>
                <select
                  value={form.tenantId}
                  onChange={(e) => {
                    const t = tenants.find((x) => x.id === e.target.value);
                    setForm({
                      ...form,
                      tenantId: e.target.value,
                      monthlyRent: t?.monthlyRent || 1500,
                      deposit: t?.deposit || 3000,
                    });
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Rent (USD)</label>
                  <input
                    type="number"
                    value={form.monthlyRent}
                    onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Service Chg</label>
                  <input
                    type="number"
                    value={form.serviceCharge}
                    onChange={(e) => setForm({ ...form, serviceCharge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Deposit</label>
                  <input
                    type="number"
                    value={form.deposit}
                    onChange={(e) => setForm({ ...form, deposit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Lease Clauses
                </label>
                <textarea
                  rows={4}
                  value={form.clauses}
                  onChange={(e) => setForm({ ...form, clauses: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#111827] cursor-pointer"
                >
                  Create Lease
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
