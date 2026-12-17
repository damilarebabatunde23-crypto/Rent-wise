import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutGrid,
  Building2,
  Users,
  Wallet,
  BellRing,
  Wrench,
  CreditCard,
  Search,
  Bell,
  Plus,
  UserCheck,
  RotateCcw,
  CheckCircle2,
  Menu,
  X,
  FileSignature,
  PieChart,
  Megaphone,
  QrCode,
  FolderLock,
  Globe,
  Settings,
  LogOut,
} from 'lucide-react';
import {
  INITIAL_LANDLORD,
  INITIAL_PROPERTIES,
  INITIAL_TENANTS,
  INITIAL_PAYMENTS,
  INITIAL_REMINDER_RULES,
  INITIAL_REMINDER_LOGS,
  INITIAL_MAINTENANCE,
  INITIAL_UTILITY_RATES,
  INITIAL_LEASES,
  INITIAL_EXPENSES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_GATE_PASSES,
  INITIAL_DOCUMENTS,
  INITIAL_INSPECTIONS,
} from './data/seedData';
import { CurrencyContext, CURRENCIES, formatMoney } from './context/CurrencyContext';
import BrandLogo from './components/BrandLogo';
import DashboardView from './components/DashboardView';
import PropertiesView from './components/PropertiesView';
import TenantsView from './components/TenantsView';
import PaymentsView from './components/PaymentsView';
import RemindersView from './components/RemindersView';
import MaintenanceView from './components/MaintenanceView';
import BillingView from './components/BillingView';
import LeasesView from './components/LeasesView';
import FinancialsView from './components/FinancialsView';
import AnnouncementsView from './components/AnnouncementsView';
import GatePassView from './components/GatePassView';
import DocumentsInspectionsView from './components/DocumentsInspectionsView';
import ReceiptModal from './components/ReceiptModal';
import LandlordRegisterModal from './components/LandlordRegisterModal';
import TenantPortalView from './components/TenantPortalView';
import AuthScreen from './components/AuthScreen';
import SettingsView from './components/SettingsView';

const STORAGE_KEY = 'rentwise_state_v2';

function getInitialState() {
  return {
    currency: 'USD',
    isAuthenticated: false,
    authTenantId: null,
    bankDetails: {
      bankName: 'First National Bank',
      accountName: INITIAL_LANDLORD.companyName,
      accountNumber: '0148-2930-8841',
      instructions:
        'Include your Apartment Unit # as payment reference so we can issue your receipt immediately.',
    },
    landlord: INITIAL_LANDLORD,
    properties: INITIAL_PROPERTIES,
    tenants: INITIAL_TENANTS,
    payments: INITIAL_PAYMENTS,
    reminderRules: INITIAL_REMINDER_RULES,
    reminderLogs: INITIAL_REMINDER_LOGS,
    maintenance: INITIAL_MAINTENANCE,
    utilityRates: INITIAL_UTILITY_RATES,
    leases: INITIAL_LEASES,
    expenses: INITIAL_EXPENSES,
    announcements: INITIAL_ANNOUNCEMENTS,
    gatePasses: INITIAL_GATE_PASSES,
    documents: INITIAL_DOCUMENTS,
    inspections: INITIAL_INSPECTIONS,
  };
}

function loadState() {
  const defaults = getInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return defaults;
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [portalMode, setPortalMode] = useState('landlord'); // 'landlord' | 'tenant'
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [showAddPropertyModal, setShowAddPropertyModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toast, setToast] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3400);
  };

  const currencyValue = useMemo(
    () => ({
      currency: state.currency || 'USD',
      setCurrency: (code) => {
        setState((prev) => ({ ...prev, currency: code }));
        notify(`Portfolio currency switched to ${code}`);
      },
      fmt: (amt) => formatMoney(amt, state.currency || 'USD'),
    }),
    [state.currency]
  );

  // --- Core Handlers ---
  const handleAddProperty = (propData) => {
    const id = `prop-${Date.now()}`;
    const unitId = `u-${Date.now()}`;
    const newProperty = {
      id,
      name: propData.name,
      address: propData.address,
      type: propData.type,
      image: propData.image,
      manager: state.landlord.fullName,
      updatedAt: 'Just now',
      units: [
        {
          id: unitId,
          number: propData.initialUnitNumber || 'Unit 101',
          beds: Number(propData.initialUnitBeds || 2),
          baths: Number(propData.initialUnitBaths || 1),
          rent: Number(propData.initialUnitRent || 1500),
          status: 'Vacant',
        },
      ],
    };
    setState((prev) => ({ ...prev, properties: [newProperty, ...prev.properties] }));
    notify(`Added property "${newProperty.name}"`);
    return id;
  };

  const handleDeleteProperty = (propId) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== propId),
    }));
    notify('Property removed from portfolio');
  };

  const handleEditProperty = (propId, patch) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => (p.id === propId ? { ...p, ...patch } : p)),
    }));
    notify('Property details updated');
  };

  const handleAddUnit = (propId, unitData) => {
    const unitId = `u-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) =>
        p.id === propId ? { ...p, units: [...p.units, { id: unitId, ...unitData }] } : p
      ),
    }));
    notify(`Added ${unitData.number}`);
  };

  const handleUpdateUnitStatus = (propId, unitId, status) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) =>
        p.id === propId
          ? {
              ...p,
              units: p.units.map((u) => (u.id === unitId ? { ...u, status } : u)),
            }
          : p
      ),
    }));
    notify(`Unit status updated to ${status}`);
  };

  const handleDeleteUnit = (propId, unitId) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) =>
        p.id === propId ? { ...p, units: p.units.filter((u) => u.id !== unitId) } : p
      ),
    }));
    notify('Unit removed');
  };

  const handleAddTenant = (tenantData) => {
    const id = `ten-${Date.now()}`;
    const newTenant = { id, ...tenantData };
    setState((prev) => ({
      ...prev,
      tenants: [newTenant, ...prev.tenants],
      properties: prev.properties.map((p) =>
        p.id === tenantData.propertyId
          ? {
              ...p,
              units: p.units.map((u) =>
                u.id === tenantData.unitId ? { ...u, status: 'Occupied' } : u
              ),
            }
          : p
      ),
    }));
    notify(`Registered tenant ${tenantData.name}`);
  };

  const handleDeleteTenant = (tenantId) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.filter((t) => t.id !== tenantId),
    }));
    notify('Tenant record removed');
  };

  const handleEditTenant = (tenantId, patch) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, ...patch } : t)),
    }));
    notify('Tenant record updated');
  };

  const handleRecordPayment = (paymentData) => {
    const id = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toISOString().slice(0, 10);
    const newPayment = {
      id,
      ...paymentData,
      dueDate: today,
      paidDate: paymentData.status === 'Paid' ? today : null,
    };
    setState((prev) => ({
      ...prev,
      payments: [newPayment, ...prev.payments],
      tenants:
        paymentData.status === 'Paid'
          ? prev.tenants.map((t) =>
              t.id === paymentData.tenantId && t.status === 'Overdue'
                ? { ...t, status: 'Active' }
                : t
            )
          : prev.tenants,
    }));
    setActiveReceipt(newPayment);
    notify(`Payment ${id} recorded & receipt ready!`);
  };

  const handleMarkPaid = (paymentId) => {
    const today = new Date().toISOString().slice(0, 10);
    let updatedPayment = null;
    setState((prev) => {
      const nextPayments = prev.payments.map((p) => {
        if (p.id === paymentId) {
          updatedPayment = {
            ...p,
            status: 'Paid',
            paidDate: today,
            method: p.method === 'Pending' ? 'Online Portal' : p.method,
          };
          return updatedPayment;
        }
        return p;
      });
      const tenantId = updatedPayment?.tenantId;
      return {
        ...prev,
        payments: nextPayments,
        tenants: prev.tenants.map((t) =>
          t.id === tenantId && t.status === 'Overdue' ? { ...t, status: 'Active' } : t
        ),
      };
    });
    if (updatedPayment) setActiveReceipt(updatedPayment);
    notify('Payment marked as Paid — receipt generated!');
  };

  // --- Utilities Handlers ---
  const handleUpdateUtilityRates = (propId, rates) => {
    setState((prev) => ({
      ...prev,
      utilityRates: { ...prev.utilityRates, [propId]: rates },
    }));
  };

  const handleGenerateUtilityBill = (propId, rates) => {
    const propTenants = state.tenants.filter((t) => t.propertyId === propId);
    if (!propTenants.length) {
      notify('No active tenants in this estate to bill.');
      return;
    }
    const utilSum = Object.values(rates).reduce((s, v) => s + Number(v || 0), 0);
    const today = new Date().toISOString().slice(0, 10);
    const created = propTenants.map((t, idx) => ({
      id: `RCP-2026-${Math.floor(2000 + Math.random() * 7000) + idx}`,
      tenantId: t.id,
      propertyId: t.propertyId,
      unitId: t.unitId,
      amount: Number(t.monthlyRent) + utilSum,
      utilities: { ...rates },
      dueDate: today,
      paidDate: null,
      status: 'Upcoming',
      method: 'Pending',
      period: 'January 2027 (Rent + Utilities)',
      notes: 'Itemized monthly rent & estate service charges',
    }));
    setState((prev) => ({ ...prev, payments: [...created, ...prev.payments] }));
    notify(`Generated ${created.length} itemized rent + utility invoices!`);
  };

  // --- Reminders Handlers ---
  const handleToggleReminderRule = (ruleId) => {
    setState((prev) => ({
      ...prev,
      reminderRules: prev.reminderRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleUpdateReminderTemplate = (ruleId, template) => {
    setState((prev) => ({
      ...prev,
      reminderRules: prev.reminderRules.map((r) =>
        r.id === ruleId ? { ...r, template } : r
      ),
    }));
    notify('Reminder template updated');
  };

  const handleSendSingleReminder = (tenant, payment) => {
    const prop = state.properties.find((p) => p.id === tenant.propertyId);
    const unit = prop?.units.find((u) => u.id === tenant.unitId);
    const newLog = {
      id: `log-${Date.now()}`,
      tenantName: tenant.name,
      unitLabel: `${prop?.name || 'Estate'} • ${unit?.number || 'Unit'}`,
      ruleName:
        payment?.status === 'Overdue' ? 'Overdue Escalation Notice' : 'Rent Payment Reminder',
      channel: 'Email + SMS',
      sentAt: 'Just now',
      status: 'Delivered',
    };
    setState((prev) => ({ ...prev, reminderLogs: [newLog, ...prev.reminderLogs] }));
    notify(`Reminder sent to ${tenant.name}`);
  };

  const handleRunBatchReminders = () => {
    const due = state.payments.filter((p) => p.status === 'Overdue' || p.status === 'Upcoming');
    if (due.length === 0) {
      notify('No overdue or upcoming payments to remind!');
      return;
    }
    const newLogs = due.map((p, idx) => {
      const t = state.tenants.find((x) => x.id === p.tenantId);
      const prop = state.properties.find((x) => x.id === p.propertyId);
      const unit = prop?.units.find((u) => u.id === p.unitId);
      return {
        id: `log-${Date.now()}-${idx}`,
        tenantName: t?.name || 'Tenant',
        unitLabel: `${prop?.name || 'Estate'} • ${unit?.number || 'Unit'}`,
        ruleName: p.status === 'Overdue' ? 'Overdue Escalation Notice' : 'Upcoming Rent Notice',
        channel: 'Email + SMS + WhatsApp',
        sentAt: 'Just now',
        status: 'Delivered',
      };
    });
    setState((prev) => ({ ...prev, reminderLogs: [...newLogs, ...prev.reminderLogs] }));
    notify(`Automated reminders dispatched to ${newLogs.length} tenants!`);
  };

  // --- Maintenance Handlers ---
  const handleAddMaintenance = (ticketData) => {
    const newTicket = {
      id: `MNT-${Math.floor(410 + Math.random() * 580)}`,
      ...ticketData,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, maintenance: [newTicket, ...prev.maintenance] }));
    notify(`Maintenance ticket ${newTicket.id} created`);
  };

  const handleUpdateMaintenanceStatus = (ticketId, status) => {
    setState((prev) => ({
      ...prev,
      maintenance: prev.maintenance.map((m) => (m.id === ticketId ? { ...m, status } : m)),
    }));
    notify(`Ticket moved to ${status}`);
  };

  // --- Leases Handlers ---
  const handleCreateLease = (leaseData) => {
    const id = `LSE-2026-${Math.floor(200 + Math.random() * 799)}`;
    const newLease = {
      id,
      ...leaseData,
      landlordSigned: false,
      tenantSigned: false,
      landlordSigData: null,
      tenantSigData: null,
      signedAt: null,
    };
    setState((prev) => ({ ...prev, leases: [newLease, ...prev.leases] }));
    notify(`Generated lease agreement ${id}`);
    return id;
  };

  const handleSignLease = (leaseId, role, sigDataUrl) => {
    setState((prev) => ({
      ...prev,
      leases: prev.leases.map((l) => {
        if (l.id !== leaseId) return l;
        return role === 'landlord'
          ? { ...l, landlordSigned: true, landlordSigData: sigDataUrl }
          : {
              ...l,
              tenantSigned: true,
              tenantSigData: sigDataUrl,
              signedAt: new Date().toISOString().slice(0, 10),
            };
      }),
    }));
    notify(`Lease e-signed by ${role}!`);
  };

  // --- Expenses Handlers ---
  const handleAddExpense = (expData) => {
    const newExp = { id: `EXP-${Math.floor(400 + Math.random() * 599)}`, ...expData };
    setState((prev) => ({ ...prev, expenses: [newExp, ...prev.expenses] }));
    notify(`Logged expense: ${expData.title}`);
  };

  const handleDeleteExpense = (expId) => {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== expId) }));
    notify('Expense removed');
  };

  // --- Announcements Handlers ---
  const handleAddAnnouncement = (annData) => {
    const newAnn = {
      id: `ANN-${Date.now()}`,
      ...annData,
      createdAt: 'Just now',
      pinned: false,
    };
    setState((prev) => ({ ...prev, announcements: [newAnn, ...prev.announcements] }));
    notify('Announcement published to Tenant Portal!');
  };

  const handleTogglePin = (annId) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === annId ? { ...a, pinned: !a.pinned } : a
      ),
    }));
  };

  const handleDeleteAnnouncement = (annId) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== annId),
    }));
    notify('Announcement removed');
  };

  // --- Gate Passes Handlers ---
  const handleCreateGatePass = (gpData) => {
    const code = `RW-${Math.floor(100000 + Math.random() * 899999)}`;
    const newPass = {
      id: `GP-${Date.now()}`,
      code,
      ...gpData,
      status: 'Active',
      checkedInAt: null,
    };
    setState((prev) => ({ ...prev, gatePasses: [newPass, ...prev.gatePasses] }));
    notify(`Visitor Gate Pass ${code} generated!`);
  };

  const handleUpdateGatePassStatus = (gpId, status) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setState((prev) => ({
      ...prev,
      gatePasses: prev.gatePasses.map((g) =>
        g.id === gpId
          ? { ...g, status, checkedInAt: status === 'Checked In' ? nowTime : g.checkedInAt }
          : g
      ),
    }));
    notify(`Gate pass marked ${status}`);
  };

  // --- Documents & Inspections Handlers ---
  const handleAddDocument = (docData) => {
    const newDoc = {
      id: `DOC-${Date.now()}`,
      ...docData,
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: 'Valid',
    };
    setState((prev) => ({ ...prev, documents: [newDoc, ...prev.documents] }));
    notify(`Saved "${docData.name}" to Vault`);
  };

  const handleDeleteDocument = (docId) => {
    setState((prev) => ({ ...prev, documents: prev.documents.filter((d) => d.id !== docId) }));
    notify('Document deleted');
  };

  const handleCreateInspection = (insData) => {
    const id = `INS-${Math.floor(200 + Math.random() * 799)}`;
    const newIns = {
      id,
      ...insData,
      items: [
        { id: 'i1', room: 'Living Room & Walls', condition: 'Good', notes: '', deduction: 0 },
        { id: 'i2', room: 'Kitchen & Appliances', condition: 'Good', notes: '', deduction: 0 },
        { id: 'i3', room: 'Bathrooms & Plumbing', condition: 'Good', notes: '', deduction: 0 },
        { id: 'i4', room: 'Bedrooms & Closets', condition: 'Good', notes: '', deduction: 0 },
        { id: 'i5', room: 'Electrical & HVAC', condition: 'Good', notes: '', deduction: 0 },
        { id: 'i6', room: 'Keys & Estate Access Cards', condition: 'Good', notes: '', deduction: 0 },
      ],
    };
    setState((prev) => ({ ...prev, inspections: [newIns, ...prev.inspections] }));
    notify(`Created ${insData.type} inspection checklist`);
    return id;
  };

  const handleUpdateInspectionItem = (insId, itemId, patch) => {
    setState((prev) => ({
      ...prev,
      inspections: prev.inspections.map((ins) =>
        ins.id === insId
          ? {
              ...ins,
              items: ins.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
          : ins
      ),
    }));
  };

  // --- Billing & Account Handlers ---
  const handleSelectPlan = (planId, billingCycle) => {
    setState((prev) => ({
      ...prev,
      landlord: { ...prev.landlord, planId, billingCycle },
    }));
    notify('Subscription plan updated successfully!');
  };

  const handleSaveLandlord = (form) => {
    if (form.startFresh) {
      setState((prev) => ({
        ...prev,
        landlord: { ...prev.landlord, ...form },
        bankDetails: { ...prev.bankDetails, accountName: form.companyName || prev.bankDetails.accountName },
        properties: [],
        tenants: [],
        payments: [],
        reminderLogs: [],
        maintenance: [],
        leases: [],
        expenses: [],
        announcements: [],
        gatePasses: [],
        documents: [],
        inspections: [],
      }));
      setActiveTab('properties');
    } else {
      setState((prev) => ({
        ...prev,
        landlord: { ...prev.landlord, ...form },
      }));
    }
    notify(`Welcome, ${form.fullName}! Landlord account registered.`);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...getInitialState(), isAuthenticated: true });
    notify('Demo data restored');
  };

  // --- Real Auth, Settings & Backup Handlers ---
  const handleRegisterFromAuth = (signupForm) => {
    const updatedLandlord = {
      ...state.landlord,
      fullName: signupForm.fullName,
      companyName: signupForm.companyName,
      email: signupForm.email,
      phone: signupForm.phone,
      roleTitle: signupForm.roleTitle || 'Landlord',
      planId: signupForm.planId || 'growth',
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    if (signupForm.startFresh) {
      setState({
        ...getInitialState(),
        currency: signupForm.currency || 'USD',
        isAuthenticated: true,
        landlord: updatedLandlord,
        bankDetails: {
          ...state.bankDetails,
          accountName: signupForm.companyName,
        },
        properties: [],
        tenants: [],
        payments: [],
        reminderLogs: [],
        maintenance: [],
        leases: [],
        expenses: [],
        announcements: [],
        gatePasses: [],
        documents: [],
        inspections: [],
      });
      setActiveTab('properties');
    } else {
      setState((prev) => ({
        ...prev,
        currency: signupForm.currency || prev.currency,
        isAuthenticated: true,
        landlord: updatedLandlord,
      }));
      setActiveTab('dashboard');
    }
    setPortalMode('landlord');
    notify(`Welcome to RentWise, ${signupForm.fullName}!`);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RentWise-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Workspace backup downloaded (.json)');
  };

  const handleImportBackup = (parsed) => {
    setState((prev) => ({ ...prev, ...parsed, isAuthenticated: true }));
    notify('Workspace restored from backup!');
  };

  const handleStartFresh = () => {
    setState((prev) => ({
      ...prev,
      properties: [],
      tenants: [],
      payments: [],
      reminderLogs: [],
      maintenance: [],
      leases: [],
      expenses: [],
      announcements: [],
      gatePasses: [],
      documents: [],
      inspections: [],
    }));
    setActiveTab('properties');
    notify('Sample data cleared — ready for your real portfolio!');
  };

  const handleSaveBankDetails = (bank) => {
    setState((prev) => ({ ...prev, bankDetails: bank }));
    notify('Bank transfer instructions saved');
  };

  const coreNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'properties', label: 'Properties', icon: Building2, badge: state.properties.length },
    { id: 'tenants', label: 'Tenants', icon: Users, badge: state.tenants.length },
    {
      id: 'payments',
      label: 'Payments & Utilities',
      icon: Wallet,
      badge: state.payments.filter((p) => p.status === 'Overdue').length || null,
      badgeAlert: true,
    },
    { id: 'reminders', label: 'Reminders', icon: BellRing },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: Wrench,
      badge: state.maintenance.filter((m) => m.status !== 'Resolved').length || null,
    },
  ];

  const estateSuiteNav = [
    { id: 'leases', label: 'Leases & E-Sign', icon: FileSignature },
    { id: 'financials', label: 'Expenses & P&L', icon: PieChart },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'gatepass', label: 'QR Gate Passes', icon: QrCode },
    { id: 'documents', label: 'Vault & Inspections', icon: FolderLock },
    { id: 'billing', label: 'Subscription', icon: CreditCard },
    { id: 'settings', label: 'Settings & Backup', icon: Settings },
  ];

  const searchMatches =
    globalSearch.trim().length > 1
      ? [
          ...state.properties
            .filter((p) => p.name.toLowerCase().includes(globalSearch.toLowerCase()))
            .map((p) => ({ type: 'Property', label: p.name, sub: p.address, tab: 'properties' })),
          ...state.tenants
            .filter((t) => t.name.toLowerCase().includes(globalSearch.toLowerCase()))
            .map((t) => ({ type: 'Tenant', label: t.name, sub: t.email, tab: 'tenants', data: t })),
          ...state.payments
            .filter((p) => p.id.toLowerCase().includes(globalSearch.toLowerCase()))
            .map((p) => ({
              type: 'Receipt',
              label: p.id,
              sub: p.period,
              tab: 'payments',
              receipt: p,
            })),
        ].slice(0, 6)
      : [];

  const overdueCount = state.payments.filter((p) => p.status === 'Overdue').length;

  const renderNavButton = (item, closeMobile = false) => {
    const Icon = item.icon;
    const active = portalMode === 'landlord' && activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          setPortalMode('landlord');
          setActiveTab(item.id);
          if (closeMobile) setMobileMenuOpen(false);
        }}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12.5px] font-bold transition-all cursor-pointer ${
          active
            ? 'bg-[#EEF2F8] text-[#111827] shadow-inner'
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#6C5CE7]' : 'text-slate-400'}`} />
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge ? (
          <span
            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ${
              item.badgeAlert ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {item.badge}
          </span>
        ) : null}
      </button>
    );
  };

  if (!state.isAuthenticated) {
    return (
      <CurrencyContext.Provider value={currencyValue}>
        <AuthScreen
          existingLandlord={state.landlord}
          tenants={state.tenants}
          onLoginLandlord={() => {
            setPortalMode('landlord');
            setState((prev) => ({ ...prev, isAuthenticated: true }));
          }}
          onRegisterLandlord={handleRegisterFromAuth}
          onLoginTenant={(tenantId) => {
            setPortalMode('tenant');
            setState((prev) => ({ ...prev, isAuthenticated: true, authTenantId: tenantId }));
          }}
          onEnterDemo={() => {
            setPortalMode('landlord');
            setState((prev) => ({ ...prev, isAuthenticated: true }));
          }}
        />
      </CurrencyContext.Provider>
    );
  }

  return (
    <CurrencyContext.Provider value={currencyValue}>
      <div className="min-h-screen bg-[#EDF0F5] text-[#111827] flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 p-4 sticky top-0 h-screen">
          <div className="bento-card flex-1 flex flex-col justify-between p-4 overflow-y-auto">
            <div>
              <div className="mb-5 px-1.5 pt-1">
                <BrandLogo />
              </div>

              <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Core Operations
              </p>
              <nav className="space-y-1">{coreNav.map((item) => renderNavButton(item))}</nav>

              <p className="px-3 mt-4 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Estate Suite
              </p>
              <nav className="space-y-1">{estateSuiteNav.map((item) => renderNavButton(item))}</nav>
            </div>

            {/* Bottom Sidebar Actions */}
            <div className="space-y-2 pt-4 mt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  setPortalMode('landlord');
                  setActiveTab('properties');
                  setShowAddPropertyModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Property
              </button>
              <button
                onClick={() => setShowRegisterModal(true)}
                className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#6C5CE7] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Landlord Registration
              </button>
              <button
                onClick={handleResetDemo}
                className="w-full py-1.5 px-3 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset Demo Data
              </button>
              <button
                onClick={() => setState((prev) => ({ ...prev, isAuthenticated: false }))}
                className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold text-rose-500 hover:bg-rose-50 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-64 bg-white h-full p-5 shadow-2xl flex flex-col justify-between z-10 overflow-y-auto">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <BrandLogo />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="px-3 mb-1 text-[10px] font-extrabold uppercase text-slate-400">
                  Core Operations
                </p>
                <nav className="space-y-1">{coreNav.map((i) => renderNavButton(i, true))}</nav>
                <p className="px-3 mt-4 mb-1 text-[10px] font-extrabold uppercase text-slate-400">
                  Estate Suite
                </p>
                <nav className="space-y-1">
                  {estateSuiteNav.map((i) => renderNavButton(i, true))}
                </nav>
              </div>
              <button
                onClick={() => {
                  setShowRegisterModal(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full mt-4 py-2.5 rounded-xl bg-[#6C5CE7] text-white text-xs font-bold"
              >
                Landlord Registration
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 p-4 lg:pl-1 lg:pr-5 lg:py-4 flex flex-col gap-5">
          {/* Top Bar */}
          <header className="bento-card px-4 sm:px-5 py-3 flex items-center justify-between gap-3 sticky top-4 z-30">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-600"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search properties, tenants, receipts..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#6C5CE7]/25"
                />
                {searchMatches.length > 0 && (
                  <div className="absolute left-0 right-0 top-11 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-40">
                    {searchMatches.map((m, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setPortalMode('landlord');
                          setActiveTab(m.tab);
                          if (m.data) setSelectedTenant(m.data);
                          if (m.receipt) setActiveReceipt(m.receipt);
                          setGlobalSearch('');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-50 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">{m.label}</p>
                          <p className="text-[11px] text-slate-400">{m.sub}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#6C5CE7]">
                          {m.type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Multi-Currency Switcher */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/70 rounded-xl px-2.5 py-1.5">
                <Globe className="w-3.5 h-3.5 text-[#6C5CE7]" />
                <select
                  aria-label="Select currency"
                  value={state.currency || 'USD'}
                  onChange={(e) => currencyValue.setCurrency(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Role Switcher Pill */}
              <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                <button
                  onClick={() => setPortalMode('landlord')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    portalMode === 'landlord'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Landlord / Manager
                </button>
                <button
                  onClick={() => setPortalMode('tenant')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    portalMode === 'tenant'
                      ? 'bg-[#6C5CE7] text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Tenant Portal
                </button>
              </div>

              {/* Notification Bell */}
              <button
                onClick={() => {
                  setPortalMode('landlord');
                  setActiveTab('reminders');
                }}
                className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition cursor-pointer"
                title="Rent reminders & alerts"
              >
                <Bell className="w-4 h-4" />
                {overdueCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {overdueCount}
                  </span>
                )}
              </button>

              {/* Profile Trigger */}
              <button
                onClick={() => setShowRegisterModal(true)}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-2xl hover:bg-slate-50 transition cursor-pointer text-left"
                title="Edit Landlord Profile"
              >
                <img
                  src={state.landlord.avatar}
                  alt={state.landlord.fullName}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-100"
                />
                <div className="hidden md:block leading-tight">
                  <p className="text-xs font-extrabold text-slate-900">{state.landlord.fullName}</p>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {state.landlord.roleTitle}
                  </p>
                </div>
              </button>
            </div>
          </header>

          {/* Active Page View */}
          <main className="flex-1 pb-8">
            {portalMode === 'tenant' ? (
              <TenantPortalView
                tenants={state.tenants}
                properties={state.properties}
                payments={state.payments}
                maintenance={state.maintenance}
                announcements={state.announcements}
                gatePasses={state.gatePasses}
                bankDetails={state.bankDetails}
                initialTenantId={state.authTenantId}
                onPayRent={handleMarkPaid}
                onViewReceipt={setActiveReceipt}
                onSubmitMaintenance={handleAddMaintenance}
                onCreateGatePass={handleCreateGatePass}
              />
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <DashboardView
                    properties={state.properties}
                    tenants={state.tenants}
                    payments={state.payments}
                    maintenance={state.maintenance}
                    onNavigate={setActiveTab}
                    onOpenReceiveModal={() => {
                      setActiveTab('payments');
                      setShowReceiveModal(true);
                    }}
                    onOpenAddProperty={() => {
                      setActiveTab('properties');
                      setShowAddPropertyModal(true);
                    }}
                    onQuickRemind={handleRunBatchReminders}
                    onSelectTenant={(t) => {
                      setSelectedTenant(t);
                      setActiveTab('tenants');
                    }}
                  />
                )}

                {activeTab === 'properties' && (
                  <PropertiesView
                    properties={state.properties}
                    tenants={state.tenants}
                    onAddProperty={handleAddProperty}
                    onEditProperty={handleEditProperty}
                    onDeleteProperty={handleDeleteProperty}
                    onAddUnit={handleAddUnit}
                    onUpdateUnitStatus={handleUpdateUnitStatus}
                    onDeleteUnit={handleDeleteUnit}
                    showAddModal={showAddPropertyModal}
                    setShowAddModal={setShowAddPropertyModal}
                  />
                )}

                {activeTab === 'tenants' && (
                  <TenantsView
                    tenants={state.tenants}
                    properties={state.properties}
                    payments={state.payments}
                    maintenance={state.maintenance}
                    onAddTenant={handleAddTenant}
                    onEditTenant={handleEditTenant}
                    onDeleteTenant={handleDeleteTenant}
                    onSendReminder={(t) => handleSendSingleReminder(t)}
                    onViewReceipt={setActiveReceipt}
                    selectedTenant={selectedTenant}
                    setSelectedTenant={setSelectedTenant}
                  />
                )}

                {activeTab === 'payments' && (
                  <PaymentsView
                    payments={state.payments}
                    tenants={state.tenants}
                    properties={state.properties}
                    utilityRates={state.utilityRates}
                    onUpdateUtilityRates={handleUpdateUtilityRates}
                    onGenerateUtilityBill={handleGenerateUtilityBill}
                    onRecordPayment={handleRecordPayment}
                    onMarkPaid={handleMarkPaid}
                    onViewReceipt={setActiveReceipt}
                    showReceiveModal={showReceiveModal}
                    setShowReceiveModal={setShowReceiveModal}
                  />
                )}

                {activeTab === 'reminders' && (
                  <RemindersView
                    rules={state.reminderRules}
                    logs={state.reminderLogs}
                    payments={state.payments}
                    tenants={state.tenants}
                    properties={state.properties}
                    onToggleRule={handleToggleReminderRule}
                    onUpdateTemplate={handleUpdateReminderTemplate}
                    onRunBatchReminders={handleRunBatchReminders}
                    onSendSingleReminder={handleSendSingleReminder}
                  />
                )}

                {activeTab === 'maintenance' && (
                  <MaintenanceView
                    maintenance={state.maintenance}
                    properties={state.properties}
                    tenants={state.tenants}
                    onAddMaintenance={handleAddMaintenance}
                    onUpdateStatus={handleUpdateMaintenanceStatus}
                  />
                )}

                {activeTab === 'leases' && (
                  <LeasesView
                    leases={state.leases}
                    tenants={state.tenants}
                    properties={state.properties}
                    landlord={state.landlord}
                    onCreateLease={handleCreateLease}
                    onSignLease={handleSignLease}
                  />
                )}

                {activeTab === 'financials' && (
                  <FinancialsView
                    payments={state.payments}
                    expenses={state.expenses}
                    maintenance={state.maintenance}
                    properties={state.properties}
                    onAddExpense={handleAddExpense}
                    onDeleteExpense={handleDeleteExpense}
                  />
                )}

                {activeTab === 'announcements' && (
                  <AnnouncementsView
                    announcements={state.announcements}
                    properties={state.properties}
                    landlord={state.landlord}
                    onAddAnnouncement={handleAddAnnouncement}
                    onTogglePin={handleTogglePin}
                    onDeleteAnnouncement={handleDeleteAnnouncement}
                  />
                )}

                {activeTab === 'gatepass' && (
                  <GatePassView
                    gatePasses={state.gatePasses}
                    tenants={state.tenants}
                    properties={state.properties}
                    onCreateGatePass={handleCreateGatePass}
                    onUpdateGatePassStatus={handleUpdateGatePassStatus}
                  />
                )}

                {activeTab === 'documents' && (
                  <DocumentsInspectionsView
                    documents={state.documents}
                    inspections={state.inspections}
                    properties={state.properties}
                    tenants={state.tenants}
                    landlord={state.landlord}
                    onAddDocument={handleAddDocument}
                    onDeleteDocument={handleDeleteDocument}
                    onCreateInspection={handleCreateInspection}
                    onUpdateInspectionItem={handleUpdateInspectionItem}
                  />
                )}

                {activeTab === 'billing' && (
                  <BillingView
                    landlord={state.landlord}
                    properties={state.properties}
                    onSelectPlan={handleSelectPlan}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    landlord={state.landlord}
                    bankDetails={state.bankDetails}
                    onSaveProfile={handleSaveLandlord}
                    onSaveBankDetails={handleSaveBankDetails}
                    onExportBackup={handleExportBackup}
                    onImportBackup={handleImportBackup}
                    onStartFresh={handleStartFresh}
                  />
                )}
              </>
            )}
          </main>
        </div>

        {/* Receipt Preview & Download Modal */}
        {activeReceipt && (
          <ReceiptModal
            payment={activeReceipt}
            tenant={state.tenants.find((t) => t.id === activeReceipt.tenantId)}
            property={state.properties.find((p) => p.id === activeReceipt.propertyId)}
            unit={state.properties
              .find((p) => p.id === activeReceipt.propertyId)
              ?.units.find((u) => u.id === activeReceipt.unitId)}
            landlord={state.landlord}
            onClose={() => setActiveReceipt(null)}
          />
        )}

        {/* Landlord Registration Modal */}
        {showRegisterModal && (
          <LandlordRegisterModal
            landlord={state.landlord}
            onSave={handleSaveLandlord}
            onClose={() => setShowRegisterModal(false)}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#111827] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-bold border border-white/10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </CurrencyContext.Provider>
  );
}
