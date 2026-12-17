import React, { useState } from 'react';
import {
  Building2,
  Landmark,
  Download,
  Upload,
  Trash2,
  UploadCloud,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

export default function SettingsView({
  landlord,
  bankDetails,
  onSaveProfile,
  onSaveBankDetails,
  onExportBackup,
  onImportBackup,
  onStartFresh,
}) {
  const [profile, setProfile] = useState({
    fullName: landlord.fullName || '',
    companyName: landlord.companyName || '',
    email: landlord.email || '',
    phone: landlord.phone || '',
    roleTitle: landlord.roleTitle || 'Landlord',
    logoUrl: landlord.logoUrl || '',
  });

  const [bank, setBank] = useState({
    bankName: bankDetails?.bankName || 'First National Bank',
    accountName: bankDetails?.accountName || landlord.companyName || 'Hossain Estate Holdings',
    accountNumber: bankDetails?.accountNumber || '0148-2930-8841',
    instructions:
      bankDetails?.instructions ||
      'Include your Apartment Unit # as payment reference so we can issue your receipt immediately.',
  });

  const [confirmClear, setConfirmClear] = useState(false);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, logoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        onImportBackup(parsed);
      } catch {
        alert('Invalid backup file. Please select a valid RentWise .json backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">
          Workspace Settings & Data Backup
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Customize your estate branding, rent payment bank instructions, and export/restore your data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Estate Profile & Custom Logo */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveProfile(profile);
          }}
          className="lg:col-span-6 bento-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Landlord & Estate Branding
              </h3>
              <p className="text-[11px] text-slate-400">
                Shown on official receipts, leases, and the Tenant Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            {profile.logoUrl ? (
              <img
                src={profile.logoUrl}
                alt="Company Logo"
                className="w-14 h-14 rounded-xl object-contain bg-white p-1 border border-slate-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-indigo-100/70 text-[#6C5CE7] flex items-center justify-center font-extrabold text-lg">
                {(profile.companyName || 'RW').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-800">Estate / Company Logo</p>
              <p className="text-[11px] text-slate-400 mb-2">PNG or JPG — appears on receipts</p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <UploadCloud className="w-3.5 h-3.5 text-[#6C5CE7]" />
                Upload Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
              <input
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Estate / Portfolio Name
              </label>
              <input
                value={profile.companyName}
                onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Save Profile & Branding
          </button>
        </form>

        {/* Rent Payment Bank Details */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveBankDetails(bank);
          }}
          className="lg:col-span-6 bento-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Rent Collection Bank Details
              </h3>
              <p className="text-[11px] text-slate-400">
                Displayed to tenants in the Tenant Portal so they know where to transfer rent
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Bank Name</label>
            <input
              value={bank.bankName}
              onChange={(e) => setBank({ ...bank, bankName: e.target.value })}
              placeholder="e.g. GTBank / Chase / Barclays"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Account Name</label>
              <input
                value={bank.accountName}
                onChange={(e) => setBank({ ...bank, accountName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Account Number</label>
              <input
                value={bank.accountNumber}
                onChange={(e) => setBank({ ...bank, accountNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Payment Instructions for Tenants
            </label>
            <textarea
              rows={3}
              value={bank.instructions}
              onChange={(e) => setBank({ ...bank, instructions: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save Bank Instructions
          </button>
        </form>
      </div>

      {/* Data Backup, Restore & Start Fresh */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bento-card p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Full Workspace Backup & Restore (JSON)
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Because RentWise runs 100% in your browser with zero server fees, export a backup file
              periodically to safely save your properties, tenants, payment history, leases, and
              documents — or move your data to another computer or phone.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Backup (.json)
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer">
              <Upload className="w-4 h-4 text-[#6C5CE7]" />
              Restore from Backup (.json)
              <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bento-card p-6 border border-rose-100 bg-rose-50/30 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-rose-700 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> Start Fresh (Clear Sample Data)
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Ready to use RentWise for your own real properties? Wipe all sample estates, tenants,
              and receipts while keeping your landlord profile and bank details intact.
            </p>
          </div>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onStartFresh();
                  setConfirmClear(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Clear All Records
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmClear(true)}
              className="w-fit inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Demo Data & Start Fresh
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
