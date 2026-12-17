import React, { useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  TrendingUp,
  TrendingDown,
  MapPin,
  Users,
  Wallet,
  Wrench,
  CreditCard,
  ChevronRight,
  BellRing,
  Sparkles,
  CheckCircle2,
  MoreHorizontal,
  MessageSquare,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { MONTHLY_REVENUE_SERIES, WEEKLY_COLLECTION_SERIES } from '../data/seedData';

export default function DashboardView({
  properties,
  tenants,
  payments,
  maintenance,
  onNavigate,
  onOpenReceiveModal,
  onOpenAddProperty,
  onQuickRemind,
  onSelectTenant,
}) {
  const { fmt: formatCurrency } = useCurrency();
  const [hoveredPoint, setHoveredPoint] = useState(4);
  const [hoveredBar, setHoveredBar] = useState(5);

  // Live computed metrics
  const allUnits = properties.flatMap((p) => p.units);
  const occupiedCount = allUnits.filter((u) => u.status === 'Occupied').length;
  const bookedCount = allUnits.filter((u) => u.status === 'Booked').length;
  const vacantCount = allUnits.filter((u) => u.status === 'Vacant').length;
  const totalUnits = allUnits.length || 1;

  const currentMonthPayments = payments.filter((p) => p.period === 'December 2026');
  const overduePayments = payments.filter((p) => p.status === 'Overdue');
  const upcomingPayments = payments.filter((p) => p.status === 'Upcoming');
  const paidThisMonth = currentMonthPayments.filter((p) => p.status === 'Paid');

  const totalOverdueAmt = overduePayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalUpcomingAmt = upcomingPayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalReceivedMonth = paidThisMonth.reduce((s, p) => s + Number(p.amount), 0);
  const totalExpectedMonth =
    currentMonthPayments.reduce((s, p) => s + Number(p.amount), 0) || 1;
  const collectionPct = Math.min(100, Math.round((totalReceivedMonth / totalExpectedMonth) * 100));

  const totalMaintenanceCost = maintenance.reduce((s, m) => s + Number(m.estimatedCost || 0), 0);
  const totalIncomeAll = payments
    .filter((p) => p.status === 'Paid')
    .reduce((s, p) => s + Number(p.amount), 0);

  // Donut chart stroke geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const occLen = (occupiedCount / totalUnits) * circumference;
  const bookLen = (bookedCount / totalUnits) * circumference;
  const vacLen = (vacantCount / totalUnits) * circumference;

  const featuredProperty = properties[0];
  const spotlightTenant = tenants[0];
  const expiringTenant = tenants.find((t) => t.status === 'Expiring Soon') || tenants[1] || tenants[0];

  // Spline chart points
  const chartW = 420;
  const chartH = 155;
  const maxVal = Math.max(...WEEKLY_COLLECTION_SERIES.map((d) => d.value), 12000);
  const coords = WEEKLY_COLLECTION_SERIES.map((d, i) => ({
    x: 16 + (i * (chartW - 32)) / (WEEKLY_COLLECTION_SERIES.length - 1),
    y: chartH - 22 - (d.value / maxVal) * (chartH - 42),
    ...d,
  }));

  const buildSmoothPath = (pts) => {
    if (!pts.length) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q ${pts[i].x} ${pts[i].y}, ${xc} ${yc}`;
    }
    const last = pts[pts.length - 1];
    d += ` T ${last.x} ${last.y}`;
    return d;
  };

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${chartH - 12} L ${coords[0].x} ${chartH - 12} Z`;
  const activePt = coords[hoveredPoint] || coords[4];

  return (
    <div className="space-y-5">
      {/* Row 1: Top Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Column 1 (3 cols): Stacked KPI cards + Teal Reminder Card */}
        <div className="md:col-span-3 flex flex-col gap-5">
          {/* Rent Overdue KPI */}
          <div
            onClick={() => onNavigate('payments')}
            className="bento-card bento-card-hover p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="w-7 h-7 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4" />
                </span>
                Rent overdue
              </div>
              <span className="text-[11px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                {overduePayments.length} late <TrendingDown className="w-3 h-3" />
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(totalOverdueAmt)}
            </p>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {overduePayments.length} Overdue invoices • Click to resolve
            </p>
          </div>

          {/* Upcoming Payments KPI */}
          <div
            onClick={() => onNavigate('payments')}
            className="bento-card bento-card-hover p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CalendarClock className="w-4 h-4" />
                </span>
                Upcoming payments
              </div>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                +15.8% <TrendingUp className="w-3 h-3" />
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(totalUpcomingAmt)}
            </p>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {upcomingPayments.length} due this month
            </p>
          </div>

          {/* Teal Action Card (inspired by "Check bill") */}
          <div className="rounded-[24px] p-5 bg-gradient-to-br from-[#5EA6B0] to-[#468E99] text-white shadow-lg shadow-[#5EA6B0]/25 flex flex-col justify-between min-h-[156px]">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold tracking-tight">Auto Reminders</h3>
                <BellRing className="w-4 h-4 text-white/80" />
              </div>
              <p className="text-xs text-white/80 mt-1 font-medium">Next batch: Today 5:00 PM</p>
            </div>
            <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/20">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={expiringTenant?.avatar}
                  alt={expiringTenant?.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-white/50 shrink-0"
                />
                <span className="text-xs font-semibold truncate">
                  {overduePayments.length + upcomingPayments.length} queued
                </span>
              </div>
              <button
                onClick={onQuickRemind}
                className="text-xs font-bold bg-white text-[#3F818B] px-3 py-1.5 rounded-xl hover:bg-white/90 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                Send now
              </button>
            </div>
          </div>
        </div>

        {/* Column 2 (3 cols): Purple Lease Alert + Property Units Donut */}
        <div className="md:col-span-3 flex flex-col gap-5">
          {/* Vibrant Purple Event Card */}
          <div
            onClick={() => expiringTenant && onSelectTenant(expiringTenant)}
            className="rounded-[24px] p-5 bg-gradient-to-br from-[#6C5CE7] to-[#5643E0] text-white shadow-lg shadow-[#6C5CE7]/25 cursor-pointer hover:scale-[1.01] transition-transform"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                Lease Alert
              </span>
              <Sparkles className="w-4 h-4 text-white/80" />
            </div>
            <h3 className="text-lg font-extrabold mt-2.5 leading-snug">Lease expires today!</h3>
            <p className="text-xs text-white/80 mt-0.5">Renewal review • 12:25 - 1:20 PM</p>
            <div className="flex items-center gap-2.5 mt-4">
              <img
                src={expiringTenant?.avatar}
                alt={expiringTenant?.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/60"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold">{expiringTenant?.name}</p>
                <p className="text-[11px] text-white/75">Click to view lease record</p>
              </div>
            </div>
          </div>

          {/* Property Units Donut Card */}
          <div className="bento-card p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-800">Property Units</h3>
              <button
                onClick={() => onNavigate('properties')}
                className="text-xs font-semibold text-[#6C5CE7] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="relative flex items-center justify-center my-2">
              <svg viewBox="0 0 140 140" className="w-40 h-40 -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="16"
                />
                {/* Occupied (Purple) */}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#6C5CE7"
                  strokeWidth="16"
                  strokeDasharray={`${occLen} ${circumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="round"
                />
                {/* Booked (Pink) */}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#F783D1"
                  strokeWidth="16"
                  strokeDasharray={`${bookLen} ${circumference}`}
                  strokeDashoffset={-occLen}
                  strokeLinecap="round"
                />
                {/* Vacant (Slate) */}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="16"
                  strokeDasharray={`${vacLen} ${circumference}`}
                  strokeDashoffset={-(occLen + bookLen)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {allUnits.length}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">Total Units</span>
              </div>
            </div>

            <div className="flex items-center justify-around pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6C5CE7]" />
                <span className="text-slate-600 font-medium">Occupied ({occupiedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F783D1]" />
                <span className="text-slate-600 font-medium">Booked ({bookedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="text-slate-600 font-medium">Vacant ({vacantCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3 (6 cols): Rental Payments Spline Area Chart + Bottom Row (Total Revenue + Rent Received) */}
        <div className="md:col-span-6 flex flex-col gap-5">
          {/* Rental Payments Spline Card */}
          <div className="bento-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900">Rental Payments</h3>
                <p className="text-xs text-slate-400">Live portfolio cashflow & collections</p>
              </div>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                Last 30 days
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Left 3 mini metrics */}
              <div className="sm:col-span-4 space-y-3.5">
                <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-100">
                  <p className="text-[11px] font-semibold text-slate-500">Total Income</p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(totalIncomeAll)}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600">+15.8%</span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100">
                  <p className="text-[11px] font-semibold text-slate-500">Total Overdue</p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(totalOverdueAmt)}
                    </span>
                    <span className="text-[10px] font-bold text-rose-500">Action</span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500">Maintenance Cost</p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(totalMaintenanceCost)}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500">
                      {maintenance.length} jobs
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Interactive Spline SVG */}
              <div className="sm:col-span-8 relative">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-44 overflow-visible">
                  <defs>
                    <linearGradient id="rentAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#42B4F5" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#42B4F5" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  {[0.25, 0.5, 0.75].map((r, idx) => (
                    <line
                      key={idx}
                      x1="12"
                      x2={chartW - 12}
                      y1={r * (chartH - 28)}
                      y2={r * (chartH - 28)}
                      stroke="#F1F5F9"
                      strokeDasharray="4 4"
                    />
                  ))}
                  {/* Vertical dashed guide for active point */}
                  <line
                    x1={activePt.x}
                    x2={activePt.x}
                    y1={12}
                    y2={chartH - 16}
                    stroke="#94A3B8"
                    strokeDasharray="3 3"
                    strokeWidth="1.2"
                  />
                  <path d={areaPath} fill="url(#rentAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {coords.map((pt, i) => (
                    <g
                      key={pt.label}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(i)}
                    >
                      <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredPoint === i ? 6 : 3.5}
                        fill={hoveredPoint === i ? '#FFFFFF' : '#38BDF8'}
                        stroke="#38BDF8"
                        strokeWidth={hoveredPoint === i ? 3 : 1.5}
                      />
                      <text
                        x={pt.x}
                        y={chartH}
                        textAnchor="middle"
                        className="text-[10px] fill-slate-400 font-medium"
                      >
                        {pt.label}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Floating Dark Tooltip Pill (matches screenshot!) */}
                <div
                  className="absolute top-2 right-2 bg-[#111827] text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-lg pointer-events-none"
                >
                  {activePt.label}: {formatCurrency(activePt.value)} ({activePt.units} Units)
                </div>
              </div>
            </div>
          </div>

          {/* Rent Received Progress + Payment Due Quick Action */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Rent Received Progress */}
            <div className="bento-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  Rent received
                </span>
                <span className="text-xs font-bold text-emerald-600">{collectionPct}%</span>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
                <p className="text-xl xl:text-2xl font-extrabold text-slate-900 tabular-nums">
                  {formatCurrency(totalReceivedMonth)}
                </p>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-700 tabular-nums">
                    {formatCurrency(totalExpectedMonth)}
                  </p>
                  <p className="text-[11px] text-slate-400">Due this month</p>
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
                  style={{ width: `${collectionPct}%` }}
                />
              </div>
            </div>

            {/* Payment Due Quick Receive Card */}
            <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">Pending & Overdue</p>
                <p className="text-xl xl:text-2xl font-extrabold text-slate-900 tabular-nums mt-1 truncate">
                  {formatCurrency(totalOverdueAmt + totalUpcomingAmt)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Instant receipt generation</p>
              </div>
              <button
                onClick={onOpenReceiveModal}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-sky-50 text-sky-600 font-bold text-sm hover:bg-sky-100 border border-sky-200/70 transition-colors cursor-pointer shrink-0"
              >
                <CreditCard className="w-4 h-4" />
                Receive
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Bottom Bento Grid (Property Card, Tenant Card, Total Revenue Bar Chart, Pink Alert + Quick Add) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Featured Property Card (3 cols) */}
        {featuredProperty && (
          <div className="md:col-span-3 bento-card overflow-hidden flex flex-col">
            <div className="relative h-36 overflow-hidden">
              <img
                src={featuredProperty.image}
                alt={featuredProperty.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[11px] font-bold text-[#6C5CE7] px-2.5 py-1 rounded-full shadow-sm">
                {featuredProperty.units.length} Units
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-bold text-slate-900 text-sm truncate">
                    {featuredProperty.name}
                  </h4>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {featuredProperty.address}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-1 pt-3 mt-3 border-t border-slate-100 text-center">
                <button
                  onClick={() => onNavigate('tenants')}
                  className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-[#6C5CE7] transition cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] font-semibold">Tenants</span>
                </button>
                <button
                  onClick={() => onNavigate('payments')}
                  className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-[#6C5CE7] transition cursor-pointer"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="text-[10px] font-semibold">Accounting</span>
                </button>
                <button
                  onClick={() => onNavigate('maintenance')}
                  className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-[#6C5CE7] transition cursor-pointer"
                >
                  <Wrench className="w-4 h-4" />
                  <span className="text-[10px] font-semibold">Maintenance</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tenant Spotlight Card (3 cols) */}
        {spotlightTenant && (
          <div className="md:col-span-3 bento-card p-5 flex flex-col justify-between items-center text-center">
            <div className="w-full flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Top Tenant
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onNavigate('reminders')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Send reminder"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('tenants')}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="my-3 flex flex-col items-center">
              <img
                src={spotlightTenant.avatar}
                alt={spotlightTenant.name}
                className="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-50 shadow-md"
              />
              <h4 className="font-bold text-slate-900 mt-3">{spotlightTenant.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Rent from {spotlightTenant.leaseStart}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                {formatCurrency(spotlightTenant.monthlyRent)} / mo
              </span>
            </div>
            <button
              onClick={() => onSelectTenant(spotlightTenant)}
              className="w-full py-2.5 rounded-xl bg-sky-50 text-sky-600 font-bold text-xs hover:bg-sky-100 transition cursor-pointer"
            >
              View profile
            </button>
          </div>
        )}

        {/* Total Revenue Grouped Bar Chart (4 cols) */}
        <div className="md:col-span-4 bento-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Total Revenue</h3>
              <div className="flex items-center gap-3 mt-1 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-slate-600">
                  <span className="w-2 h-2 rounded-full bg-[#42B4F5]" /> Income
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-slate-200" /> Expenses
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              Last 6 Months
            </span>
          </div>

          <div className="flex items-end justify-between gap-2 h-40 pt-4 px-1">
            {MONTHLY_REVENUE_SERIES.map((item, idx) => {
              const incH = Math.round((item.income / 16000) * 100);
              const expH = Math.round((item.expenses / 16000) * 100);
              const isActive = hoveredBar === idx;
              return (
                <div
                  key={item.month}
                  onMouseEnter={() => setHoveredBar(idx)}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div className="w-full flex items-end justify-center gap-1 h-28">
                    <div
                      className={`w-3.5 rounded-t-lg transition-all duration-300 ${
                        isActive ? 'bg-[#6C5CE7]' : 'bg-[#42B4F5]'
                      }`}
                      style={{ height: `${incH}%` }}
                      title={`Income: ${formatCurrency(item.income)}`}
                    />
                    <div
                      className="w-2.5 rounded-t-lg bg-slate-200 group-hover:bg-slate-300 transition-all"
                      style={{ height: `${expH}%` }}
                      title={`Expenses: ${formatCurrency(item.expenses)}`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isActive ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">
              {MONTHLY_REVENUE_SERIES[hoveredBar].month} Net:
            </span>
            <span className="font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(
                MONTHLY_REVENUE_SERIES[hoveredBar].income -
                  MONTHLY_REVENUE_SERIES[hoveredBar].expenses
              )}
            </span>
          </div>
        </div>

        {/* Pink Alert Card + Quick Add Property CTA (2 cols) */}
        <div className="md:col-span-2 flex flex-col gap-4 justify-between">
          <div
            onClick={() => onNavigate('maintenance')}
            className="rounded-[24px] p-4 bg-gradient-to-br from-[#F783D1] to-[#E663BE] text-white shadow-lg shadow-[#F783D1]/30 cursor-pointer hover:scale-[1.02] transition-transform flex-1 flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/25 px-2 py-0.5 rounded-full">
                Maintenance
              </span>
              <h4 className="font-extrabold text-base mt-2 leading-tight">
                {maintenance.filter((m) => m.status !== 'Resolved').length} Open Tickets
              </h4>
              <p className="text-[11px] text-white/85 mt-1">
                {maintenance.filter((m) => m.priority === 'Urgent').length} urgent issue needs dispatch
              </p>
            </div>
            <div className="flex items-center justify-between text-xs font-bold mt-3 pt-2 border-t border-white/25">
              <span>Inspect</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <button
            onClick={onOpenAddProperty}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#111827] hover:bg-[#1f2937] text-white font-bold text-sm shadow-lg shadow-slate-900/15 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>+ Add Property</span>
          </button>
        </div>
      </div>
    </div>
  );
}
