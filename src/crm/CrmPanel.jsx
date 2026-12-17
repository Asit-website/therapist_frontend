import React, { useMemo, useState } from 'react';
import {
  Search,
  Users,
  CalendarDays,
  CalendarPlus,
  CalendarClock,
  Stethoscope,
  CreditCard,
  CalendarCheck,
  FileText,
  ArrowLeftRight,
  Mail,
  LogOut,
  Globe,
  Menu,
  X,
  UserCheck,
  HeartHandshake,
  ArrowLeft,
  Eye,
  PlusCircle,
  MinusCircle,
  Download,
} from 'lucide-react';
import { Avatar, BrandLogo, StatusBadge } from '../components/common/UI';
import { SessionCreditDebitModal } from '../components/common/SessionCreditDebitModal';
import { GoogleMeetActions } from '../components/common/GoogleMeetLink';
import {
  getCustomerSessionSummary,
  matchesCustomerSearch,
} from '../utils/customerStats';
import { downloadTextFile, formatINR } from '../utils/format';
import { CrmRosterView } from './CrmRosterView';
import {
  CrmBookAppointmentModal,
  CrmBookingInspectModal,
  CrmChangeTherapistModal,
  CrmManageSessionModal,
} from './CrmModals';

function formatReadableAptDate(dateStr) {
  if (!dateStr) return 'Not yet';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function getAptBadgeStyle(status) {
  switch (status) {
    case 'Upcoming':
    case 'Booked':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'Completed':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'Rescheduled':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Live Now':
      return 'bg-teal-100 text-teal-800 border-teal-300';
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200';
  }
}

function CrmUpdateEmailForm({ customer, onUpdateCustomer }) {
  const defaultType =
    customer.accountType ||
    (customer.primaryConcern?.toLowerCase().includes('couple')
      ? 'Couple Account'
      : 'Individual Account');

  const [form, setForm] = useState({
    email: customer.email || '',
    phone: customer.phone || '',
    accountType: defaultType,
    partnerMobile: customer.partnerMobile || '',
    partnerBalance: customer.partnerBalance ?? 0,
    emergencyContact: customer.emergencyContact || '',
    city: customer.city || '',
    adminNotes: customer.adminNotes || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email.trim()) return;
    onUpdateCustomer(customer.id, {
      ...form,
      partnerBalance: Number(form.partnerBalance) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Client Email Id *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Mobile Number *
          </label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Account Type
          </label>
          <select
            value={form.accountType}
            onChange={(e) => setForm({ ...form, accountType: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
          >
            <option value="Individual Account">Individual Account</option>
            <option value="Couple Account">Couple Account</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            City
          </label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Partner Mobile No
          </label>
          <input
            type="text"
            value={form.partnerMobile}
            onChange={(e) =>
              setForm({ ...form, partnerMobile: e.target.value })
            }
            placeholder="+91 98XXX XXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Partner Balance (Sessions)
          </label>
          <input
            type="number"
            min={0}
            value={form.partnerBalance}
            onChange={(e) =>
              setForm({ ...form, partnerBalance: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#3C5048] mb-1">
          Emergency Contact & Coordinator Note
        </label>
        <input
          type="text"
          value={form.emergencyContact}
          onChange={(e) =>
            setForm({ ...form, emergencyContact: e.target.value })
          }
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm mb-2.5"
        />
        <textarea
          rows={2}
          value={form.adminNotes}
          onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
          placeholder="Internal care notes..."
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold cursor-pointer"
        >
          Update Client Contact Details
        </button>
      </div>
    </form>
  );
}

export function CrmPanel({
  activeTab = 'clients',
  selectedClientId = null,
  onSelectClient,
  onNavigateTab,
  crmUser,
  customers = [],
  therapists = [],
  appointments = [],
  transactions = [],
  onBookAppointment,
  onRescheduleAppointment,
  onCancelAppointment,
  onUpdateCustomer,
  onAdjustCustomerCredits,
  onJoinConsultation,
  onNotify,
  onSwitchToPublic,
  onLogout,
}) {
  const [directoryFilter, setDirectoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [clientTab, setClientTab] = useState('appointments'); // 'payments' | 'appointments' | 'records' | 'transactions' | 'update-email'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modals state
  const [bookModalState, setBookModalState] = useState({
    open: false,
    prefill: null,
    forSelectedClient: true,
  });
  const [manageModalState, setManageModalState] = useState({
    open: false,
    focusAppointmentId: null,
  });
  const [changeTherapistOpen, setChangeTherapistOpen] = useState(false);
  const [creditDebitState, setCreditDebitState] = useState({
    open: false,
    initialType: 'credit',
  });
  const [inspectApt, setInspectApt] = useState(null);

  const therapistMap = useMemo(() => {
    const map = {};
    therapists.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [therapists]);

  const filteredClients = useMemo(() => {
    return customers.filter((c) => {
      const cType =
        c.accountType ||
        (c.primaryConcern?.toLowerCase().includes('couple')
          ? 'Couple Account'
          : 'Individual Account');
      if (directoryFilter === 'Active' && c.status !== 'Active') return false;
      if (
        directoryFilter === 'Couple Account' &&
        cType !== 'Couple Account'
      )
        return false;
      if (
        directoryFilter === 'Individual Account' &&
        cType !== 'Individual Account'
      )
        return false;
      if (
        directoryFilter === 'Zero Balance' &&
        getCustomerSessionSummary(c, appointments).remainingCredits > 0
      )
        return false;
      return matchesCustomerSearch(c, searchQuery);
    });
  }, [customers, appointments, directoryFilter, searchQuery]);

  const phoneSearchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return customers.filter((c) => matchesCustomerSearch(c, searchQuery));
  }, [customers, searchQuery]);

  const activeClient = selectedClientId
    ? customers.find((c) => c.id === selectedClientId) || null
    : null;

  const clientStats = useMemo(
    () =>
      activeClient
        ? getCustomerSessionSummary(activeClient, appointments)
        : null,
    [activeClient, appointments]
  );

  const clientAppointments = useMemo(() => {
    if (!activeClient) return [];
    return appointments
      .filter((a) => a.customerId === activeClient.id)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [appointments, activeClient]);

  const clientTransactions = useMemo(() => {
    if (!activeClient) return [];
    return transactions.filter((t) => t.customerId === activeClient.id);
  }, [transactions, activeClient]);

  const assignedTherapist = activeClient
    ? therapistMap[activeClient.assignedTherapistId] || null
    : null;

  const latestUpcomingApt = clientAppointments.find((a) =>
    ['Upcoming', 'Live Now', 'Rescheduled', 'Requested'].includes(a.status)
  );
  const latestPastOrAnyApt = clientAppointments[0] || null;
  const displayedStatusLabel = latestUpcomingApt
    ? latestUpcomingApt.status === 'Upcoming'
      ? 'Booked'
      : latestUpcomingApt.status
    : latestPastOrAnyApt?.status || 'No Bookings';

  const accountTypeLabel =
    activeClient?.accountType ||
    (activeClient?.primaryConcern?.toLowerCase().includes('couple')
      ? 'Couple Account'
      : 'Individual Account');

  const partnerBalanceVal =
    activeClient?.partnerBalance ??
    (accountTypeLabel === 'Couple Account' ? clientStats?.remainingCredits || 0 : 0);

  const todayCount = appointments.filter((a) => a.status !== 'Cancelled').length;
  const liveCount = appointments.filter((a) => a.status === 'Live Now').length;

  const handleSelectClient = (clientId) => {
    onSelectClient?.(clientId);
    setMobileSidebarOpen(false);
  };

  const handleDownloadReport = (rep) => {
    if (!activeClient) return;
    const text = [
      `BeCalmio Mental Health CRM — Clinical Record`,
      `Client: ${activeClient.name} (${activeClient.id})`,
      `Report ID: ${rep.id} | Date: ${rep.date}`,
      `Therapist: ${rep.therapistName} | Mode: ${rep.mode}`,
      `Wellness Score: ${rep.wellnessScore}`,
      `Focus Area: ${rep.focusArea}`,
      ``,
      `Summary:`,
      rep.summary,
      ``,
      `Feedback: ${rep.therapistFeedback || '—'}`,
      `Follow-up Plan: ${rep.followUpPlan || '—'}`,
    ].join('\n');
    downloadTextFile(`${rep.id}-${activeClient.id}.txt`, text);
  };

  const sidebarContent = (
    <aside className="w-72 bg-gradient-to-b from-[#0A6B62] via-[#0E7A6E] to-[#135A53] text-white flex flex-col h-full select-none shadow-lg">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-white rounded-xl p-1 shadow-xs">
            <BrandLogo size="sm" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">
              CRM Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Logged-in Staff Strip (SS2 Style) */}
      <div className="px-5 py-4 border-b border-white/15 flex items-center gap-3">
        {crmUser?.avatarUrl ? (
          <Avatar
            name={crmUser.name}
            src={crmUser.avatarUrl}
            size="md"
            color="#0A6B62"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-white/15 border border-white/30 flex items-center justify-center font-bold text-sm shrink-0">
            {crmUser?.name
              ?.split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2) || 'CR'}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold truncate">
            {crmUser?.name || 'CRM Coordinator'}
          </p>
          <p className="text-[11px] text-emerald-100/80 truncate">
            {crmUser?.role || 'Care Operations'}
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-100 hover:text-white cursor-pointer"
          >
            Log out <LogOut className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Sidebar Nav (Clean 2-item CRM Navigation) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        {/* Clients */}
        <button
          type="button"
          onClick={() => {
            onSelectClient?.(null);
            onNavigateTab('clients');
            setMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'clients'
              ? 'bg-white text-[#0D5F59] shadow-sm'
              : 'text-emerald-50 hover:bg-white/15'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <Users className="w-4 h-4" />
            Clients
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              activeTab === 'clients'
                ? 'bg-[#E6F4F1] text-[#0F766E]'
                : 'bg-white/20 text-white'
            }`}
          >
            {customers.length}
          </span>
        </button>

        {/* Roster For Therapist */}
        <button
          type="button"
          onClick={() => {
            onNavigateTab('roster');
            setMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'roster'
              ? 'bg-white text-[#0D5F59] shadow-sm'
              : 'text-emerald-50 hover:bg-white/15'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <CalendarDays className="w-4 h-4" />
            Roster For Therapist
          </span>
        </button>
      </div>

      {/* Bottom Overview & Public Site Link (SS3 Widget) */}
      <div className="p-3.5 border-t border-white/15 space-y-2.5">
        <div className="p-3 rounded-2xl bg-white/12 border border-white/15 text-xs space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 flex items-center gap-1.5">
            <CalendarCheck className="w-3.5 h-3.5" /> Today&apos;s Overview
          </p>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-100/85">Active Bookings</span>
            <strong className="text-white">{todayCount}</strong>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-100/85">Live Consultations</span>
            <strong className="text-emerald-200">{liveCount}</strong>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-100/85">Total Clients</span>
            <strong className="text-white">{customers.length}</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToPublic}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          Back to Public Website
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#EDF6F4] via-[#F5FAF8] to-[#FCEEF1]/40 text-[#162A28]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Search Header */}
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-[#DCE8E3] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#DCE8E3] bg-white text-[#162A28] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && phoneSearchMatches.length > 0) {
                    e.preventDefault();
                    handleSelectClient(phoneSearchMatches[0].id);
                    setSearchQuery('');
                  }
                }}
                placeholder="Search Clients by Phone Number (e.g. 9821130492), Name or ID..."
                className="w-full pl-10 pr-9 py-2 rounded-full border border-[#CBE3DC] bg-[#F7FBFA] text-sm focus:outline-none focus:border-[#0F766E] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62756D] hover:text-[#162A28] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Live Phone / Client Search Dropdown (SS2 style) */}
              {searchQuery.trim() && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#CBE3DC] shadow-xl z-40 overflow-hidden max-h-80 overflow-y-auto">
                  <div className="px-3.5 py-2 bg-[#F4F9F7] border-b border-[#E5ECE8] flex items-center justify-between text-[11px] font-bold text-[#5E7870]">
                    <span>
                      Client Matches ({phoneSearchMatches.length})
                    </span>
                    {phoneSearchMatches.length > 0 && (
                      <span className="text-[#0F766E]">
                        Press Enter or click to open
                      </span>
                    )}
                  </div>
                  {phoneSearchMatches.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-[#62756D]">
                      No client found matching &ldquo;{searchQuery}&rdquo;. Try phone digits like 9821130492 or name.
                    </p>
                  ) : (
                    phoneSearchMatches.slice(0, 6).map((c) => {
                      const stats = getCustomerSessionSummary(c, appointments);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            handleSelectClient(c.id);
                            setSearchQuery('');
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#EFF6F3] text-left border-b last:border-b-0 border-[#EEF4F1] cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar
                              name={c.name}
                              src={c.avatarUrl}
                              size="sm"
                              color="#0F766E"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#162A28] truncate">
                                {c.name}{' '}
                                <span className="font-mono text-[11px] text-[#0F766E]">
                                  ({c.id})
                                </span>
                              </p>
                              <p className="text-[11px] text-[#5E7870] truncate">
                                {c.phone} • {c.email}
                              </p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] text-[10px] font-bold shrink-0">
                            {stats.remainingCredits} left
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                activeTab === 'roster'
                  ? onSelectClient?.(null)
                  : onNavigateTab('roster')
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBE3DC] bg-white hover:bg-[#EFF6F3] text-xs font-semibold text-[#0F766E] cursor-pointer"
            >
              {activeTab === 'roster' ? (
                <>
                  <Users className="w-3.5 h-3.5" /> All Clients
                </>
              ) : (
                <>
                  <CalendarDays className="w-3.5 h-3.5" /> Therapist Roster
                </>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'roster' ? (
            <CrmRosterView
              therapists={therapists}
              appointments={appointments}
              onOpenNewBooking={(prefill) =>
                setBookModalState({
                  open: true,
                  prefill,
                  forSelectedClient: false,
                })
              }
              onInspectBookedSlot={(apt) => setInspectApt(apt)}
              onSwitchToClients={() => onSelectClient?.(null)}
            />
          ) : !activeClient ? (
            <div className="space-y-5 animate-page-enter">
              {/* All Clients Directory Header & Filter Bar */}
              <div className="bg-white rounded-3xl border border-[#CBE3DC] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-[#162A28]">
                    CRM Clients Directory
                  </h2>
                  <p className="text-xs text-[#5E7870] mt-0.5">
                    Click any customer row to view their complete CRM details, sessions, balance & therapist controls
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    'All',
                    'Active',
                    'Individual Account',
                    'Couple Account',
                    'Zero Balance',
                  ].map((flt) => (
                    <button
                      key={flt}
                      type="button"
                      onClick={() => setDirectoryFilter(flt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        directoryFilter === flt
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F5F9F7] text-[#3C5048] border-[#DCE8E3] hover:bg-[#E8F2EE]'
                      }`}
                    >
                      {flt}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setBookModalState({
                        open: true,
                        prefill: null,
                        forSelectedClient: false,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0D5F59] hover:bg-[#0A4E49] text-white text-xs font-bold cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Book Appointment
                  </button>
                </div>
              </div>

              {/* Directory Table */}
              <div className="bg-white rounded-3xl border border-[#DCE8E3] overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#DCEFE9] text-[#162A28] text-[11px] font-bold uppercase tracking-wider">
                        <th className="py-3.5 px-5">Client Profile</th>
                        <th className="py-3.5 px-4">Mobile &amp; Email</th>
                        <th className="py-3.5 px-4">Account Type</th>
                        <th className="py-3.5 px-4">Current Therapist</th>
                        <th className="py-3.5 px-4">Session Balance (Done / Left)</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-5 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF4F1] text-xs">
                      {filteredClients.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-12 text-center text-sm text-[#62756D]"
                          >
                            No clients match your search or filter.
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map((c, idx) => {
                          const cStats = getCustomerSessionSummary(
                            c,
                            appointments
                          );
                          const cTherapist = therapistMap[c.assignedTherapistId];
                          const cType =
                            c.accountType ||
                            (c.primaryConcern?.toLowerCase().includes('couple')
                              ? 'Couple Account'
                              : 'Individual Account');
                          return (
                            <tr
                              key={c.id}
                              onClick={() => handleSelectClient(c.id)}
                              className={`cursor-pointer transition-colors hover:bg-[#EAF5F1] ${
                                idx % 2 === 1 ? 'bg-[#F8FCFA]' : 'bg-white'
                              }`}
                            >
                              <td className="py-4 px-5">
                                <div className="flex items-center gap-3">
                                  <Avatar
                                    name={c.name}
                                    src={c.avatarUrl}
                                    color="#0F766E"
                                  />
                                  <div>
                                    <p className="text-sm font-bold text-[#162A28]">
                                      {c.name}
                                    </p>
                                    <p className="text-[11px] font-mono text-[#0F766E]">
                                      {c.id} • {c.city}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <p className="font-semibold text-[#162A28]">
                                  {c.phone}
                                </p>
                                <p className="text-[11px] text-[#5E7870]">
                                  {c.email}
                                </p>
                              </td>

                              <td className="py-4 px-4">
                                <span
                                  className={`inline-flex px-2.5 py-1 rounded-full font-semibold ${
                                    cType === 'Couple Account'
                                      ? 'bg-[#FCE8EE] text-[#9D2B54]'
                                      : 'bg-[#E6F4F1] text-[#0F766E]'
                                  }`}
                                >
                                  {cType}
                                </span>
                                <p className="text-[11px] text-[#5E7870] mt-1 truncate max-w-[170px]">
                                  {c.primaryConcern}
                                </p>
                              </td>

                              <td className="py-4 px-4 font-semibold text-[#162A28]">
                                {cTherapist?.name || 'Unassigned'}
                              </td>

                              <td className="py-4 px-4">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                    {cStats.lifetimeCompleted} Done
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md border font-bold ${
                                      cStats.remainingCredits > 0
                                        ? 'bg-[#EFF6F3] text-[#0F766E] border-[#CBE3D8]'
                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    {cStats.remainingCredits} Left
                                  </span>
                                </div>
                                {cStats.upcomingScheduled > 0 && (
                                  <p className="text-[11px] text-sky-700 font-medium mt-1">
                                    {cStats.upcomingScheduled} upcoming booked
                                  </p>
                                )}
                              </td>

                              <td className="py-4 px-4">
                                <StatusBadge status={c.status} />
                              </td>

                              <td className="py-4 px-5 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectClient(c.id);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  View Detail
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5 animate-page-enter">
              {/* Back to All Clients Breadcrumb */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectClient?.(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFF6F3] border border-[#CBE3DC] text-xs font-bold text-[#0F766E] cursor-pointer shadow-2xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to All Clients
                </button>
                <span className="text-xs text-[#5E7870] font-medium">
                  Clients Directory /{' '}
                  <strong className="text-[#162A28]">
                    {activeClient.name} ({activeClient.id})
                  </strong>
                </span>
              </div>

              {/* SS2 CLIENT PROFILE HERO CARD */}
              <div className="rounded-3xl border border-[#CBE3DC] bg-gradient-to-br from-white via-[#F4FBF9] to-[#FDEFF3]/40 p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                  {/* Left & Middle: Avatar + Metadata */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 flex-1">
                    <div className="shrink-0">
                      <Avatar
                        name={activeClient.name}
                        src={activeClient.avatarUrl}
                        size="xl"
                        color="#0F766E"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Client Name:
                        </span>
                        <span className="font-bold text-[#162A28]">
                          {activeClient.name}
                        </span>
                        <StatusBadge status={activeClient.status} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Client Id:
                        </span>
                        <span className="font-mono text-xs font-bold text-[#0F766E]">
                          {activeClient.id}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Mobile No:
                        </span>
                        <span className="font-semibold text-[#162A28] text-xs">
                          {activeClient.phone}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Email Id:
                        </span>
                        <span className="font-semibold text-[#162A28] text-xs truncate">
                          {activeClient.email}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Account Type:
                        </span>
                        <span className="font-semibold text-[#0F766E] text-xs">
                          {accountTypeLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Care Focus:
                        </span>
                        <span className="font-medium text-[#162A28] text-xs truncate">
                          {activeClient.primaryConcern}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Partner Mobile:
                        </span>
                        <span className="text-xs font-medium text-[#3C5048]">
                          {activeClient.partnerMobile || 'Not linked'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#5E7870] w-28 shrink-0">
                          Partner Balance:
                        </span>
                        <span className="text-xs font-bold text-[#162A28]">
                          {partnerBalanceVal} sessions
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: SS2 3 Primary Action Buttons */}
                  <div className="flex flex-col sm:flex-row xl:flex-col gap-2.5 shrink-0 xl:w-60">
                    <button
                      type="button"
                      onClick={() =>
                        setBookModalState({
                          open: true,
                          prefill: { customerId: activeClient.id },
                          forSelectedClient: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      Book Appointment
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setManageModalState({
                          open: true,
                          focusAppointmentId: latestUpcomingApt?.id || null,
                        })
                      }
                      className="inline-flex flex-col items-center justify-center px-4 py-2 rounded-xl bg-[#0E8377] hover:bg-[#0B6D63] text-white shadow-xs cursor-pointer transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                        <CalendarClock className="w-4 h-4" />
                        Manage Session
                      </span>
                      <span className="text-[10px] text-emerald-100">
                        Cancellation / Rescheduling
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChangeTherapistOpen(true)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#138D7E] hover:bg-[#0E7468] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                    >
                      <Stethoscope className="w-4 h-4" />
                      Change Therapist
                    </button>
                  </div>
                </div>
              </div>

              {/* SS2 5-STAT SUMMARY ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 flex items-center justify-between gap-2 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E8F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#5E7870]">
                        Individual Balance
                      </p>
                      <p className="text-xl font-bold text-[#162A28]">
                        {clientStats?.remainingCredits ?? 0}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCreditDebitState({ open: true, initialType: 'credit' })
                    }
                    title="Credit or Debit Sessions"
                    className="px-2 py-1 rounded-lg bg-[#EFF6F3] hover:bg-[#DDEEE6] text-[10px] font-bold text-[#0F766E] cursor-pointer"
                  >
                    + / -
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-[#FCEFF3] text-[#C2416C] flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#5E7870]">
                      Couple / Done
                    </p>
                    <p className="text-sm font-bold text-[#162A28]">
                      {partnerBalanceVal} bal •{' '}
                      <span className="text-[#0F766E]">
                        {clientStats?.lifetimeCompleted ?? 0} done
                      </span>
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-[#EFF6F3] text-[#0F766E] flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#5E7870]">
                      Last Appointment
                    </p>
                    <p className="text-xs font-bold text-[#162A28] truncate">
                      {latestPastOrAnyApt
                        ? `${formatReadableAptDate(latestPastOrAnyApt.date)} • ${latestPastOrAnyApt.time}`
                        : activeClient.lastSessionDate}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
                    <CalendarClock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#5E7870]">
                      Appointment Status
                    </p>
                    <p className="text-sm font-bold text-[#162A28]">
                      {displayedStatusLabel}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-[#EAF4FA] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#5E7870]">
                      Current Therapist
                    </p>
                    <p className="text-xs font-bold text-[#162A28] truncate">
                      {assignedTherapist?.name || 'Unassigned'}
                    </p>
                  </div>
                </div>
              </div>

              {/* SS2 5 NAVIGATION SUB-TABS */}
              <div className="bg-white rounded-3xl border border-[#DCE8E3] overflow-hidden shadow-xs">
                <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#E5ECE8] flex flex-wrap gap-2">
                  {[
                    { id: 'payments', label: 'Payments', icon: CreditCard },
                    {
                      id: 'appointments',
                      label: `Appointments (${clientAppointments.length})`,
                      icon: CalendarCheck,
                    },
                    {
                      id: 'records',
                      label: `Session Records (${activeClient.consultationReports?.length || 0})`,
                      icon: FileText,
                    },
                    {
                      id: 'transactions',
                      label: 'Session Transaction',
                      icon: ArrowLeftRight,
                    },
                    {
                      id: 'update-email',
                      label: 'Update Email',
                      icon: Mail,
                    },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = clientTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setClientTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0F766E] text-white shadow-xs'
                            : 'bg-[#F5F9F7] text-[#3C5048] hover:bg-[#E8F2EE]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 sm:p-5">
                  {/* TAB: APPOINTMENTS (Default SS2 Table) */}
                  {clientTab === 'appointments' && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#DCEFE9] text-[#162A28] text-xs font-bold">
                            <th className="py-3 px-4 rounded-l-xl">
                              Appointment Id
                            </th>
                            <th className="py-3 px-4">Appointment Date</th>
                            <th className="py-3 px-4">Time</th>
                            <th className="py-3 px-4">Appointment Status</th>
                            <th className="py-3 px-4">Session Mode</th>
                            <th className="py-3 px-4 rounded-r-xl text-right">
                              Quick Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF4F1] text-xs">
                          {clientAppointments.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-10 text-center text-[#62756D]"
                              >
                                No appointments found for {activeClient.name}.
                              </td>
                            </tr>
                          ) : (
                            clientAppointments.map((apt, idx) => (
                              <tr
                                key={apt.id}
                                className={
                                  idx % 2 === 1 ? 'bg-[#F6FBF9]' : 'bg-white'
                                }
                              >
                                <td className="py-3.5 px-4 font-bold text-[#162A28]">
                                  {apt.id}
                                </td>
                                <td className="py-3.5 px-4 font-semibold text-[#162A28]">
                                  {formatReadableAptDate(apt.date)}
                                </td>
                                <td className="py-3.5 px-4 font-semibold text-[#3C5048]">
                                  {apt.time}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border ${getAptBadgeStyle(
                                      apt.status
                                    )}`}
                                  >
                                    {apt.status === 'Upcoming'
                                      ? 'Booked'
                                      : apt.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-[#FCE8EE] text-[#9D2B54] border border-[#F7CBD8]">
                                    Online ({apt.mode})
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                    {['Upcoming', 'Rescheduled', 'Live Now'].includes(
                                      apt.status
                                    ) && (
                                      <GoogleMeetActions
                                        appointment={apt}
                                        label="GMeet"
                                        variant={
                                          apt.status === 'Live Now'
                                            ? 'primary'
                                            : 'soft'
                                        }
                                        compact
                                        showUrl={false}
                                        onLaunch={(a) => onJoinConsultation?.(a)}
                                        onCopied={(msg) => onNotify?.(msg)}
                                      />
                                    )}
                                    {['Upcoming', 'Rescheduled', 'Requested'].includes(
                                      apt.status
                                    ) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setManageModalState({
                                            open: true,
                                            focusAppointmentId: apt.id,
                                          })
                                        }
                                        className="px-2.5 py-1.5 rounded-lg border border-[#CBE3DC] bg-white hover:bg-[#EFF6F3] text-[#0F766E] font-semibold cursor-pointer"
                                      >
                                        Manage
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* TAB: PAYMENTS */}
                  {clientTab === 'payments' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-2xl bg-[#F4F9F7] border border-[#DCE8E3]">
                          <p className="text-[11px] text-[#5E7870]">
                            Total Client Spend
                          </p>
                          <p className="text-lg font-bold text-[#0F766E]">
                            {formatINR(activeClient.totalSpent)}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#F4F9F7] border border-[#DCE8E3]">
                          <p className="text-[11px] text-[#5E7870]">
                            Active Package
                          </p>
                          <p className="text-xs font-bold text-[#162A28] mt-1 truncate">
                            {activeClient.activePackage}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#F4F9F7] border border-[#DCE8E3]">
                          <p className="text-[11px] text-[#5E7870]">
                            Logged Invoices
                          </p>
                          <p className="text-lg font-bold text-[#162A28]">
                            {clientTransactions.length}
                          </p>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#DCEFE9] text-[#162A28] font-bold">
                              <th className="py-3 px-4 rounded-l-xl">Invoice</th>
                              <th className="py-3 px-4">Item / Package</th>
                              <th className="py-3 px-4">Gateway</th>
                              <th className="py-3 px-4">Amount</th>
                              <th className="py-3 px-4 rounded-r-xl">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EEF4F1]">
                            {clientTransactions.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={5}
                                  className="py-8 text-center text-[#62756D]"
                                >
                                  No invoices logged for this client.
                                </td>
                              </tr>
                            ) : (
                              clientTransactions.map((t) => (
                                <tr key={t.id} className="hover:bg-[#FAFDFC]">
                                  <td className="py-3 px-4 font-mono font-bold">
                                    {t.invoiceNo}
                                  </td>
                                  <td className="py-3 px-4 font-semibold text-[#162A28]">
                                    {t.item}
                                  </td>
                                  <td className="py-3 px-4 text-[#5E7870]">
                                    {t.gateway}
                                  </td>
                                  <td className="py-3 px-4 font-bold text-[#0F766E]">
                                    {formatINR(t.amount)}
                                  </td>
                                  <td className="py-3 px-4">
                                    <StatusBadge status={t.status} />
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB: SESSION RECORDS */}
                  {clientTab === 'records' && (
                    <div className="space-y-3">
                      {(activeClient.consultationReports || []).length === 0 ? (
                        <p className="py-10 text-center text-xs text-[#62756D]">
                          No session consultation records uploaded yet.
                        </p>
                      ) : (
                        activeClient.consultationReports.map((rep) => (
                          <div
                            key={rep.id}
                            className="p-4 rounded-2xl border border-[#DCE8E3] bg-[#FAFDFC] space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-[11px] font-mono font-bold text-[#0F766E] bg-[#E8F3EE] px-2 py-0.5 rounded">
                                  {rep.id}
                                </span>
                                <span className="ml-2 text-sm font-bold text-[#162A28]">
                                  {rep.focusArea}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#EEF0FA] text-[#454880]">
                                  Score: {rep.wellnessScore}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadReport(rep)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#DCE6E0] text-xs font-semibold text-[#0F766E] cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" /> Export
                                </button>
                              </div>
                            </div>
                            <p className="text-xs text-[#5E7870]">
                              {rep.date} • {rep.therapistName} • {rep.mode} (
                              {rep.durationMins} mins)
                            </p>
                            <p className="text-xs text-[#2B3D36] bg-white p-3 rounded-xl border border-[#E5ECE8]">
                              {rep.summary}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* TAB: SESSION TRANSACTION (Credit / Debit + Audit Ledger) */}
                  {clientTab === 'transactions' && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-[#F4F9F7] border border-[#CBE3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#162A28]">
                            Client Session Wallet — Credit / Debit Adjustment
                          </p>
                          <p className="text-xs text-[#5E7870] mt-0.5">
                            Current remaining balance:{' '}
                            <strong className="text-[#0F766E]">
                              {clientStats?.remainingCredits ?? 0} sessions
                            </strong>{' '}
                            • Completed:{' '}
                            <strong>{clientStats?.lifetimeCompleted ?? 0}</strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setCreditDebitState({
                                open: true,
                                initialType: 'credit',
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold cursor-pointer"
                          >
                            <PlusCircle className="w-4 h-4" />+ Extra Credit
                          </button>
                          <button
                            type="button"
                            disabled={(clientStats?.remainingCredits ?? 0) <= 0}
                            onClick={() =>
                              setCreditDebitState({
                                open: true,
                                initialType: 'debit',
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-40"
                          >
                            <MinusCircle className="w-4 h-4" />- Debit Session
                          </button>
                        </div>
                      </div>

                      {/* Credit / Debit Ledger */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#5E7870]">
                          Credit / Debit Transaction Ledger
                        </p>
                        {(activeClient.creditAdjustments || []).length === 0 ? (
                          <p className="text-xs text-[#62756D] py-6 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                            No manual credit or debit adjustments yet.
                          </p>
                        ) : (
                          activeClient.creditAdjustments.map((adj) => (
                            <div
                              key={adj.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#DCE8E3] text-xs"
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-bold ${
                                    adj.type === 'Credit'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-700'
                                  }`}
                                >
                                  {adj.type === 'Credit'
                                    ? `+${adj.sessions}`
                                    : `-${adj.sessions}`}{' '}
                                  {adj.type}
                                </span>
                                <span className="font-semibold text-[#162A28]">
                                  {adj.reason}
                                </span>
                              </div>
                              <span className="text-[#5E7870]">
                                {adj.date} • Balance: {adj.previousBalance} →{' '}
                                <strong className="text-[#0F766E]">
                                  {adj.newBalance}
                                </strong>
                              </span>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Active & Historical Packages */}
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#5E7870]">
                          Purchased Packages Quota
                        </p>
                        {(activeClient.purchasedPackages || []).map((pkg) => {
                          const rem = Math.max(
                            0,
                            pkg.totalSessions - pkg.usedSessions
                          );
                          const pct = Math.round(
                            (pkg.usedSessions / Math.max(1, pkg.totalSessions)) *
                              100
                          );
                          return (
                            <div
                              key={pkg.id}
                              className="p-3.5 rounded-xl border border-[#E5ECE8] bg-[#FAFDFC] space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-[#162A28]">
                                  {pkg.packageName}
                                </span>
                                <span className="font-semibold text-[#0F766E]">
                                  {pkg.usedSessions} completed • {rem} left
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#E5ECE8] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#0F766E]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB: UPDATE EMAIL & CONTACT DETAILS */}
                  {clientTab === 'update-email' && (
                    <CrmUpdateEmailForm
                      key={`${activeClient.id}-${activeClient.email}-${activeClient.phone}`}
                      customer={activeClient}
                      onUpdateCustomer={onUpdateCustomer}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* CRM Action Modals */}
      <CrmBookAppointmentModal
        key={`crm-book-${bookModalState.open}-${bookModalState.prefill?.customerId || activeClient?.id || 'any'}-${bookModalState.prefill?.therapistId || ''}-${bookModalState.prefill?.time || ''}`}
        open={bookModalState.open}
        onClose={() =>
          setBookModalState({ open: false, prefill: null, forSelectedClient: true })
        }
        customer={bookModalState.forSelectedClient ? activeClient : null}
        customers={customers}
        therapists={therapists}
        appointments={appointments}
        prefill={bookModalState.prefill}
        onBook={onBookAppointment}
      />

      <CrmManageSessionModal
        key={`crm-manage-${manageModalState.open}-${activeClient?.id || 'none'}-${manageModalState.focusAppointmentId || ''}`}
        open={manageModalState.open}
        onClose={() =>
          setManageModalState({ open: false, focusAppointmentId: null })
        }
        customer={activeClient}
        appointments={appointments}
        therapists={therapists}
        focusAppointmentId={manageModalState.focusAppointmentId}
        onReschedule={onRescheduleAppointment}
        onCancel={onCancelAppointment}
      />

      <CrmChangeTherapistModal
        key={`crm-th-${changeTherapistOpen}-${activeClient?.id || 'none'}`}
        open={changeTherapistOpen}
        onClose={() => setChangeTherapistOpen(false)}
        customer={activeClient}
        therapists={therapists}
        onChangeTherapist={(clientId, thId) => {
          onUpdateCustomer(clientId, { assignedTherapistId: thId });
        }}
      />

      <SessionCreditDebitModal
        key={`crm-crd-${creditDebitState.open}-${creditDebitState.initialType}-${activeClient?.id || 'none'}`}
        open={creditDebitState.open}
        onClose={() =>
          setCreditDebitState((prev) => ({ ...prev, open: false }))
        }
        customer={activeClient}
        currentRemaining={clientStats?.remainingCredits ?? 0}
        initialType={creditDebitState.initialType}
        onSubmit={onAdjustCustomerCredits}
      />

      <CrmBookingInspectModal
        open={Boolean(inspectApt)}
        onClose={() => setInspectApt(null)}
        appointment={inspectApt}
        customer={
          inspectApt
            ? customers.find((c) => c.id === inspectApt.customerId) || null
            : null
        }
        onOpenClientProfile={(cid) => handleSelectClient(cid)}
        onManageSession={(apt) => {
          handleSelectClient(apt.customerId);
          setManageModalState({ open: true, focusAppointmentId: apt.id });
        }}
      />
    </div>
  );
}
