import React, { useState } from 'react';
import { BellRing, Send, CheckCircle2, Mail, MessageSquare, Smartphone, Sparkles } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

export default function RemindersView({
  rules,
  logs,
  payments,
  tenants,
  properties,
  onToggleRule,
  onUpdateTemplate,
  onRunBatchReminders,
  onSendSingleReminder,
}) {
  const { fmt: formatCurrency } = useCurrency();
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [draftTemplate, setDraftTemplate] = useState('');

  const dueOrOverdue = payments.filter((p) => p.status === 'Overdue' || p.status === 'Upcoming');

  const startEdit = (rule) => {
    setEditingRuleId(rule.id);
    setDraftTemplate(rule.template);
  };

  const saveEdit = (ruleId) => {
    onUpdateTemplate(ruleId, draftTemplate);
    setEditingRuleId(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Automated Rent Reminders</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Schedule hands-free Email, SMS & WhatsApp nudges before and after rent due dates
          </p>
        </div>
        <button
          onClick={onRunBatchReminders}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6C5CE7] to-[#42B4F5] text-white text-xs font-bold shadow-lg shadow-[#6C5CE7]/25 hover:opacity-95 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Run Automated Batch Now ({dueOrOverdue.length})
        </button>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {rules.map((rule) => (
          <div key={rule.id} className="bento-card p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      rule.enabled
                        ? 'bg-indigo-50 text-[#6C5CE7]'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <BellRing className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{rule.name}</h3>
                    <p className="text-[11px] font-semibold text-slate-400">{rule.trigger}</p>
                  </div>
                </div>
                <button
                  onClick={() => onToggleRule(rule.id)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    rule.enabled ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                  title="Toggle rule"
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      rule.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-1.5 mt-3">
                {rule.channels.map((ch) => (
                  <span
                    key={ch}
                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600"
                  >
                    {ch === 'Email' && <Mail className="w-3 h-3" />}
                    {ch === 'SMS' && <Smartphone className="w-3 h-3" />}
                    {ch === 'WhatsApp' && <MessageSquare className="w-3 h-3" />}
                    {ch}
                  </span>
                ))}
              </div>

              {editingRuleId === rule.id ? (
                <div className="mt-3 space-y-2">
                  <textarea
                    rows={4}
                    value={draftTemplate}
                    onChange={(e) => setDraftTemplate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-indigo-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingRuleId(null)}
                      className="text-xs font-semibold text-slate-500 px-2.5 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveEdit(rule.id)}
                      className="text-xs font-bold bg-[#6C5CE7] text-white px-3 py-1 rounded-lg cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 p-3 rounded-2xl bg-slate-50 text-xs text-slate-600 leading-relaxed border border-slate-100">
                  "{rule.template}"
                </p>
              )}
            </div>

            {editingRuleId !== rule.id && (
              <button
                onClick={() => startEdit(rule)}
                className="text-xs font-bold text-[#6C5CE7] hover:underline self-start cursor-pointer"
              >
                Customize message template
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Split: Queued Tenants + Delivery Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bento-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Pending Reminder Queue ({dueOrOverdue.length})
            </h3>
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#6C5CE7]" /> Auto-detected from ledger
            </span>
          </div>
          {dueOrOverdue.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
              All tenants are paid up! No pending reminders right now.
            </div>
          ) : (
            <div className="space-y-2.5">
              {dueOrOverdue.map((p) => {
                const t = tenants.find((x) => x.id === p.tenantId);
                const prop = properties.find((x) => x.id === p.propertyId);
                const unit = prop?.units.find((u) => u.id === p.unitId);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={t?.avatar}
                        alt={t?.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{t?.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {prop?.name} • {unit?.number} •{' '}
                          <strong className="text-slate-700">{formatCurrency(p.amount)}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === 'Overdue'
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-indigo-100 text-[#6C5CE7]'
                        }`}
                      >
                        {p.status}
                      </span>
                      <a
                        href={`https://wa.me/${(t?.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hi ${t?.name || ''}, friendly rent reminder for ${prop?.name || ''} (${unit?.number || ''}): ${formatCurrency(p.amount)} due ${p.dueDate}. Thank you!`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => t && onSendSingleReminder(t, p)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold transition"
                        title="Open WhatsApp with pre-filled reminder"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={`mailto:${t?.email || ''}?subject=${encodeURIComponent(
                          `Rent Reminder — ${prop?.name || ''} (${unit?.number || ''})`
                        )}&body=${encodeURIComponent(
                          `Hello ${t?.name || ''},\n\nThis is a reminder that your rent of ${formatCurrency(p.amount)} for ${prop?.name || ''} (${unit?.number || ''}) is ${p.status.toLowerCase()} (Due: ${p.dueDate}).\n\nThank you,\nRentWise Estate Management`
                        )}`}
                        onClick={() => t && onSendSingleReminder(t, p)}
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition"
                        title="Open Email client with pre-filled reminder"
                      >
                        Email
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delivery Log */}
        <div className="lg:col-span-6 bento-card p-5">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">Recent Delivery Log</h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">
                      {log.tenantName}{' '}
                      <span className="font-normal text-slate-400">({log.unitLabel})</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {log.ruleName} • {log.channel}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {log.status}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">{log.sentAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
