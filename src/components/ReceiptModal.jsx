import React from 'react';
import { X, Download, Printer, CheckCircle2, Building2, Calendar, CreditCard, Zap } from 'lucide-react';
import { downloadReceiptPNG } from '../utils/receiptGenerator';
import { useCurrency } from '../context/CurrencyContext';
import BrandLogo from './BrandLogo';

export default function ReceiptModal({ payment, tenant, property, unit, landlord, onClose }) {
  const { currency, fmt } = useCurrency();
  if (!payment) return null;
  const isPaid = payment.status === 'Paid';

  const utilEntries = payment.utilities
    ? Object.entries(payment.utilities).filter(([, v]) => Number(v) > 0)
    : [];
  const utilTotal = utilEntries.reduce((s, [, v]) => s + Number(v), 0);
  const baseRent = Math.max(0, Number(payment.amount) - utilTotal);

  const handleDownloadPNG = () => {
    downloadReceiptPNG({ payment, tenant, property, unit, landlord, currency });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-[28px] max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/80 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800">Official Payment Receipt</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#6C5CE7] font-semibold">
              {payment.id}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div id="printable-receipt" className="p-7 bg-white">
          <div className="rounded-2xl bg-gradient-to-r from-[#6C5CE7] to-[#42B4F5] p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              {landlord?.logoUrl && (
                <img
                  src={landlord.logoUrl}
                  alt="Logo"
                  className="w-11 h-11 rounded-xl object-contain bg-white p-1 shadow-sm"
                />
              )}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl font-extrabold tracking-tight">RentWise</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                    Receipt ({currency})
                  </span>
                </div>
                <p className="text-xs text-white/85">
                  {landlord?.companyName || 'Estate Management'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">Total Amount</p>
              <p className="text-2xl font-extrabold tabular-nums">{fmt(payment.amount)}</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                isPaid
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isPaid ? 'Paid in Full' : payment.status}
            </span>
            <span className="text-xs text-slate-500 font-medium">Period: {payment.period}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Received From</p>
              <p className="text-sm font-bold text-slate-900">{tenant?.name || 'Tenant'}</p>
              <p className="text-xs text-slate-500 mt-0.5">{tenant?.email}</p>
              <p className="text-xs text-slate-500">{tenant?.phone}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Property & Unit</p>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#6C5CE7]" />
                {property?.name || 'Property'}
              </p>
              <p className="text-xs text-slate-600 font-medium mt-0.5">{unit?.number || 'Unit'}</p>
              <p className="text-xs text-slate-400">{property?.address}</p>
            </div>
          </div>

          {/* Itemized Breakdown when utility/service charges exist */}
          {utilEntries.length > 0 && (
            <div className="mt-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1.5 text-xs">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6C5CE7] flex items-center gap-1 mb-1">
                <Zap className="w-3.5 h-3.5" /> Itemized Rent & Estate Service Charges
              </p>
              <div className="flex justify-between">
                <span className="text-slate-600">Base Apartment Rent</span>
                <span className="font-bold text-slate-900 tabular-nums">{fmt(baseRent)}</span>
              </div>
              {utilEntries.map(([k, val]) => (
                <div key={k} className="flex justify-between capitalize">
                  <span className="text-slate-600">{k} Service Charge</span>
                  <span className="font-semibold text-slate-800 tabular-nums">{fmt(val)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Payment Date
              </span>
              <span className="font-semibold text-slate-800">{payment.paidDate || 'Pending'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" /> Payment Method
              </span>
              <span className="font-semibold text-slate-800">{payment.method}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Notes</span>
              <span className="font-medium text-slate-700 text-right max-w-[240px]">
                {payment.notes || 'Standard monthly rent'}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3">
              <span className="font-bold text-slate-900">Remaining Balance</span>
              <span className="text-lg font-extrabold text-emerald-600 tabular-nums">
                {isPaid ? fmt(0) : fmt(payment.amount)}
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-dashed border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
            <div>
              <p className="font-semibold text-slate-600">Issued by {landlord?.fullName}</p>
              <p>{landlord?.email}</p>
            </div>
            <BrandLogo compact />
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
          <button
            onClick={handleDownloadPNG}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#111827] hover:bg-[#1f2937] shadow-md transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Receipt (PNG)
          </button>
        </div>
      </div>
    </div>
  );
}
