import React, { useState } from 'react';
import {
  FolderLock,
  ClipboardCheck,
  Upload,
  FileText,
  Trash2,
  Plus,
  CheckCircle2,
  AlertTriangle,
  X,
  Building2,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

export default function DocumentsInspectionsView({
  documents,
  inspections,
  properties,
  tenants,
  landlord,
  onAddDocument,
  onDeleteDocument,
  onCreateInspection,
  onUpdateInspectionItem,
}) {
  const { fmt } = useCurrency();
  const [subTab, setSubTab] = useState('vault'); // 'vault' | 'inspections'
  const [catFilter, setCatFilter] = useState('All');
  const [showDocModal, setShowDocModal] = useState(false);
  const [showInsModal, setShowInsModal] = useState(false);
  const [activeInsId, setActiveInsId] = useState(inspections[0]?.id || null);

  const [docForm, setDocForm] = useState({
    name: '',
    category: 'Insurance',
    propertyId: properties[0]?.id || '',
    expiryDate: '2027-12-31',
    fileSize: '450 KB',
    previewUrl: null,
  });

  const [insForm, setInsForm] = useState({
    type: 'Move-In',
    tenantId: tenants[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
  });

  const filteredDocs =
    catFilter === 'All' ? documents : documents.filter((d) => d.category === catFilter);

  const activeInspection =
    inspections.find((i) => i.id === activeInsId) || inspections[0] || null;
  const activeInsTenant =
    activeInspection && tenants.find((t) => t.id === activeInspection.tenantId);
  const activeInsProp =
    activeInspection && properties.find((p) => p.id === activeInspection.propertyId);
  const activeInsUnit = activeInsProp?.units.find((u) => u.id === activeInspection?.unitId);

  const totalDeductions = activeInspection
    ? activeInspection.items.reduce((s, item) => s + Number(item.deduction || 0), 0)
    : 0;
  const depositHeld = activeInsTenant?.deposit || 0;
  const refundableBalance = Math.max(0, depositHeld - totalDeductions);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const reader = new FileReader();
    reader.onload = () => {
      setDocForm((prev) => ({
        ...prev,
        name: file.name,
        fileSize: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`,
        previewUrl: file.type.startsWith('image/') ? reader.result : null,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDocSubmit = (e) => {
    e.preventDefault();
    if (!docForm.name.trim()) return;
    onAddDocument(docForm);
    setShowDocModal(false);
    setDocForm({
      name: '',
      category: 'Insurance',
      propertyId: properties[0]?.id || '',
      expiryDate: '2027-12-31',
      fileSize: '450 KB',
      previewUrl: null,
    });
  };

  const handleInsSubmit = (e) => {
    e.preventDefault();
    const t = tenants.find((x) => x.id === insForm.tenantId);
    if (!t) return;
    const newId = onCreateInspection({
      type: insForm.type,
      tenantId: t.id,
      propertyId: t.propertyId,
      unitId: t.unitId,
      date: insForm.date,
      inspector: landlord.fullName,
    });
    setActiveInsId(newId);
    setShowInsModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Document Vault & Unit Inspections
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Store leases, IDs, insurance policies, and conduct Move-In / Move-Out deposit checklists
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 text-xs font-bold">
            <button
              onClick={() => setSubTab('vault')}
              className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                subTab === 'vault' ? 'bg-[#111827] text-white' : 'text-slate-500'
              }`}
            >
              <FolderLock className="w-3.5 h-3.5" /> Document Vault
            </button>
            <button
              onClick={() => setSubTab('inspections')}
              className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                subTab === 'inspections' ? 'bg-[#6C5CE7] text-white' : 'text-slate-500'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" /> Inspections & Deposit
            </button>
          </div>
          {subTab === 'vault' ? (
            <button
              onClick={() => setShowDocModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              <Upload className="w-4 h-4" /> Upload Document
            </button>
          ) : (
            <button
              onClick={() => setShowInsModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6C5CE7] text-white text-xs font-bold shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Inspection
            </button>
          )}
        </div>
      </div>

      {subTab === 'vault' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/70 w-fit text-xs font-bold">
            {['All', 'Insurance', 'Tenant ID', 'Property Deed', 'Lease', 'Vendor Invoice'].map(
              (c) => (
                <button
                  key={c}
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                    catFilter === c ? 'bg-[#111827] text-white' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {c}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => {
              const prop = properties.find((p) => p.id === doc.propertyId);
              return (
                <div key={doc.id} className="bento-card p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {doc.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            doc.status === 'Expiring Soon'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900 mt-2 break-words">
                        {doc.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {prop?.name || 'Portfolio'} • {doc.fileSize}
                      </p>
                    </div>
                  </div>
                  {doc.previewUrl && (
                    <img
                      src={doc.previewUrl}
                      alt={doc.name}
                      className="w-full h-28 object-cover rounded-xl border border-slate-100"
                    />
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                    <span>Expires: {doc.expiryDate}</span>
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Inspections List */}
          <div className="lg:col-span-4 space-y-3">
            {inspections.map((ins) => {
              const t = tenants.find((x) => x.id === ins.tenantId);
              const p = properties.find((x) => x.id === ins.propertyId);
              const u = p?.units.find((x) => x.id === ins.unitId);
              const ded = ins.items.reduce((s, x) => s + Number(x.deduction || 0), 0);
              const selected = activeInspection?.id === ins.id;
              return (
                <div
                  key={ins.id}
                  onClick={() => setActiveInsId(ins.id)}
                  className={`bento-card p-4 cursor-pointer transition-all ${
                    selected ? 'ring-2 ring-[#6C5CE7]' : 'hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        ins.type === 'Move-In'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-pink-50 text-pink-600'
                      }`}
                    >
                      {ins.type} Checklist
                    </span>
                    <span className="text-[11px] text-slate-400">{ins.date}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-2">{t?.name}</h4>
                  <p className="text-xs text-slate-500">
                    {p?.name} • {u?.number}
                  </p>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between text-xs">
                    <span className="text-slate-400">Deductions</span>
                    <span className="font-extrabold text-rose-600 tabular-nums">{fmt(ded)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Active Checklist & Deposit Calculator */}
          {activeInspection && (
            <div className="lg:col-span-8 bento-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {activeInspection.type} Inspection — {activeInsTenant?.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {activeInsProp?.name} • {activeInsUnit?.number} • Inspector:{' '}
                    {activeInspection.inspector}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Deposit Held</p>
                    <p className="font-extrabold text-slate-900 tabular-nums">{fmt(depositHeld)}</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-100">
                    <p className="text-[10px] text-rose-500 font-bold uppercase">Deductions</p>
                    <p className="font-extrabold text-rose-600 tabular-nums">
                      -{fmt(totalDeductions)}
                    </p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
                    <p className="text-[10px] text-emerald-700 font-bold uppercase">Refund Due</p>
                    <p className="font-extrabold text-emerald-700 tabular-nums">
                      {fmt(refundableBalance)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {activeInspection.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                  >
                    <div className="sm:col-span-4">
                      <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                        {item.condition === 'Good' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                        {item.room}
                      </p>
                    </div>
                    <div className="sm:col-span-3 flex gap-1">
                      {['Good', 'Fair', 'Damaged'].map((cond) => (
                        <button
                          key={cond}
                          onClick={() =>
                            onUpdateInspectionItem(activeInspection.id, item.id, {
                              condition: cond,
                              deduction: cond === 'Good' ? 0 : item.deduction,
                            })
                          }
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                            item.condition === cond
                              ? cond === 'Good'
                                ? 'bg-emerald-500 text-white'
                                : cond === 'Fair'
                                ? 'bg-amber-500 text-white'
                                : 'bg-rose-500 text-white'
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}
                        >
                          {cond}
                        </button>
                      ))}
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        value={item.notes}
                        onChange={(e) =>
                          onUpdateInspectionItem(activeInspection.id, item.id, {
                            notes: e.target.value,
                          })
                        }
                        placeholder="Condition notes..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px]"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-400">Ded.$</span>
                      <input
                        type="number"
                        min="0"
                        value={item.deduction}
                        onChange={(e) =>
                          onUpdateInspectionItem(activeInspection.id, item.id, {
                            deduction: Number(e.target.value || 0),
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-right tabular-nums"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Document Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Upload to Document Vault</h3>
              <button
                onClick={() => setShowDocModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDocSubmit} className="space-y-3.5">
              <label className="block p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#6C5CE7] text-center cursor-pointer bg-slate-50">
                <Upload className="w-5 h-5 text-[#6C5CE7] mx-auto mb-1" />
                <p className="text-xs font-bold text-slate-700">
                  {docForm.name || 'Choose a local PDF or Image file'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Stored locally in your browser</p>
                <input type="file" onChange={handleFileChange} className="hidden" />
              </label>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Document Name</label>
                <input
                  required
                  value={docForm.name}
                  onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                  placeholder="e.g. Tenant Passport ID.pdf"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                  <select
                    value={docForm.category}
                    onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Insurance</option>
                    <option>Tenant ID</option>
                    <option>Property Deed</option>
                    <option>Lease</option>
                    <option>Vendor Invoice</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Estate</label>
                  <select
                    value={docForm.propertyId}
                    onChange={(e) => setDocForm({ ...docForm, propertyId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={docForm.expiryDate}
                  onChange={(e) => setDocForm({ ...docForm, expiryDate: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#111827] cursor-pointer"
                >
                  Save to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Inspection Modal */}
      {showInsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Start Unit Inspection</h3>
              <button
                onClick={() => setShowInsModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleInsSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Inspection Type</label>
                <select
                  value={insForm.type}
                  onChange={(e) => setInsForm({ ...insForm, type: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Move-In</option>
                  <option>Move-Out</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tenant & Unit</label>
                <select
                  value={insForm.tenantId}
                  onChange={(e) => setInsForm({ ...insForm, tenantId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Inspection Date</label>
                <input
                  type="date"
                  value={insForm.date}
                  onChange={(e) => setInsForm({ ...insForm, date: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInsModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#6C5CE7] cursor-pointer"
                >
                  Create Checklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
