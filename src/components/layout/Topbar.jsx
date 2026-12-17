import React, { useState } from 'react';
import { Bell, Globe, LogOut, Menu, Plus, Search, Sparkles } from 'lucide-react';
import { BrandLogo } from '../common/UI';

const TAB_TITLES = {
  dashboard: {
    title: 'Admin & CRM Dashboard',
    subtitle: 'Real-time overview of consultations, therapists, packages & platform revenue',
  },
  therapists: {
    title: 'Therapist Management',
    subtitle: 'Verify registrations, manage specializations, monitor schedules & reports',
  },
  customers: {
    title: 'Customer Directory & CRM',
    subtitle: 'Track registered clients, active therapy packages & consultation history',
  },
  'crm-staff': {
    title: 'CRM Portal Staff & Access',
    subtitle: 'Create CRM coordinator accounts, set login passwords & manage portal access',
  },
  appointments: {
    title: 'Appointments & Consultations',
    subtitle: 'Monitor live, upcoming, completed & cancelled audio/video/chat sessions',
  },
  packages: {
    title: 'Consultation Packages',
    subtitle: 'Configure therapy session bundles, pricing & validity periods',
  },
  payments: {
    title: 'Payment & Transaction Management',
    subtitle: 'Customer payments, package-wise transactions, policy refunds & reports',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Consultation, package sales, daily/monthly/yearly booking & revenue reports',
  },
};

export function Topbar({
  activeTab,
  globalSearch,
  onGlobalSearch,
  onOpenMobileMenu,
  onQuickAddTherapist,
  pendingApprovalsCount,
  onNavigate,
  onSwitchToPublic,
  onLogoutAdmin,
}) {
  const [showAlerts, setShowAlerts] = useState(false);
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <header className="sticky top-0 z-30 bg-[#F5F9F8]/90 backdrop-blur-md border-b border-[#E2ECE9] px-4 sm:px-7 py-3.5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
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

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Global search */}
          <div className="relative hidden md:block w-64">
            <Search className="w-4 h-4 text-[#7A9490] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => onGlobalSearch(e.target.value)}
              placeholder="Search therapist, client, ID..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D8E7E4] rounded-xl text-[#162A28] placeholder:text-[#89A19D] focus:outline-none focus:border-[#0F766E] transition-colors"
            />
          </div>

          {/* Quick Add Therapist */}
          <button
            onClick={onQuickAddTherapist}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-semibold shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Therapist</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowAlerts((v) => !v)}
              className="relative p-2 rounded-xl bg-white border border-[#D8E7E4] text-[#4B6360] hover:text-[#162A28] hover:border-[#9FD0C7] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {pendingApprovalsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D97757] text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>

            {showAlerts && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#D8E7E4] shadow-xl p-4 z-40 animate-modal-pop">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#EBF0ED]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#62756D]">
                    Platform Notifications
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#2D6A56]" />
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  {pendingApprovalsCount > 0 ? (
                    <button
                      onClick={() => {
                        setShowAlerts(false);
                        onNavigate('therapists');
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/70 hover:bg-amber-50 transition-colors cursor-pointer"
                    >
                      <p className="font-semibold text-amber-900">
                        {pendingApprovalsCount} Therapist Registration
                        {pendingApprovalsCount > 1 ? 's' : ''} Pending
                      </p>
                      <p className="text-amber-700 mt-0.5">
                        Review RCI credentials & approve onboarding.
                      </p>
                    </button>
                  ) : (
                    <p className="text-[#62756D] py-2">All therapist applications reviewed.</p>
                  )}
                  <button
                    onClick={() => {
                      setShowAlerts(false);
                      onNavigate('appointments');
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F2F7F4] border border-[#DCE8E1] hover:bg-[#E7F0EB] transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-[#172721]">Live Video Consultation</p>
                    <p className="text-[#62756D] mt-0.5">
                      Dr. Ananya Sharma is currently in session with Vikramaditya Rao.
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Pill & Public Site / Logout */}
          <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-[#DCE6E0]">
            <button
              onClick={onSwitchToPublic}
              title="Open Public Website"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#DCE6E0] hover:bg-[#F3F7F5] text-xs font-semibold text-[#172721] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#2D6A56]" />
              <span className="hidden xl:inline">Public Site</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-[#17332A] text-white text-xs font-semibold flex items-center justify-center">
              AM
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-[#172721]">Asit Mandal</p>
              <p className="text-[11px] text-[#62756D]">Super Admin</p>
            </div>
            <button
              onClick={onLogoutAdmin}
              title="Logout to Public Website"
              className="p-2 rounded-xl bg-white border border-[#DCE6E0] hover:bg-rose-50 hover:text-rose-600 text-[#4A5D55] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
