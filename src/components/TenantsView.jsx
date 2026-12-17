import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  Mail,
  Phone,
  Building2,
  Calendar,
  ShieldAlert,
  X,
  Receipt,
  Trash2,
  Bell,
  Pencil,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=160&q=80',
];

export default function TenantsView({
  tenants,
  properties,
  payments,
  maintenance,
  onAddTenant,
  onEditTenant,
  onDeleteTenant,
  onSendReminder,
  onViewReceipt,
  selectedTenant,
  setSelectedTenant,
}) {
  const { fmt: formatCurrency } = useCurrency();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);

  const firstProp = properties[0];
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    propertyId: firstProp?.id || '',
    unitId: firstProp?.units[0]?.id || '',
    leaseStart: '2026-12-01',
    leaseEnd: '2027-11-30',
    monthlyRent: firstProp?.units[0]?.rent || 1500,
    deposit: (firstProp?.units[0]?.rent || 1500) * 2,
    emergencyContact: '',
  });

  const selectedPropObj = properties.find((p) => p.id === form.propertyId) || firstProp;

  const filtered = tenants.filter((t) => {
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesQuery =
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.email.toLowerCase().includes(query.toLowerCase()) ||
      t.phone.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.propertyId || !form.unitId) return;
    onAddTenant({
      ...form,
      monthlyRent: Number(form.monthlyRent),
      deposit: Number(form.deposit),
      avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
      status: 'Active',
    });
    setShowAddModal(false);
    setForm({
      ...form,
      name: '',
      email: '',
      phone: '',
      emergencyContact: '',
    });
  };

  const badgeColor = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Expiring Soon': 'bg-purple-50 text-[#6C5CE7] border-purple-200',
    Overdue: 'bg-rose-50 text-rose-600 border-rose-200',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Tenant Records</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete resident directory, lease terms, deposits, and contact history
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Tenant
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bento-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tenants by name, email, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {['All', 'Active', 'Overdue', 'Expiring Soon'].map((st) => (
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

      {/* Tenant Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((t) => {
          const prop = properties.find((p) => p.id === t.propertyId);
          const unit = prop?.units.find((u) => u.id === t.unitId);
          return (
            <div
              key={t.id}
              className="bento-card bento-card-hover p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100"
                  />
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">{t.name}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3 text-[#6C5CE7]" />
                      {prop?.name || 'Estate'} • {unit?.number || 'Unit'}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                    badgeColor[t.status] || 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50/80 p-3 rounded-2xl">
                <p className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {t.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {t.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Lease:{' '}
                  <span className="font-semibold text-slate-800">
                    {t.leaseStart} → {t.leaseEnd}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Monthly Rent</p>
                  <p className="text-base font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(t.monthlyRent)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setEditingTenant({ ...t })}
                    className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                    title="Edit tenant"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onSendReminder(t)}
                    className="p-2 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition cursor-pointer"
                    title="Send rent reminder"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedTenant(t)}
                    className="px-3.5 py-2 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-100 text-xs font-bold transition cursor-pointer"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tenant Profile Modal */}
      {selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-[28px] max-w-2xl w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <img
                  src={selectedTenant.avatar}
                  alt={selectedTenant.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-4 ring-indigo-50"
                />
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{selectedTenant.name}</h3>
                  <p className="text-xs text-slate-500">
                    {properties.find((p) => p.id === selectedTenant.propertyId)?.name} •{' '}
                    {
                      properties
                        .find((p) => p.id === selectedTenant.propertyId)
                        ?.units.find((u) => u.id === selectedTenant.unitId)?.number
                    }
                  </p>
                  <span
                    className={`inline-block mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      badgeColor[selectedTenant.status]
                    }`}
                  >
                    {selectedTenant.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTenant(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
              <div className="p-3 rounded-2xl bg-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Monthly Rent</p>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {formatCurrency(selectedTenant.monthlyRent)}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Security Deposit</p>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {formatCurrency(selectedTenant.deposit)}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Lease Start</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {selectedTenant.leaseStart}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Lease End</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {selectedTenant.leaseEnd}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 text-xs text-amber-900 flex items-center gap-2 mb-4">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Emergency Contact:</strong>{' '}
                {selectedTenant.emergencyContact || 'Not provided'}
              </span>
            </div>

            {/* Tenant Payment History */}
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              Recent Payments & Receipts
            </h4>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {payments
                .filter((p) => p.tenantId === selectedTenant.id)
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{p.period}</p>
                      <p className="text-[11px] text-slate-400">
                        {p.id} • {p.method}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {formatCurrency(p.amount)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          p.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {p.status}
                      </span>
                      <button
                        onClick={() => onViewReceipt(p)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#6C5CE7] cursor-pointer"
                        title="Open Receipt"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  if (window.confirm(`Remove tenant "${selectedTenant.name}"?`)) {
                    onDeleteTenant(selectedTenant.id);
                    setSelectedTenant(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Tenant
              </button>
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-5 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Tenant Modal */}
      {editingTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Edit Tenant Record</h3>
              <button
                onClick={() => setEditingTenant(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onEditTenant?.(editingTenant.id, {
                  name: editingTenant.name,
                  email: editingTenant.email,
                  phone: editingTenant.phone,
                  monthlyRent: Number(editingTenant.monthlyRent),
                  leaseEnd: editingTenant.leaseEnd,
                  status: editingTenant.status,
                });
                setEditingTenant(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={editingTenant.name}
                  onChange={(e) => setEditingTenant({ ...editingTenant, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input
                    value={editingTenant.email}
                    onChange={(e) => setEditingTenant({ ...editingTenant, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    value={editingTenant.phone}
                    onChange={(e) => setEditingTenant({ ...editingTenant, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Rent (USD)</label>
                  <input
                    type="number"
                    value={editingTenant.monthlyRent}
                    onChange={(e) =>
                      setEditingTenant({ ...editingTenant, monthlyRent: e.target.value })
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Lease End</label>
                  <input
                    type="date"
                    value={editingTenant.leaseEnd}
                    onChange={(e) =>
                      setEditingTenant({ ...editingTenant, leaseEnd: e.target.value })
                    }
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                  <select
                    value={editingTenant.status}
                    onChange={(e) => setEditingTenant({ ...editingTenant, status: e.target.value })}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option>Active</option>
                    <option>Overdue</option>
                    <option>Expiring Soon</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#6C5CE7] cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Tenant Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">Register New Tenant</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Sophia Bennett"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="sophia@email.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 (555) 100-2000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Property</label>
                  <select
                    value={form.propertyId}
                    onChange={(e) => {
                      const prop = properties.find((p) => p.id === e.target.value);
                      const u = prop?.units[0];
                      setForm({
                        ...form,
                        propertyId: e.target.value,
                        unitId: u?.id || '',
                        monthlyRent: u?.rent || 1500,
                        deposit: (u?.rent || 1500) * 2,
                      });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Unit</label>
                  <select
                    value={form.unitId}
                    onChange={(e) => {
                      const u = selectedPropObj?.units.find((x) => x.id === e.target.value);
                      setForm({
                        ...form,
                        unitId: e.target.value,
                        monthlyRent: u?.rent || form.monthlyRent,
                        deposit: (u?.rent || form.monthlyRent) * 2,
                      });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {selectedPropObj?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.number} ({u.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Lease Start</label>
                  <input
                    type="date"
                    value={form.leaseStart}
                    onChange={(e) => setForm({ ...form, leaseStart: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Lease End</label>
                  <input
                    type="date"
                    value={form.leaseEnd}
                    onChange={(e) => setForm({ ...form, leaseEnd: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Monthly Rent ($)
                  </label>
                  <input
                    type="number"
                    value={form.monthlyRent}
                    onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Security Deposit ($)
                  </label>
                  <input
                    type="number"
                    value={form.deposit}
                    onChange={(e) => setForm({ ...form, deposit: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Emergency Contact
                </label>
                <input
                  value={form.emergencyContact}
                  onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                  placeholder="Name & phone number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#111827] hover:bg-[#1f2937] cursor-pointer"
                >
                  Save Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
