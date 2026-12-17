import React, { useState } from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  Package,
  CalendarPlus,
  CalendarCheck,
  FileText,
  CreditCard,
  UserCog,
  ShieldCheck,
  Bell,
  Globe,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Avatar, BrandLogo, Modal } from '../components/common/UI';
import { getTherapistSlotsForDate } from '../utils/schedule';
import {
  CustomerAppointments,
  CustomerBooking,
  CustomerDashboard,
  CustomerPackages,
  CustomerPayments,
  CustomerProfile,
  CustomerReports,
  CustomerTherapists,
} from './CustomerViews';

const TAB_META = {
  dashboard: {
    title: 'My Wellness Dashboard',
    subtitle: 'Overview of upcoming sessions, care credits & notifications',
  },
  therapists: {
    title: 'Therapist Selection',
    subtitle: 'Browse RCI-verified psychologists, inspect availability & set preferred specialist',
  },
  packages: {
    title: 'Packages & Session Credits',
    subtitle: 'Track total, used & remaining sessions, expiry dates, or buy new plans',
  },
  book: {
    title: 'Book an Appointment',
    subtitle: 'Interactive availability calendar, slot selection & instant confirmation',
  },
  appointments: {
    title: 'Appointment Management',
    subtitle: 'Upcoming & completed bookings, rescheduling & policy-backed cancellations',
  },
  reports: {
    title: 'Consultation History & Reports',
    subtitle: 'Session feedback, therapist-uploaded prescriptions, guides & downloadable reports',
  },
  payments: {
    title: 'Payments & Invoices',
    subtitle: 'Track completed & pending payments, package purchases & download receipts',
  },
  profile: {
    title: 'Profile & Security',
    subtitle: 'Manage personal details, contact info & account password',
  },
};

export function CustomerPanel({
  activeTab,
  onNavigateTab,
  customer,
  therapists,
  packages,
  appointments,
  transactions,
  notifications,
  bookingPrefill = null,
  onClearBookingPrefill,
  onSelectPreferredTherapist,
  onPurchasePackage,
  onConfirmBooking,
  onRescheduleAppointment,
  onCancelAppointment,
  onJoinConsultation,
  onUpdateProfile,
  onSwitchToPublic,
  onLogout,
  onNotify,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [preselectedTherapistId, setPreselectedTherapistId] = useState(null);

  // Reschedule modal for customer appointments
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-13');
  const [rescheduleTime, setRescheduleTime] = useState('');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'therapists', label: 'Select Therapist', icon: Stethoscope },
    {
      id: 'packages',
      label: 'Packages & Credits',
      icon: Package,
      badge: `${customer.creditsRemaining} left`,
    },
    { id: 'book', label: 'Book Appointment', icon: CalendarPlus },
    { id: 'appointments', label: 'My Appointments', icon: CalendarCheck },
    { id: 'reports', label: 'Reports & Documents', icon: FileText },
    { id: 'payments', label: 'Payments & Invoices', icon: CreditCard },
    { id: 'profile', label: 'Profile & Password', icon: UserCog },
  ];

  const meta = TAB_META[activeTab] || TAB_META.dashboard;

  const rescheduleTherapist = rescheduleTarget
    ? therapists.find((t) => t.id === rescheduleTarget.therapistId)
    : null;
  const rescheduleSchedule = rescheduleTherapist
    ? getTherapistSlotsForDate(rescheduleTherapist, rescheduleDate, appointments)
    : { dayKey: '', slots: [] };

  const effectiveRescheduleTime =
    rescheduleTime &&
    rescheduleSchedule.slots.some(
      (s) => s.slot === rescheduleTime && !s.occupied
    )
      ? rescheduleTime
      : rescheduleSchedule.slots.find((s) => !s.occupied)?.slot || '';

  const renderSidebar = (isCollapsed) => (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-68'
      } bg-white text-[#162A28] border-r border-[#E2ECE9] flex flex-col h-full select-none transition-all duration-300 ease-out`}
    >
      <div
        className={`${
          isCollapsed ? 'px-3 justify-center' : 'px-5 justify-between'
        } py-3 flex items-center border-b border-[#ECF3F1] min-h-[82px]`}
      >
        {!isCollapsed && (
          <BrandLogo subtitle="Client Care Portal" />
        )}

        {isCollapsed && (
          <button
            onClick={() => setCollapsed(false)}
            title="Expand Sidebar"
            className="cursor-pointer hover:opacity-95"
          >
            <BrandLogo compact />
          </button>
        )}

        {!isCollapsed && (
          <button
            onClick={() => setCollapsed(true)}
            title="Collapse Sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#5E7471] hover:text-[#0F766E] hover:bg-[#E6F4F1] cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5E7471] hover:bg-[#F1F7F6]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {isCollapsed && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            onClick={() => setCollapsed(false)}
            title="Expand Sidebar"
            className="w-full py-2 rounded-xl bg-[#F3F8F7] hover:bg-[#E6F4F1] text-[#5E7471] hover:text-[#0F766E] flex items-center justify-center cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              title={isCollapsed ? item.label : undefined}
              onClick={() => {
                setPreselectedTherapistId(null);
                onNavigateTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
              } gap-2 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#E6F4F1] text-[#0F766E] font-semibold shadow-[inset_3px_0_0_#0F766E]'
                  : 'text-[#4B6360] hover:bg-[#F3F8F7] hover:text-[#162A28]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? 'text-[#0F766E]' : 'text-[#7A9490]'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && item.badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#D7F2EC] text-[#0F766E]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="p-4 m-3.5 rounded-2xl bg-[#F2F9F7] border border-[#D8EBE7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F766E] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#162A28]">100% Private</p>
              <p className="text-[11px] text-[#0F766E] font-medium">
                Encrypted Care Space
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-[#526966]">
            Need crisis support? Call Tele-MANAS at <strong>14416</strong>.
          </p>
        </div>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F9F8] text-[#162A28]">
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {renderSidebar(collapsed)}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-backdrop-in">
          <div className="h-full animate-drawer-in">{renderSidebar(false)}</div>
          <div
            className="flex-1 bg-[#0D2422]/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-[#F5F9F8]/90 backdrop-blur-md border-b border-[#E2ECE9] px-4 sm:px-7 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#D8E7E4] text-[#162A28] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <BrandLogo compact className="lg:hidden" />
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-[#162A28] truncate">
                  {meta.title}
                </h2>
                <p className="text-xs text-[#5E7471] truncate hidden sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Automatic Notifications Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifs((v) => !v)}
                  className="relative p-2 rounded-xl bg-white border border-[#D8E7E4] text-[#4B6360] hover:text-[#162A28] cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>
                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#D8E7E4] shadow-xl p-4 z-40 animate-modal-pop">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5E7471] pb-2 border-b border-[#ECF3F1]">
                      Appointment Notifications
                    </p>
                    <div className="mt-2.5 space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-xl bg-[#F5F9F8] border border-[#E2ECE9] text-xs"
                        >
                          <p className="font-bold text-[#0F766E]">{n.title}</p>
                          <p className="text-[#4B6360] mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={onSwitchToPublic}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D8E7E4] hover:bg-[#F3F7F5] text-xs font-semibold text-[#162A28] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#0F766E]" /> Public Site
              </button>

              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#D8E7E4]">
                <Avatar name={customer.name} src={customer.avatarUrl} color="#0F766E" size="sm" />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-[#162A28]">
                    {customer.name}
                  </p>
                  <p className="text-[10px] text-[#5E7471]">{customer.id}</p>
                </div>
              </div>

              <button
                onClick={onLogout}
                title="Logout"
                className="p-2 rounded-xl bg-white border border-[#D8E7E4] hover:bg-rose-50 hover:text-rose-600 text-[#4B6360] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1500px] w-full mx-auto">
          <div key={activeTab} className="animate-page-enter">
            {activeTab === 'dashboard' && (
              <CustomerDashboard
                customer={customer}
                therapists={therapists}
                appointments={appointments}
                notifications={notifications}
                onNavigate={onNavigateTab}
                onJoinConsultation={onJoinConsultation}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'therapists' && (
              <CustomerTherapists
                customer={customer}
                therapists={therapists}
                appointments={appointments}
                onSelectPreferredTherapist={onSelectPreferredTherapist}
                onBookWithTherapist={(tId) => {
                  setPreselectedTherapistId(tId);
                  onNavigateTab('book');
                }}
              />
            )}

            {activeTab === 'packages' && (
              <CustomerPackages
                key={`cust-pkg-${bookingPrefill?.packageId || 'all'}`}
                customer={customer}
                packages={packages}
                initialPackageId={bookingPrefill?.packageId || ''}
                onClearInitialPackage={onClearBookingPrefill}
                onPurchasePackage={onPurchasePackage}
              />
            )}

            {activeTab === 'book' && (
              <CustomerBooking
                key={`cust-book-${preselectedTherapistId || bookingPrefill?.therapistId || customer.assignedTherapistId}-${bookingPrefill?.date || ''}-${bookingPrefill?.time || ''}`}
                customer={customer}
                therapists={therapists}
                appointments={appointments}
                initialTherapistId={preselectedTherapistId || bookingPrefill?.therapistId}
                initialDate={bookingPrefill?.date || ''}
                initialSlot={bookingPrefill?.time || ''}
                onConfirmBooking={onConfirmBooking}
                onNavigate={onNavigateTab}
              />
            )}

            {activeTab === 'appointments' && (
              <CustomerAppointments
                customer={customer}
                appointments={appointments}
                onJoinConsultation={onJoinConsultation}
                onNotify={onNotify}
                onReschedule={(apt) => {
                  setRescheduleTarget(apt);
                  setRescheduleDate(apt.date);
                  setRescheduleTime('');
                }}
                onCancelWithPolicy={onCancelAppointment}
              />
            )}

            {activeTab === 'reports' && (
              <CustomerReports
                customer={customer}
                appointments={appointments}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'payments' && (
              <CustomerPayments
                customer={customer}
                transactions={transactions}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'profile' && (
              <CustomerProfile
                customer={customer}
                onUpdateProfile={onUpdateProfile}
                onNotify={onNotify}
              />
            )}
          </div>
        </main>
      </div>

      {/* Customer Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule ${rescheduleTarget?.id || ''}`}
        subtitle={`Choose a new date & available slot with ${
          rescheduleTarget?.therapistName || ''
        }`}
        maxWidth="max-w-md"
      >
        {rescheduleTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!effectiveRescheduleTime) return;
              onRescheduleAppointment(rescheduleTarget.id, {
                date: rescheduleDate,
                time: effectiveRescheduleTime,
                rescheduledFrom: `${rescheduleTarget.date} ${rescheduleTarget.time}`,
                rescheduleReason: 'Client rescheduled from Customer Panel',
              });
              setRescheduleTarget(null);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  New Date
                </label>
                <input
                  required
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => {
                    setRescheduleDate(e.target.value);
                    setRescheduleTime('');
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8E7E4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Available Slot ({rescheduleSchedule.dayKey})
                </label>
                <select
                  required
                  value={effectiveRescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D8E7E4] text-sm bg-white"
                >
                  {rescheduleSchedule.slots.length === 0 ? (
                    <option value="">Off day</option>
                  ) : (
                    rescheduleSchedule.slots.map((s) => (
                      <option key={s.slot} value={s.slot} disabled={s.occupied}>
                        {s.slot} {s.occupied ? '(Occupied)' : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#F2F6F4] text-xs font-semibold text-[#4A5D55] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!effectiveRescheduleTime}
                className="px-5 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm New Slot
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
