import React, { useState } from 'react';
import {
  Building2,
  Users,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  FolderPlus,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SUBSCRIPTION_PLANS } from '../data/seedData';
import { CURRENCIES } from '../context/CurrencyContext';

export default function AuthScreen({
  existingLandlord,
  tenants,
  onLoginLandlord,
  onRegisterLandlord,
  onLoginTenant,
  onEnterDemo,
}) {
  const [mode, setMode] = useState('signup'); // 'signup' | 'signin' | 'tenant'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenantLookup, setTenantLookup] = useState('');
  const [error, setError] = useState('');

  const [signupForm, setSignupForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    password: '',
    roleTitle: 'Landlord',
    currency: 'USD',
    planId: 'growth',
    startFresh: true,
  });

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (
      existingLandlord?.email &&
      email.trim().toLowerCase() === existingLandlord.email.toLowerCase()
    ) {
      onLoginLandlord();
      return;
    }
    setError(
      'No local account matches that email yet. Create a free Landlord account or explore the Demo.'
    );
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');
    if (!signupForm.fullName.trim() || !signupForm.email.trim() || !signupForm.companyName.trim()) {
      setError('Please complete your name, estate/portfolio name, and email.');
      return;
    }
    onRegisterLandlord(signupForm);
  };

  const handleTenantSignIn = (e) => {
    e.preventDefault();
    setError('');
    const q = tenantLookup.trim().toLowerCase();
    if (!q) {
      setError('Enter your registered email or phone number.');
      return;
    }
    const found = tenants.find(
      (t) =>
        t.email.toLowerCase() === q ||
        t.phone.replace(/\D/g, '').endsWith(q.replace(/\D/g, '')) && q.replace(/\D/g, '').length >= 4
    );
    if (!found) {
      setError(
        'Tenant not found. Ask your landlord to add your email/phone, or try one of the demo tenants below.'
      );
      return;
    }
    onLoginTenant(found.id);
  };

  return (
    <div className="min-h-screen bg-[#EDF0F5] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-5 rounded-[28px] p-7 sm:p-8 bg-gradient-to-br from-[#111827] via-[#1E2438] to-[#3B2F8F] text-white shadow-2xl flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full text-[11px] font-bold text-indigo-200 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Estate & Property Management Suite
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
              Manage your estates, rent & tenants in one place.
            </h1>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              Built for real landlords, estate managers, and residents. Track apartments, send
              WhatsApp & Email rent reminders, issue downloadable receipts, e-sign leases, and
              manage QR visitor gate passes — right in your browser with local backup & restore.
            </p>

            <div className="mt-7 space-y-3">
              {[
                'Multi-currency support (USD, NGN, GBP, EUR, KES, CAD)',
                'One-click downloadable PNG & PDF rent receipts',
                'Real WhatsApp & Email rent reminder dispatch',
                'Offline-first with JSON backup & restore anytime',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15">
            <p className="text-[11px] font-semibold text-slate-300 mb-3">
              Want to explore with sample properties & tenants first?
            </p>
            <button
              onClick={onEnterDemo}
              className="w-full py-3 px-4 rounded-2xl bg-white text-[#111827] hover:bg-slate-100 text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
            >
              Launch Interactive Demo Portfolio
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-7 bento-card p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <BrandLogo />
              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    mode === 'signup' ? 'bg-[#6C5CE7] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Register Landlord
                </button>
                <button
                  onClick={() => {
                    setMode('tenant');
                    setError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    mode === 'tenant' ? 'bg-[#111827] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Tenant Login
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* SIGN IN */}
            {mode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Welcome back</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sign in to your landlord or estate manager workspace
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@estate.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Passcode</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your workspace passcode"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#111827] hover:bg-[#1f2937] text-white text-sm font-extrabold shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  Sign In to Workspace
                </button>

                {existingLandlord?.email && (
                  <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-3">
                    <div className="text-xs">
                      <p className="font-bold text-slate-800">Saved local workspace detected</p>
                      <p className="text-slate-500">
                        {existingLandlord.fullName} ({existingLandlord.email})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onLoginLandlord}
                      className="px-3.5 py-2 rounded-xl bg-[#6C5CE7] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      Continue
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* REGISTER LANDLORD */}
            {mode === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-3.5">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Create Your Estate Workspace
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Set up your real landlord or estate management portfolio in seconds
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                    <input
                      required
                      value={signupForm.fullName}
                      onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })}
                      placeholder="e.g. David Okafor"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Estate / Company Name
                    </label>
                    <input
                      required
                      value={signupForm.companyName}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, companyName: e.target.value })
                      }
                      placeholder="e.g. Prime Haven Estates"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      placeholder="david@primehaven.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                    <input
                      required
                      value={signupForm.phone}
                      onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                      placeholder="+234 801 234 5678"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Account Role
                    </label>
                    <select
                      value={signupForm.roleTitle}
                      onChange={(e) => setSignupForm({ ...signupForm, roleTitle: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option>Landlord</option>
                      <option>Estate Manager</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Currency
                    </label>
                    <select
                      value={signupForm.currency}
                      onChange={(e) => setSignupForm({ ...signupForm, currency: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Passcode
                    </label>
                    <input
                      type="password"
                      required
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      placeholder="Create passcode"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <button
                      type="button"
                      key={plan.id}
                      onClick={() => setSignupForm({ ...signupForm, planId: plan.id })}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        signupForm.planId === plan.id
                          ? 'border-[#6C5CE7] bg-indigo-50/70'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-xs font-extrabold text-slate-900">
                        {plan.name.split(' ')[0]}
                      </p>
                      <p className="text-xs font-bold text-[#6C5CE7]">${plan.monthlyPrice}/mo</p>
                    </button>
                  ))}
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signupForm.startFresh}
                    onChange={(e) =>
                      setSignupForm({ ...signupForm, startFresh: e.target.checked })
                    }
                    className="mt-0.5 accent-[#6C5CE7]"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <FolderPlus className="w-3.5 h-3.5 text-[#6C5CE7]" />
                      Start with a clean, empty portfolio (recommended for real use)
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Uncheck to keep sample properties & tenants for testing.
                    </p>
                  </div>
                </label>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-sm font-extrabold shadow-lg shadow-[#6C5CE7]/25 transition cursor-pointer"
                >
                  Create Account & Launch Workspace
                </button>
              </form>
            )}

            {/* TENANT LOGIN */}
            {mode === 'tenant' && (
              <form onSubmit={handleTenantSignIn} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Tenant Resident Portal</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Access your rent balance, receipts, estate notices, maintenance & visitor QR passes
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Registered Email or Phone
                  </label>
                  <input
                    required
                    value={tenantLookup}
                    onChange={(e) => setTenantLookup(e.target.value)}
                    placeholder="e.g. leslie.alexander@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#111827] hover:bg-[#1f2937] text-white text-sm font-extrabold shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  Enter Tenant Portal
                </button>

                {tenants.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase mb-2">
                      Quick Resident Access
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {tenants.slice(0, 3).map((t) => (
                        <button
                          type="button"
                          key={t.id}
                          onClick={() => onLoginTenant(t.id)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          <img
                            src={t.avatar}
                            alt={t.name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Data stored securely on your
              device
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-[#6C5CE7]" /> RentWise v2.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
