import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Plus,
  BedDouble,
  Bath,
  Trash2,
  X,
  Home,
  CheckCircle2,
  Clock,
  DoorOpen,
  Pencil,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const PRESET_IMAGES = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
];

export default function PropertiesView({
  properties,
  tenants,
  onAddProperty,
  onEditProperty,
  onDeleteProperty,
  onAddUnit,
  onUpdateUnitStatus,
  onDeleteUnit,
  showAddModal,
  setShowAddModal,
}) {
  const { fmt: formatCurrency } = useCurrency();
  const [selectedPropertyId, setSelectedPropertyId] = useState(properties[0]?.id || null);
  const [filterType, setFilterType] = useState('All');
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [editingProp, setEditingProp] = useState(null);

  const [newProp, setNewProp] = useState({
    name: '',
    address: '',
    type: 'Apartment Complex',
    image: PRESET_IMAGES[0],
    initialUnitNumber: 'Apt 101',
    initialUnitRent: 1500,
    initialUnitBeds: 2,
    initialUnitBaths: 1,
  });

  const [newUnit, setNewUnit] = useState({
    number: '',
    beds: 2,
    baths: 1,
    rent: 1500,
    status: 'Vacant',
  });

  const filteredProps =
    filterType === 'All' ? properties : properties.filter((p) => p.type === filterType);

  const activeProperty =
    properties.find((p) => p.id === selectedPropertyId) || properties[0] || null;

  const handleCreateProperty = (e) => {
    e.preventDefault();
    if (!newProp.name.trim() || !newProp.address.trim()) return;
    const createdId = onAddProperty(newProp);
    setSelectedPropertyId(createdId);
    setShowAddModal(false);
    setNewProp({
      name: '',
      address: '',
      type: 'Apartment Complex',
      image: PRESET_IMAGES[Math.floor(Math.random() * PRESET_IMAGES.length)],
      initialUnitNumber: 'Apt 101',
      initialUnitRent: 1500,
      initialUnitBeds: 2,
      initialUnitBaths: 1,
    });
  };

  const handleCreateUnit = (e) => {
    e.preventDefault();
    if (!activeProperty || !newUnit.number.trim()) return;
    onAddUnit(activeProperty.id, {
      ...newUnit,
      beds: Number(newUnit.beds),
      baths: Number(newUnit.baths),
      rent: Number(newUnit.rent),
    });
    setShowAddUnitModal(false);
    setNewUnit({ number: '', beds: 2, baths: 1, rent: 1500, status: 'Vacant' });
  };

  const statusStyles = {
    Occupied: 'bg-indigo-50 text-[#6C5CE7] border-indigo-200',
    Booked: 'bg-pink-50 text-pink-600 border-pink-200',
    Vacant: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Properties & Apartments</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your estates, apartment blocks, and individual rental units
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 text-xs font-semibold">
            {['All', 'Apartment Complex', 'Single-Family Estate'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  filterType === t
                    ? 'bg-[#111827] text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t === 'All' ? 'All Estates' : t.replace(' Estate', '').replace(' Complex', 's')}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </button>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {filteredProps.map((prop) => {
          const occ = prop.units.filter((u) => u.status === 'Occupied').length;
          const total = prop.units.length || 1;
          const pct = Math.round((occ / total) * 100);
          const monthlyPotential = prop.units.reduce((s, u) => s + Number(u.rent), 0);
          const isSelected = activeProperty?.id === prop.id;

          return (
            <div
              key={prop.id}
              onClick={() => setSelectedPropertyId(prop.id)}
              className={`bento-card overflow-hidden cursor-pointer transition-all ${
                isSelected ? 'ring-2 ring-[#6C5CE7] shadow-lg' : 'hover:shadow-md'
              }`}
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={prop.image}
                  alt={prop.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[11px] font-bold text-slate-800 px-2.5 py-1 rounded-full">
                  {prop.type}
                </span>
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingProp({ ...prop });
                    }}
                    className="p-1.5 rounded-full bg-white/85 text-slate-600 hover:text-[#6C5CE7] hover:bg-white transition cursor-pointer"
                    title="Edit property"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete "${prop.name}" and all its units?`)) {
                        onDeleteProperty(prop.id);
                      }
                    }}
                    className="p-1.5 rounded-full bg-white/85 text-slate-500 hover:text-rose-600 hover:bg-white transition cursor-pointer"
                    title="Delete property"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="font-extrabold text-base leading-tight">{prop.name}</h3>
                  <p className="text-[11px] text-white/85 flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {prop.address}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    {occ} of {prop.units.length} units occupied
                  </span>
                  <span className="font-bold text-[#6C5CE7]">{pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6C5CE7] to-[#42B4F5]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">
                      Monthly Yield
                    </p>
                    <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(monthlyPotential)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-xl ${
                      isSelected
                        ? 'bg-[#6C5CE7] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isSelected ? 'Viewing Units' : 'Manage Units'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Property Units Manager */}
      {activeProperty && (
        <div className="bento-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {activeProperty.name} — Apartment Units
                </h3>
                <p className="text-xs text-slate-400">{activeProperty.address}</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddUnitModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6C5CE7] hover:bg-[#5848d6] text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Apartment / Unit
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProperty.units.map((unit) => {
              const assignedTenant = tenants.find((t) => t.unitId === unit.id);
              return (
                <div
                  key={unit.id}
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">
                          {unit.number}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            statusStyles[unit.status]
                          }`}
                        >
                          {unit.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5">
                        <span className="flex items-center gap-1">
                          <BedDouble className="w-3.5 h-3.5 text-slate-400" /> {unit.beds} Bed
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="w-3.5 h-3.5 text-slate-400" /> {unit.baths} Bath
                        </span>
                      </div>
                    </div>
                    <p className="text-base font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(unit.rent)}
                      <span className="text-[10px] font-medium text-slate-400">/mo</span>
                    </p>
                  </div>

                  {assignedTenant ? (
                    <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-100">
                      <img
                        src={assignedTenant.avatar}
                        alt={assignedTenant.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {assignedTenant.name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Lease ends {assignedTenant.leaseEnd}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-white/60 border border-dashed border-slate-200 text-[11px] text-slate-400 flex items-center gap-1.5">
                      <DoorOpen className="w-3.5 h-3.5" /> Available for new tenant
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                    <div className="flex gap-1">
                      {['Occupied', 'Booked', 'Vacant'].map((st) => (
                        <button
                          key={st}
                          onClick={() => onUpdateUnitStatus(activeProperty.id, unit.id, st)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-lg transition cursor-pointer ${
                            unit.status === st
                              ? 'bg-[#111827] text-white'
                              : 'bg-white text-slate-500 hover:bg-slate-200/70'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => onDeleteUnit(activeProperty.id, unit.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                      title="Remove unit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Property Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center">
                  <Home className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">Add New Property</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateProperty} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Estate / Property Name
                </label>
                <input
                  required
                  value={newProp.name}
                  onChange={(e) => setNewProp({ ...newProp, name: e.target.value })}
                  placeholder="e.g. Maplewood Luxury Suites"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/30 focus:border-[#6C5CE7]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                <input
                  required
                  value={newProp.address}
                  onChange={(e) => setNewProp({ ...newProp, address: e.target.value })}
                  placeholder="e.g. 420 Sunset Blvd, Portland, OR"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/30 focus:border-[#6C5CE7]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Property Type
                  </label>
                  <select
                    value={newProp.type}
                    onChange={(e) => setNewProp({ ...newProp, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Apartment Complex</option>
                    <option>Single-Family Estate</option>
                    <option>Townhouse</option>
                    <option>Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    First Unit Label
                  </label>
                  <input
                    value={newProp.initialUnitNumber}
                    onChange={(e) => setNewProp({ ...newProp, initialUnitNumber: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Monthly Rent ($)
                  </label>
                  <input
                    type="number"
                    min="100"
                    value={newProp.initialUnitRent}
                    onChange={(e) => setNewProp({ ...newProp, initialUnitRent: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Beds</label>
                  <input
                    type="number"
                    min="0"
                    value={newProp.initialUnitBeds}
                    onChange={(e) => setNewProp({ ...newProp, initialUnitBeds: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Baths</label>
                  <input
                    type="number"
                    min="1"
                    value={newProp.initialUnitBaths}
                    onChange={(e) => setNewProp({ ...newProp, initialUnitBaths: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Choose Cover Photo
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img}
                      onClick={() => setNewProp({ ...newProp, image: img })}
                      className={`h-14 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                        newProp.image === img ? 'border-[#6C5CE7] scale-105' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="Preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#111827] hover:bg-[#1f2937] cursor-pointer"
                >
                  Save Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Property Modal */}
      {editingProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Edit Property Details</h3>
              <button
                onClick={() => setEditingProp(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onEditProperty?.(editingProp.id, {
                  name: editingProp.name,
                  address: editingProp.address,
                  type: editingProp.type,
                  image: editingProp.image,
                });
                setEditingProp(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Property Name</label>
                <input
                  required
                  value={editingProp.name}
                  onChange={(e) => setEditingProp({ ...editingProp, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                <input
                  required
                  value={editingProp.address}
                  onChange={(e) => setEditingProp({ ...editingProp, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Type</label>
                <select
                  value={editingProp.type}
                  onChange={(e) => setEditingProp({ ...editingProp, type: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Apartment Complex</option>
                  <option>Single-Family Estate</option>
                  <option>Townhouse</option>
                  <option>Commercial</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProp(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#6C5CE7] cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Unit Modal */}
      {showAddUnitModal && activeProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Add Unit to {activeProperty.name}
              </h3>
              <button
                onClick={() => setShowAddUnitModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateUnit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Unit / Apartment Number
                </label>
                <input
                  required
                  value={newUnit.number}
                  onChange={(e) => setNewUnit({ ...newUnit, number: e.target.value })}
                  placeholder="e.g. Apt 305"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Rent ($)</label>
                  <input
                    type="number"
                    required
                    value={newUnit.rent}
                    onChange={(e) => setNewUnit({ ...newUnit, rent: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Beds</label>
                  <input
                    type="number"
                    value={newUnit.beds}
                    onChange={(e) => setNewUnit({ ...newUnit, beds: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Baths</label>
                  <input
                    type="number"
                    value={newUnit.baths}
                    onChange={(e) => setNewUnit({ ...newUnit, baths: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                <select
                  value={newUnit.status}
                  onChange={(e) => setNewUnit({ ...newUnit, status: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Vacant</option>
                  <option>Booked</option>
                  <option>Occupied</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUnitModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#6C5CE7] hover:bg-[#5848d6] cursor-pointer"
                >
                  Add Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
