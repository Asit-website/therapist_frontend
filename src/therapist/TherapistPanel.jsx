import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  CalendarCheck,
  ClipboardList,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { Avatar, BrandLogo, StatusBadge } from '../components/common/UI';
import {
  TherapistAppointments,
  TherapistAvailability,
  TherapistClientConsultations,
  TherapistDashboard,
  TherapistProfile,
  TherapistReports,
} from './TherapistViews';

const TAB_META = {
  dashboard: {
    title: 'Clinician Dashboard',
    subtitle: 'Total, upcoming, completed & cancelled sessions, client history & earnings snapshot',
  },
  availability: {
    title: 'Availability & Calendar Management',
    subtitle: 'Configure days, working hours, 30/60m intervals, block dates & inspect booked/vacant slots',
  },
  appointments: {
    title: 'Appointment Management',
    subtitle: 'Accept booking requests, inspect assigned client details, reschedule & maintain completed records',
  },
  clients: {
    title: 'Customer Consultation & History',
    subtitle: 'Assigned client profiles, session notes, feedback, prescriptions, recommendations & consultation reports',
  },
  reports: {
    title: 'Dashboard Reports & Earnings Analytics',
    subtitle: 'Total/upcoming/completed/cancelled trends, customer-wise history & clinician payout statistics',
  },
  profile: {
    title: 'Profile & Certificates',
    subtitle: 'Manage personal details, qualifications, specializations, consultation fees & credentials',
  },
};

export function TherapistPanel({
  activeTab,
  onNavigateTab,
  therapist,
  appointments,
  customers = [],
  transactions = [],
  payouts = [],
  notifications = [],
  onUpdateProfile,
  onUpdateAvailability,
  onUpdateAppointmentStatus,
  onRescheduleAppointment,
  onJoinConsultation,
  onAddConsultationRecord,
  onUploadCustomerDocument,
  onRemoveCustomerDocument,
  onSwitchToPublic,
  onLogout,
  onNotify,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [focusedCustomerId, setFocusedCustomerId] = useState('');

  const pendingOrUpcomingCount = appointments.filter(
    (a) =>
      a.therapistId === therapist.id &&
      (a.status === 'Requested' ||
        a.status === 'Upcoming' ||
        a.status === 'Live Now' ||
        a.status === 'Rescheduled')
  ).length;

  const assignedClientsCount = customers.filter(
    (c) =>
      c.assignedTherapistId === therapist.id ||
      appointments.some(
        (a) => a.therapistId === therapist.id && a.customerId === c.id
      )
  ).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'availability',
      label: 'Availability & Calendar',
      icon: Calendar,
      badge: `${therapist.slotIntervalMins || 60}m`,
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: CalendarCheck,
      badge: pendingOrUpcomingCount > 0 ? String(pendingOrUpcomingCount) : undefined,
    },
    {
      id: 'clients',
      label: 'Consultations & History',
      icon: ClipboardList,
      badge: assignedClientsCount > 0 ? String(assignedClientsCount) : undefined,
    },
    { id: 'reports', label: 'Reports & Earnings', icon: BarChart3 },
    { id: 'profile', label: 'Profile & Certificates', icon: UserCog },
  ];

  const meta = TAB_META[activeTab] || TAB_META.dashboard;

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
          <BrandLogo subtitle="Therapist Portal" />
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
                  className={`w-4.5 h-4.5 shrink-0 ${
                    active ? 'text-[#0F766E]' : 'text-[#6D8580]'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && item.badge && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#0F766E]/10 text-[#0F766E]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="p-4 m-3 rounded-2xl bg-[#F4FAF8] border border-[#DCECE8] space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <span className="text-xs font-bold text-[#162A28]">
              Clinical Practice Status
            </span>
          </div>
          <p className="text-[11px] text-[#5E7471] leading-relaxed">
            Double-booking prevention &amp; RCI license verification active.
          </p>
        </div>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F9F8] text-[#162A28]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        {renderSidebar(collapsed)}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F2421]/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{renderSidebar(false)}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E2ECE9] px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#DCE8E4] text-[#4B6360] hover:bg-[#F1F7F6]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo compact className="lg:hidden" />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#162A28] truncate">
                {meta.title}
              </h2>
              <p className="text-xs text-[#5E7471] hidden sm:block truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:block">
              <StatusBadge status={therapist.availabilityStatus} />
            </div>

            <button
              onClick={onSwitchToPublic}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE8E4] bg-white hover:bg-[#F3F8F7] text-xs font-semibold text-[#162A28] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" />
              View Website
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs((v) => !v)}
                className="relative p-2.5 rounded-xl bg-[#F4F8F7] hover:bg-[#E6F4F1] text-[#4B6360] cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#DCE8E4] shadow-xl p-3 space-y-2 z-50 animate-modal-pop">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-[#162A28]">
                      Practice Notifications
                    </span>
                    <button
                      onClick={() => setShowNotifs(false)}
                      className="text-[11px] text-[#0F766E] font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#5E7471] py-4 text-center">
                      No new notifications.
                    </p>
                  ) : (
                    notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-[#F5F9F8] border border-[#E2ECE9] text-xs"
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-[#162A28]">
                            {n.title}
                          </span>
                          <span className="text-[10px] text-[#6B8580]">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4B6360] mt-0.5">
                          {n.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-[#E2ECE9]">
              <button
                onClick={() => onNavigateTab('profile')}
                className="flex items-center gap-2 text-left cursor-pointer"
              >
                <Avatar
                  name={therapist.name}
                  src={therapist.avatarUrl}
                  color={therapist.avatarColor}
                  size="sm"
                />
                <div className="hidden md:block leading-tight">
                  <p className="text-xs font-bold text-[#162A28]">
                    {therapist.name}
                  </p>
                  <p className="text-[10px] text-[#0F766E] font-medium">
                    {therapist.licenseNumber || 'Verified Specialist'}
                  </p>
                </div>
              </button>
              <button
                onClick={onLogout}
                title="Sign Out"
                className="p-2 rounded-xl border border-[#DCE8E4] text-[#5E7471] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1500px] w-full mx-auto">
          <div key={activeTab} className="animate-page-enter">
            {activeTab === 'dashboard' && (
              <TherapistDashboard
                therapist={therapist}
                appointments={appointments}
                customers={customers}
                payouts={payouts}
                onNavigate={onNavigateTab}
                onOpenClientHistory={(customerId) => {
                  setFocusedCustomerId(customerId || '');
                  onNavigateTab('clients');
                }}
                onJoinConsultation={onJoinConsultation}
                onNotify={onNotify}
                onUpdateAvailabilityStatus={(status) => {
                  onUpdateProfile({ availabilityStatus: status });
                  onNotify(`Availability status changed to ${status}`);
                }}
                onUpdateAppointmentStatus={onUpdateAppointmentStatus}
              />
            )}

            {activeTab === 'availability' && (
              <TherapistAvailability
                therapist={therapist}
                appointments={appointments}
                onUpdateAvailability={onUpdateAvailability}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'appointments' && (
              <TherapistAppointments
                therapist={therapist}
                appointments={appointments}
                customers={customers}
                onJoinConsultation={onJoinConsultation}
                onUpdateAppointmentStatus={onUpdateAppointmentStatus}
                onRescheduleAppointment={onRescheduleAppointment}
                onOpenClientHistory={(customerId) => {
                  setFocusedCustomerId(customerId || '');
                  onNavigateTab('clients');
                }}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'clients' && (
              <TherapistClientConsultations
                key={`th-clients-${therapist.id}-${focusedCustomerId || 'default'}`}
                therapist={therapist}
                customers={customers}
                appointments={appointments}
                initialCustomerId={focusedCustomerId}
                onAddConsultationRecord={onAddConsultationRecord}
                onUploadCustomerDocument={onUploadCustomerDocument}
                onRemoveCustomerDocument={onRemoveCustomerDocument}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'reports' && (
              <TherapistReports
                therapist={therapist}
                appointments={appointments}
                customers={customers}
                transactions={transactions}
                payouts={payouts}
                onOpenClientHistory={(customerId) => {
                  setFocusedCustomerId(customerId || '');
                  onNavigateTab('clients');
                }}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'profile' && (
              <TherapistProfile
                key={`th-prof-${therapist.id}`}
                therapist={therapist}
                onUpdateProfile={onUpdateProfile}
                onNotify={onNotify}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
