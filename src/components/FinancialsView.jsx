import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  FileSpreadsheet,
  Trash2,
  X,
  PieChart,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { exportFinancialsCSV } from '../utils/receiptGenerator';

export default function FinancialsView({
  payments,
  expenses,
  maintenance,
  properties,
  onAddExpense,
  onDeleteExpense,
}) {
  const { currency, fmt } = useCurrency();
  const [showAddModal, setShowAddModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [form, setForm] = useState({
    title: '',
    category: 'Maintenance',
    propertyId: properties[0]?.id || '',
    amount: 250,
    date: new Date().toISOString().slice(0, 10),
    vendor: '',
    notes: '',
  });

  const grossIncome = payments
    .filter((p) => p.status === 'Paid')
    .reduce((s, p) => s + Number(p.amount), 0);
  const directExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const resolvedMaintenance = maintenance
    .filter((m) => m.status === 'Resolved')
    .reduce((s, m) => s + Number(m.estimatedCost || 0), 0);
  const totalExpenses = directExpenses + resolvedMaintenance;
  const netIncome = grossIncome - totalExpenses;
  const profitMargin = grossIncome > 0 ? Math.round((netIncome / grossIncome) * 100) : 0;

  const filteredExpenses =
    categoryFilter === 'All'
      ? expenses
      : expenses.filter((e) => e.category === categoryFilter);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddExpense({ ...form, amount: Number(form.amount) });
    setShowAddModal(false);
    setForm({ ...form, title: '', vendor: '', notes: '' });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Expenses & Net Profit (P&L) Reports
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track operating costs, monitor Net Operating Income (NOI), and export portfolio statements
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportFinancialsCSV(payments, expenses, properties, currency)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export P&L CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Log Expense
          </button>
        </div>
      </div>

      {/* P&L KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Gross Rent Income</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-2">
            {fmt(grossIncome)}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Collected rent revenue</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Operating Expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 tabular-nums mt-2">
            {fmt(totalExpenses)}
          </p>
          <p className="text-[11px] text-slate-400 font-medium mt-1">
            {expenses.length} bills + resolved repairs
          </p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Net Operating Income</span>
            <Wallet className="w-4 h-4 text-[#6C5CE7]" />
          </div>
          <p className="text-2xl font-extrabold text-[#6C5CE7] tabular-nums mt-2">
            {fmt(netIncome)}
          </p>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Net portfolio profit</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Profit Margin</span>
            <PieChart className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-2">
            {profitMargin}%
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 mt-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6C5CE7] to-emerald-400"
              style={{ width: `${Math.max(0, Math.min(100, profitMargin))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Estate-by-Estate P&L Performance */}
      <div className="bento-card p-5">
        <h3 className="text-sm font-extrabold text-slate-900 mb-4">
          Profit & Loss Breakdown by Estate
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {properties.map((prop) => {
            const inc = payments
              .filter((p) => p.propertyId === prop.id && p.status === 'Paid')
              .reduce((s, p) => s + Number(p.amount), 0);
            const exp = expenses
              .filter((e) => e.propertyId === prop.id)
              .reduce((s, e) => s + Number(e.amount), 0);
            const noi = inc - exp;
            const margin = inc > 0 ? Math.round((noi / inc) * 100) : 0;

            return (
              <div
                key={prop.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-900 truncate">{prop.name}</h4>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {margin}% NOI
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Rent Income</span>
                  <span className="font-bold text-slate-900 tabular-nums">{fmt(inc)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Expenses</span>
                  <span className="font-bold text-rose-600 tabular-nums">-{fmt(exp)}</span>
                </div>
                <div className="flex justify-between text-xs pt-2 border-t border-slate-200/70">
                  <span className="font-bold text-slate-700">Net Profit</span>
                  <span className="font-extrabold text-[#6C5CE7] tabular-nums">{fmt(noi)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expense Ledger */}
      <div className="bento-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-slate-900">Operating Expense Ledger</h3>
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
            {['All', 'Staff & Security', 'Insurance', 'Utilities', 'Maintenance', 'Property Tax'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    categoryFilter === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Expense Item</th>
                <th className="py-2.5 px-3">Estate</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredExpenses.map((exp) => {
                const prop = properties.find((p) => p.id === exp.propertyId);
                return (
                  <tr key={exp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 text-slate-500 font-medium">{exp.date}</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900">{exp.title}</p>
                      <p className="text-[11px] text-slate-400">{exp.vendor}</p>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {prop?.name || 'Portfolio'}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px]">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-rose-600 tabular-nums">
                      -{fmt(exp.amount)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onDeleteExpense(exp.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Log Operating Expense</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Expense Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Generator Diesel Refill"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Estate</label>
                  <select
                    value={form.propertyId}
                    onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Staff & Security</option>
                    <option>Insurance</option>
                    <option>Utilities</option>
                    <option>Maintenance</option>
                    <option>Property Tax</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Amount (USD)</label>
                  <input
                    type="number"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Vendor / Payee</label>
                <input
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                  placeholder="e.g. City Power Co."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#111827] cursor-pointer"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
