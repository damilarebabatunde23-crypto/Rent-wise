import React, { useState } from 'react';
import { X, Building2, CheckCircle2, Sparkles } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/seedData';
import BrandLogo from './BrandLogo';

export default function LandlordRegisterModal({ onSave, onClose }) {
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    roleTitle: 'Landlord',
    planId: 'growth',
    startFresh: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) return;
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-[28px] max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#6C5CE7] to-[#42B4F5] text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
                Landlord & Estate Manager Onboarding
              </span>
            </div>
            <h3 className="text-xl font-extrabold mt-1">Register Your Landlord Account</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Estate / Portfolio Name
              </label>
              <input
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Enter your estate or company name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Work Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your phone number"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Account Role</label>
            <div className="grid grid-cols-2 gap-2.5">
              {['Landlord', 'Estate Manager'].map((role) => (
                <button
                  type="button"
                  key={role}
                  onClick={() => setForm({ ...form, roleTitle: role })}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                    form.roleTitle === role
                      ? 'border-[#6C5CE7] bg-indigo-50 text-[#6C5CE7]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Select Portfolio Subscription Plan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const selected = form.planId === plan.id;
                return (
                  <button
                    type="button"
                    key={plan.id}
                    onClick={() => setForm({ ...form, planId: plan.id })}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#6C5CE7] bg-indigo-50/70 ring-1 ring-[#6C5CE7]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">
                        {plan.name.split(' ')[0]}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#6C5CE7]" />}
                    </div>
                    <p className="text-base font-extrabold text-[#6C5CE7] mt-1">
                      ${plan.monthlyPrice}
                      <span className="text-[10px] font-medium text-slate-400">/mo</span>
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Up to {plan.maxUnits > 5000 ? 'Unlimited' : plan.maxUnits} units
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.startFresh}
              onChange={(e) => setForm({ ...form, startFresh: e.target.checked })}
              className="accent-[#6C5CE7]"
            />
            Start with an empty portfolio (clear existing sample records)
          </label>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <BrandLogo />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#111827] hover:bg-[#1f2937] shadow-md cursor-pointer"
              >
                Complete Registration
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
