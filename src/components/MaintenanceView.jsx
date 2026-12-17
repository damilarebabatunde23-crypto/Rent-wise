import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Building2,
  DollarSign,
} from 'lucide-react';
import { formatCurrency } from '../utils/receiptGenerator';

export default function MaintenanceView({
  maintenance,
  properties,
  tenants,
  onAddMaintenance,
  onUpdateStatus,
}) {
  const [showModal, setShowModal] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('All');

  const firstProp = properties[0];
  const [form, setForm] = useState({
    title: '',
    description: '',
    propertyId: firstProp?.id || '',
    unitId: firstProp?.units[0]?.id || '',
    category: 'Plumbing',
    priority: 'Medium',
    vendor: 'Apex Maintenance',
    estimatedCost: 180,
  });

  const selectedProp = properties.find((p) => p.id === form.propertyId) || firstProp;

  const filtered =
    priorityFilter === 'All'
      ? maintenance
      : maintenance.filter((m) => m.priority === priorityFilter);

  const columns = ['Open', 'In Progress', 'Resolved'];

  const priorityBadge = {
    Urgent: 'bg-rose-500 text-white',
    High: 'bg-orange-100 text-orange-700',
    Medium: 'bg-sky-100 text-sky-700',
    Low: 'bg-slate-100 text-slate-600',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddMaintenance({
      ...form,
      estimatedCost: Number(form.estimatedCost || 0),
    });
    setShowModal(false);
    setForm({
      ...form,
      title: '',
      description: '',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Maintenance Requests</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track repairs, dispatch vendors, and monitor upkeep costs across estates
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 text-xs font-semibold">
            {['All', 'Urgent', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                  priorityFilter === p
                    ? 'bg-[#111827] text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Request
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {columns.map((col) => {
          const items = filtered.filter((m) => m.status === col);
          return (
            <div key={col} className="bento-card p-4 bg-white/80 flex flex-col gap-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  {col === 'Open' && <AlertCircle className="w-4 h-4 text-rose-500" />}
                  {col === 'In Progress' && <Clock className="w-4 h-4 text-[#6C5CE7]" />}
                  {col === 'Resolved' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  <h3 className="text-sm font-extrabold text-slate-800">{col}</h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const prop = properties.find((p) => p.id === item.propertyId);
                  const unit = prop?.units.find((u) => u.id === item.unitId);
                  const tenant = tenants.find((t) => t.id === item.tenantId);
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-100 hover:shadow-md transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {item.id} • {item.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            priorityBadge[item.priority]
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <Building2 className="w-3.5 h-3.5 text-[#6C5CE7]" />
                          {prop?.name} ({unit?.number})
                        </span>
                        <span className="font-extrabold text-slate-900 tabular-nums flex items-center">
                          <DollarSign className="w-3 h-3 text-slate-400" />
                          {item.estimatedCost}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/60">
                        <span className="text-[10px] text-slate-400">
                          {tenant ? `By ${tenant.name}` : `Vendor: ${item.vendor}`}
                        </span>
                        <div className="flex gap-1">
                          {col !== 'In Progress' && col !== 'Resolved' && (
                            <button
                              onClick={() => onUpdateStatus(item.id, 'In Progress')}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#6C5CE7] hover:bg-indigo-100 text-[11px] font-bold cursor-pointer"
                            >
                              Start
                            </button>
                          )}
                          {col !== 'Resolved' && (
                            <button
                              onClick={() => onUpdateStatus(item.id, 'Resolved')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold cursor-pointer"
                            >
                              Resolve
                            </button>
                          )}
                          {col === 'Resolved' && (
                            <button
                              onClick={() => onUpdateStatus(item.id, 'Open')}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 text-[11px] font-bold cursor-pointer"
                            >
                              Reopen
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                    No {col.toLowerCase()} tickets
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Maintenance Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
                  <Wrench className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  Log Maintenance Request
                </h3>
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
                <label className="block text-xs font-bold text-slate-600 mb-1">Issue Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Water heater pressure valve"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the repair needed..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Property</label>
                  <select
                    value={form.propertyId}
                    onChange={(e) => {
                      const p = properties.find((x) => x.id === e.target.value);
                      setForm({
                        ...form,
                        propertyId: e.target.value,
                        unitId: p?.units[0]?.id || '',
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
                    onChange={(e) => setForm({ ...form, unitId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {selectedProp?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.number}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option>Plumbing</option>
                    <option>Electrical</option>
                    <option>HVAC</option>
                    <option>Appliance</option>
                    <option>General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Est. ($)</label>
                  <input
                    type="number"
                    value={form.estimatedCost}
                    onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#111827] hover:bg-[#1f2937] cursor-pointer"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
