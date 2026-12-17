import React, { useState } from 'react';
import {
  CreditCard,
  Download,
  Wrench,
  Home,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Plus,
  Megaphone,
  QrCode,
  Landmark,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { MiniQR } from './GatePassView';

export default function TenantPortalView({
  tenants,
  properties,
  payments,
  maintenance,
  announcements,
  gatePasses,
  bankDetails,
  initialTenantId,
  onPayRent,
  onViewReceipt,
  onSubmitMaintenance,
  onCreateGatePass,
}) {
  const { fmt } = useCurrency();
  const [activeTenantId, setActiveTenantId] = useState(
    initialTenantId || tenants.find((t) => t.status === 'Overdue')?.id || tenants[0]?.id
  );
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [issueCategory, setIssueCategory] = useState('Plumbing');
  const [issuePriority, setIssuePriority] = useState('Medium');

  const [visitorName, setVisitorName] = useState('');
  const [visitorPurpose, setVisitorPurpose] = useState('Guest / Family Visit');

  const tenant = tenants.find((t) => t.id === activeTenantId) || tenants[0];
  if (!tenant) return null;

  const property = properties.find((p) => p.id === tenant.propertyId);
  const unit = property?.units.find((u) => u.id === tenant.unitId);
  const myPayments = payments.filter((p) => p.tenantId === tenant.id);
  const myTickets = maintenance.filter((m) => m.tenantId === tenant.id);
  const myNotices = announcements.filter(
    (a) => a.propertyId === 'all' || a.propertyId === tenant.propertyId
  );
  const myPasses = gatePasses.filter((g) => g.tenantId === tenant.id);
  const unpaidInvoice = myPayments.find((p) => p.status !== 'Paid');

  const handleMaintenanceSubmit = (e) => {
    e.preventDefault();
    if (!issueTitle.trim()) return;
    onSubmitMaintenance({
      title: issueTitle,
      description: issueDesc || 'Submitted via Tenant Portal',
      propertyId: tenant.propertyId,
      unitId: tenant.unitId,
      tenantId: tenant.id,
      category: issueCategory,
      priority: issuePriority,
      vendor: 'Pending Assignment',
      estimatedCost: 150,
    });
    setIssueTitle('');
    setIssueDesc('');
  };

  const handleQuickPass = (e) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    onCreateGatePass({
      visitorName,
      visitorPhone: '',
      purpose: visitorPurpose,
      propertyId: tenant.propertyId,
      unitId: tenant.unitId,
      tenantId: tenant.id,
      validDate: new Date().toISOString().slice(0, 10),
      validWindow: 'Today • 24h Pass',
    });
    setVisitorName('');
  };

  return (
    <div className="space-y-5">
      {/* Tenant Switcher Banner */}
      <div className="rounded-[24px] p-5 bg-gradient-to-r from-[#6C5CE7] to-[#42B4F5] text-white shadow-lg shadow-[#6C5CE7]/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={tenant.avatar}
            alt={tenant.name}
            className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white/30"
          />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Tenant Self-Service Portal
            </span>
            <h2 className="text-xl font-extrabold mt-1">Welcome back, {tenant.name}</h2>
            <p className="text-xs text-white/85 flex items-center gap-1.5 mt-0.5">
              <Home className="w-3.5 h-3.5" />
              {property?.name} • {unit?.number} ({property?.address})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white/80">Preview as tenant:</span>
          <select
            value={tenant.id}
            onChange={(e) => setActiveTenantId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white text-xs font-bold border border-white/30 focus:outline-none cursor-pointer"
          >
            {tenants.map((t) => (
              <option key={t.id} value={t.id} className="text-slate-900">
                {t.name} ({t.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Estate Announcements Strip */}
      {myNotices.length > 0 && (
        <div className="bento-card p-4 bg-amber-50/60 border border-amber-200/70">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 mb-2">
            <Megaphone className="w-4 h-4 text-amber-600" />
            Estate Notice Board ({myNotices.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myNotices.slice(0, 2).map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-white border border-amber-100 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-slate-900">{n.title}</p>
                  <span className="text-[10px] font-bold text-slate-400 shrink-0">{n.createdAt}</span>
                </div>
                <p className="text-slate-600 mt-1 line-clamp-2">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-5 bento-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Current Rent Balance</span>
              {unpaidInvoice ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600">
                  <AlertCircle className="w-3.5 h-3.5" /> {unpaidInvoice.status}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Paid Up
                </span>
              )}
            </div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-3">
              {unpaidInvoice ? fmt(unpaidInvoice.amount) : fmt(0)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {unpaidInvoice
                ? `${unpaidInvoice.period} • Due ${unpaidInvoice.dueDate}`
                : 'No balance due. Your next rent cycle starts Jan 1, 2027.'}
            </p>
          </div>

          {bankDetails?.accountNumber && (
            <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 space-y-0.5">
              <p className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#6C5CE7]" /> Bank Transfer Details
              </p>
              <p>
                {bankDetails.bankName} • <strong>{bankDetails.accountName}</strong>
              </p>
              <p className="font-mono font-bold text-slate-900">{bankDetails.accountNumber}</p>
            </div>
          )}

          <div className="mt-4 flex items-center gap-3">
            {unpaidInvoice ? (
              <button
                onClick={() => onPayRent(unpaidInvoice.id)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#111827] hover:bg-[#1f2937] text-white text-sm font-bold shadow-lg cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Pay {fmt(unpaidInvoice.amount)} Now
              </button>
            ) : (
              <div className="flex-1 py-3 px-4 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-bold text-center">
                Thank you! All invoices are settled.
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7 bento-card p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-[10px] font-bold uppercase text-slate-400">Monthly Rent</p>
            <p className="text-base font-extrabold text-slate-900 mt-1 tabular-nums">
              {fmt(tenant.monthlyRent)}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-[10px] font-bold uppercase text-slate-400">Security Deposit</p>
            <p className="text-base font-extrabold text-slate-900 mt-1 tabular-nums">
              {fmt(tenant.deposit)}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-[10px] font-bold uppercase text-slate-400">Lease Start</p>
            <p className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#6C5CE7]" />
              {tenant.leaseStart}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50">
            <p className="text-[10px] font-bold uppercase text-slate-400">Lease End</p>
            <p className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-pink-500" />
              {tenant.leaseEnd}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Feature Row: Payments, Visitor QR Pass, Maintenance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment History & Receipts */}
        <div className="lg:col-span-5 bento-card p-5">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">
            My Payment History & Receipts
          </h3>
          <div className="space-y-2.5">
            {myPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{p.period}</p>
                  <p className="text-[11px] text-slate-400">
                    {p.id} • {p.paidDate ? `Paid ${p.paidDate}` : `Due ${p.dueDate}`}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    {fmt(p.amount)}
                  </span>
                  <button
                    onClick={() => onViewReceipt(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#6C5CE7] font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visitor QR Gate Pass Generator */}
        <div className="lg:col-span-3 bento-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">Visitor Gate Pass</h3>
          </div>
          <form onSubmit={handleQuickPass} className="space-y-2.5">
            <input
              required
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Guest full name..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={visitorPurpose}
              onChange={(e) => setVisitorPurpose(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option>Guest / Family Visit</option>
              <option>Courier / Delivery</option>
              <option>Technician</option>
            </select>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#111827] text-white text-xs font-bold cursor-pointer"
            >
              Generate QR Code
            </button>
          </form>
          {myPasses.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              {myPasses.slice(0, 2).map((gp) => (
                <div
                  key={gp.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{gp.visitorName}</p>
                    <p className="font-mono text-[11px] font-extrabold text-[#6C5CE7]">{gp.code}</p>
                    <span className="text-[10px] text-slate-400">{gp.status}</span>
                  </div>
                  <MiniQR code={gp.code} size={52} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Maintenance Request */}
        <div className="lg:col-span-4 bento-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">Request Maintenance</h3>
          </div>
          <form onSubmit={handleMaintenanceSubmit} className="space-y-3">
            <input
              required
              value={issueTitle}
              onChange={(e) => setIssueTitle(e.target.value)}
              placeholder="What needs repair? (e.g. Bathroom faucet)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={issueDesc}
              onChange={(e) => setIssueDesc(e.target.value)}
              placeholder="Details or preferred visit time..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={issueCategory}
                onChange={(e) => setIssueCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option>Plumbing</option>
                <option>Electrical</option>
                <option>HVAC</option>
                <option>Appliance</option>
                <option>General</option>
              </select>
              <select
                value={issuePriority}
                onChange={(e) => setIssuePriority(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Submit Maintenance Ticket
            </button>
          </form>

          {myTickets.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-bold uppercase text-slate-400">Your Open Tickets</p>
              {myTickets.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs"
                >
                  <span className="font-semibold text-slate-800 truncate">{m.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#6C5CE7] shrink-0">
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
