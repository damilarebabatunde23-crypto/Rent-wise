import React, { useState } from 'react';
import { Megaphone, Pin, Plus, Trash2, Building2, X, Send } from 'lucide-react';

export default function AnnouncementsView({
  announcements,
  properties,
  landlord,
  onAddAnnouncement,
  onTogglePin,
  onDeleteAnnouncement,
}) {
  const [showModal, setShowModal] = useState(false);
  const [filterEstate, setFilterEstate] = useState('all');
  const [form, setForm] = useState({
    title: '',
    body: '',
    propertyId: 'all',
    priority: 'Important',
  });

  const filtered =
    filterEstate === 'all'
      ? announcements
      : announcements.filter((a) => a.propertyId === 'all' || a.propertyId === filterEstate);

  const sorted = [...filtered].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    onAddAnnouncement({
      ...form,
      author: landlord.fullName,
    });
    setShowModal(false);
    setForm({ title: '', body: '', propertyId: 'all', priority: 'Important' });
  };

  const priorityStyles = {
    Important: 'bg-rose-50 text-rose-600 border-rose-200',
    Info: 'bg-indigo-50 text-[#6C5CE7] border-indigo-200',
    Normal: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Estate Announcements & Notice Board
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Broadcast estate updates, utility schedules, and community notices straight to the Tenant Portal
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={filterEstate}
            onChange={(e) => setFilterEstate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700"
          >
            <option value="all">All Estates</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post Announcement
          </button>
        </div>
      </div>

      {/* Notices Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sorted.map((ann) => {
          const prop = properties.find((p) => p.id === ann.propertyId);
          return (
            <div
              key={ann.id}
              className={`bento-card p-5 flex flex-col justify-between gap-4 ${
                ann.pinned ? 'ring-2 ring-[#6C5CE7]/40' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        priorityStyles[ann.priority]
                      }`}
                    >
                      {ann.priority}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-[#6C5CE7]" />
                      {ann.propertyId === 'all' ? 'All Estates' : prop?.name || 'Estate'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onTogglePin(ann.id)}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        ann.pinned
                          ? 'bg-indigo-50 text-[#6C5CE7]'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title="Pin notice"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteAnnouncement(ann.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete notice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-3">{ann.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">{ann.body}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                <span>Posted by {ann.author}</span>
                <span>{ann.createdAt}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Announcement Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">Broadcast Estate Notice</h3>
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
                <label className="block text-xs font-bold text-slate-600 mb-1">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Elevator Inspection on Monday"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Audience</label>
                  <select
                    value={form.propertyId}
                    onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="all">All Estates</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Important</option>
                    <option>Info</option>
                    <option>Normal</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Write your notice to residents..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#6C5CE7] hover:bg-[#5848d6] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Publish to Portal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
