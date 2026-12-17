import React, { useState } from 'react';
import {
  Search,
  Download,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  FileSpreadsheet,
  X,
  Zap,
  Shield,
  Droplets,
  Trash2,
} from 'lucide-react';
import { exportPaymentsCSV } from '../utils/receiptGenerator';
import { useCurrency } from '../context/CurrencyContext';

export default function PaymentsView({
  payments,
  tenants,
  properties,
  utilityRates,
  onUpdateUtilityRates,
  onGenerateUtilityBill,
  onRecordPayment,
  onMarkPaid,
  onViewReceipt,
  showReceiveModal,
  setShowReceiveModal,
}) {
  const { currency, fmt } = useCurrency();
  const [subTab, setSubTab] = useState('ledger'); // 'ledger' | 'utilities'
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');

  const defaultTenant = tenants[0];
  const [form, setForm] = useState({
    tenantId: defaultTenant?.id || '',
    amount: defaultTenant?.monthlyRent || 1450,
    includeUtilities: true,
    method: 'Bank Transfer',
    period: 'December 2026',
    status: 'Paid',
    notes: 'Monthly rent + estate service charges',
  });

  const paidTotal = payments
    .filter((p) => p.status === 'Paid')
    .reduce((s, p) => s + Number(p.amount), 0);
  const overdueTotal = payments
    .filter((p) => p.status === 'Overdue')
    .reduce((s, p) => s + Number(p.amount), 0);
  const upcomingTotal = payments
    .filter((p) => p.status === 'Upcoming')
    .reduce((s, p) => s + Number(p.amount), 0);

  const filtered = payments.filter((p) => {
    const t = tenants.find((x) => x.id === p.tenantId);
    const prop = properties.find((x) => x.id === p.propertyId);
    const matchStatus = statusFilter === 'All' || p.status === statusFilter;
    const q = query.toLowerCase();
    const matchQuery =
      !q ||
      p.id.toLowerCase().includes(q) ||
      (t?.name || '').toLowerCase().includes(q) ||
      (prop?.name || '').toLowerCase().includes(q) ||
      p.period.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const selectedTenantObj = tenants.find((x) => x.id === form.tenantId) || defaultTenant;
  const activePropRates =
    (selectedTenantObj && utilityRates[selectedTenantObj.propertyId]) || {
      security: 50,
      waste: 25,
      water: 35,
      power: 60,
    };
  const activeUtilSum = Object.values(activePropRates).reduce((s, v) => s + Number(v || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = tenants.find((x) => x.id === form.tenantId);
    if (!t) return;
    const totalAmount = Number(form.amount) + (form.includeUtilities ? activeUtilSum : 0);
    onRecordPayment({
      tenantId: t.id,
      propertyId: t.propertyId,
      unitId: t.unitId,
      amount: totalAmount,
      utilities: form.includeUtilities ? activePropRates : null,
      method: form.method,
      period: form.period,
      status: form.status,
      notes: form.notes,
    });
    setShowReceiveModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Rent Payments & Utility Billing
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track rent collections, configure estate service charges, export CSVs, and download itemized receipts
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 text-xs font-bold">
            <button
              onClick={() => setSubTab('ledger')}
              className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'ledger' ? 'bg-[#111827] text-white' : 'text-slate-500'
              }`}
            >
              Rent Ledger
            </button>
            <button
              onClick={() => setSubTab('utilities')}
              className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1 cursor-pointer ${
                subTab === 'utilities' ? 'bg-[#6C5CE7] text-white' : 'text-slate-500'
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> Utilities & Service Charges
            </button>
          </div>
          <button
            onClick={() => exportPaymentsCSV(payments, tenants, properties, currency)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            CSV
          </button>
          <button
            onClick={() => setShowReceiveModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Collected</p>
            <p className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
              {fmt(paidTotal)}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </div>
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Overdue Rent</p>
            <p className="text-2xl font-extrabold text-rose-600 tabular-nums mt-1">
              {fmt(overdueTotal)}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </span>
        </div>
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Upcoming Due</p>
            <p className="text-2xl font-extrabold text-[#6C5CE7] tabular-nums mt-1">
              {fmt(upcomingTotal)}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </span>
        </div>
      </div>

      {subTab === 'utilities' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {properties.map((prop) => {
            const rates = utilityRates[prop.id] || {
              security: 50,
              waste: 25,
              water: 35,
              power: 60,
            };
            const totalPerUnit =
              Number(rates.security) +
              Number(rates.waste) +
              Number(rates.water) +
              Number(rates.power);
            const propTenants = tenants.filter((t) => t.propertyId === prop.id);

            return (
              <div key={prop.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">{prop.name}</h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#6C5CE7]">
                      {propTenants.length} active tenants
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Monthly estate service & utility fees per apartment (base USD)
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {[
                      { key: 'security', label: 'Estate Security', icon: Shield, color: 'text-indigo-500' },
                      { key: 'waste', label: 'Waste Disposal', icon: Trash2, color: 'text-emerald-500' },
                      { key: 'water', label: 'Water Supply', icon: Droplets, color: 'text-sky-500' },
                      { key: 'power', label: 'Power / Generator', icon: Zap, color: 'text-amber-500' },
                    ].map(({ key, label, icon: Icon, color }) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Icon className={`w-4 h-4 ${color}`} />
                          {label}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={rates[key]}
                          onChange={(e) =>
                            onUpdateUtilityRates(prop.id, {
                              ...rates,
                              [key]: Number(e.target.value || 0),
                            })
                          }
                          className="w-20 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-right tabular-nums"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Total Service Charge / Unit</span>
                    <span className="text-base font-extrabold text-slate-900 tabular-nums">
                      {fmt(totalPerUnit)}
                    </span>
                  </div>
                  <button
                    onClick={() => onGenerateUtilityBill(prop.id, rates)}
                    className="w-full py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold transition cursor-pointer"
                  >
                    Bill All {propTenants.length} Tenants (Itemized)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by receipt #, tenant, or property..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              {['All', 'Paid', 'Overdue', 'Upcoming'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Ledger Table */}
          <div className="bento-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Receipt ID</th>
                    <th className="py-3.5 px-4">Tenant & Unit</th>
                    <th className="py-3.5 px-4">Period</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((p) => {
                    const t = tenants.find((x) => x.id === p.tenantId);
                    const prop = properties.find((x) => x.id === p.propertyId);
                    const unit = prop?.units.find((u) => u.id === p.unitId);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-700">
                          {p.id}
                          {p.utilities && (
                            <span className="ml-1.5 text-[9px] font-sans font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-[#6C5CE7]">
                              +Util
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            {t?.avatar && (
                              <img
                                src={t.avatar}
                                alt={t.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            )}
                            <div>
                              <p className="font-bold text-slate-900 text-xs">
                                {t?.name || 'Tenant'}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {prop?.name} • {unit?.number}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <p className="font-semibold text-slate-800">{p.period}</p>
                          <p className="text-[11px] text-slate-400">
                            {p.paidDate ? `Paid ${p.paidDate}` : `Due ${p.dueDate}`}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-slate-900 tabular-nums text-xs">
                          {fmt(p.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 font-medium">
                          {p.method}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              p.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : p.status === 'Overdue'
                                ? 'bg-rose-50 text-rose-600'
                                : 'bg-indigo-50 text-[#6C5CE7]'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {p.status !== 'Paid' && (
                              <button
                                onClick={() => onMarkPaid(p.id)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            )}
                            <button
                              onClick={() => onViewReceipt(p)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Receipt
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Record Payment Modal */}
      {showReceiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">Record Rent Payment</h3>
              </div>
              <button
                onClick={() => setShowReceiveModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tenant</label>
                <select
                  value={form.tenantId}
                  onChange={(e) => {
                    const t = tenants.find((x) => x.id === e.target.value);
                    setForm({
                      ...form,
                      tenantId: e.target.value,
                      amount: t?.monthlyRent || form.amount,
                    });
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({fmt(t.monthlyRent)}/mo)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Base Rent (USD)
                  </label>
                  <input
                    type="number"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Billing Period
                  </label>
                  <input
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 cursor-pointer">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={form.includeUtilities}
                    onChange={(e) => setForm({ ...form, includeUtilities: e.target.checked })}
                    className="accent-[#6C5CE7]"
                  />
                  Include Estate Service & Utility Charges
                </div>
                <span className="text-xs font-extrabold text-[#6C5CE7]">+{fmt(activeUtilSum)}</span>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Method</label>
                  <select
                    value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Bank Transfer</option>
                    <option>Card</option>
                    <option>Mobile Money</option>
                    <option>Cash</option>
                    <option>Check</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Paid</option>
                    <option>Upcoming</option>
                    <option>Overdue</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReceiveModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                >
                  Save & Generate Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
