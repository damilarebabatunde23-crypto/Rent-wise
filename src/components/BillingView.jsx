import React, { useState } from 'react';
import { Check, Sparkles, Building2, Layers, ShieldCheck } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/seedData';
import { useCurrency } from '../context/CurrencyContext';

export default function BillingView({
  landlord,
  properties,
  onSelectPlan,
}) {
  const { fmt: formatCurrency } = useCurrency();
  const [annual, setAnnual] = useState(landlord.billingCycle === 'annual');
  const [portfolioEstates, setPortfolioEstates] = useState(Math.max(1, properties.length));

  const totalUnits = properties.reduce((sum, p) => sum + p.units.length, 0);
  const currentPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === landlord.planId) || SUBSCRIPTION_PLANS[1];

  const estatePct = Math.min(100, Math.round((properties.length / currentPlan.maxEstates) * 100));
  const unitPct = Math.min(100, Math.round((totalUnits / currentPlan.maxUnits) * 100));

  const recommendedPlan =
    portfolioEstates <= 2
      ? SUBSCRIPTION_PLANS[0]
      : portfolioEstates <= 10
      ? SUBSCRIPTION_PLANS[1]
      : SUBSCRIPTION_PLANS[2];

  return (
    <div className="space-y-6">
      {/* Header + Billing Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Estate Subscription & Billing
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Simple monthly subscription per estate or property portfolio — scale effortlessly
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <button
            onClick={() => setAnnual(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              !annual ? 'bg-[#111827] text-white' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              annual ? 'bg-[#6C5CE7] text-white' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Annual
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-extrabold">
              -20%
            </span>
          </button>
        </div>
      </div>

      {/* Current Usage Banner */}
      <div className="rounded-[24px] p-6 bg-gradient-to-r from-[#111827] via-[#1E2438] to-[#2B2559] text-white shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Active Subscription
            </span>
            <h3 className="text-2xl font-extrabold mt-3">{currentPlan.name}</h3>
            <p className="text-xs text-slate-300 mt-1">
              {landlord.companyName} • Billed {annual ? 'annually' : 'monthly'} at{' '}
              <strong className="text-white">
                {formatCurrency(annual ? currentPlan.annualPrice : currentPlan.monthlyPrice)}/mo
              </strong>
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Building2 className="w-4 h-4 text-sky-400" /> Estates Managed
                </span>
                <span className="font-extrabold">
                  {properties.length} / {currentPlan.maxEstates > 500 ? '∞' : currentPlan.maxEstates}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-400"
                  style={{ width: `${Math.max(8, estatePct)}%` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Layers className="w-4 h-4 text-emerald-400" /> Apartment Units
                </span>
                <span className="font-extrabold">
                  {totalUnits} / {currentPlan.maxUnits > 5000 ? '∞' : currentPlan.maxUnits}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${Math.max(8, unitPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const price = annual ? plan.annualPrice : plan.monthlyPrice;
          const isCurrent = landlord.planId === plan.id;
          const isPopular = plan.id === 'growth';

          return (
            <div
              key={plan.id}
              className={`bento-card p-6 flex flex-col justify-between relative ${
                isPopular ? 'ring-2 ring-[#6C5CE7] shadow-xl' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                      isPopular
                        ? 'bg-indigo-50 text-[#6C5CE7]'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {plan.badge}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      Current Plan
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 mt-4">{plan.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(price)}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">/ month per portfolio</span>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-600">
                      <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onSelectPlan(plan.id, annual ? 'annual' : 'monthly')}
                disabled={isCurrent && landlord.billingCycle === (annual ? 'annual' : 'monthly')}
                className={`mt-7 w-full py-3 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
                  isCurrent && landlord.billingCycle === (annual ? 'annual' : 'monthly')
                    ? 'bg-slate-100 text-slate-400 cursor-default'
                    : isPopular
                    ? 'bg-[#6C5CE7] hover:bg-[#5848d6] text-white shadow-lg shadow-[#6C5CE7]/25'
                    : 'bg-[#111827] hover:bg-[#1f2937] text-white'
                }`}
              >
                {isCurrent && landlord.billingCycle === (annual ? 'annual' : 'monthly')
                  ? 'Active Plan'
                  : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Portfolio Estimator */}
      <div className="bento-card p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex-1 w-full">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6C5CE7] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Portfolio Pricing Calculator
          </div>
          <h4 className="text-base font-extrabold text-slate-900 mt-1">
            How many estates do you manage?{' '}
            <span className="text-[#6C5CE7]">{portfolioEstates} Estates</span>
          </h4>
          <input
            type="range"
            min="1"
            max="20"
            value={portfolioEstates}
            onChange={(e) => setPortfolioEstates(Number(e.target.value))}
            className="w-full mt-3 accent-[#6C5CE7] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 font-semibold mt-1">
            <span>1 Estate</span>
            <span>5 Estates</span>
            <span>10 Estates</span>
            <span>20+ Estates</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-center min-w-[230px]">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Recommended Tier</p>
          <p className="text-lg font-extrabold text-slate-900 mt-0.5">{recommendedPlan.name}</p>
          <p className="text-xs font-bold text-[#6C5CE7] mt-0.5">
            {formatCurrency(annual ? recommendedPlan.annualPrice : recommendedPlan.monthlyPrice)}/mo • All-inclusive
          </p>
        </div>
      </div>
    </div>
  );
}
