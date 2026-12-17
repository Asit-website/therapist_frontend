import React from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  CalendarClock,
  Package,
  CreditCard,
  BarChart3,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  UserCog,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/UI';

export function Sidebar({
  activeTab,
  onSelectTab,
  pendingApprovalsCount,
  liveSessionsCount,
  mobileOpen,
  onCloseMobile,
  collapsed = false,
  onToggleCollapse,
}) {
  const navGroups = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      label: 'CRM & Directory',
      items: [
        {
          id: 'therapists',
          label: 'Therapists',
          icon: Stethoscope,
          badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount} pending` : null,
          badgeStyle: 'bg-amber-100 text-amber-800',
          dotColor: 'bg-amber-500',
        },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'crm-staff', label: 'CRM Staff', icon: UserCog },
      ],
    },
    {
      label: 'Operations & Billing',
      items: [
        {
          id: 'appointments',
          label: 'Appointments',
          icon: CalendarClock,
          badge: liveSessionsCount > 0 ? `${liveSessionsCount} live` : null,
          badgeStyle: 'bg-[#D7F2EC] text-[#0F766E]',
          dotColor: 'bg-[#0F766E]',
        },
        { id: 'packages', label: 'Packages', icon: Package },
        { id: 'payments', label: 'Payments & Transactions', icon: CreditCard },
        { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
      ],
    },
  ];

  const renderSidebar = (isCollapsed) => (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-68'
      } bg-white text-[#162A28] border-r border-[#E2ECE9] flex flex-col h-full select-none transition-all duration-300 ease-out`}
    >
      {/* Brand header */}
      <div
        className={`${
          isCollapsed ? 'px-3 justify-center' : 'px-5 justify-between'
        } py-3 flex items-center border-b border-[#ECF3F1] min-h-[82px]`}
      >
        {!isCollapsed && (
          <BrandLogo subtitle="Mental Clinic Admin CRM" />
        )}

        {isCollapsed && (
          <button
            onClick={onToggleCollapse}
            title="Expand Sidebar"
            className="cursor-pointer hover:opacity-95"
          >
            <BrandLogo compact />
          </button>
        )}

        {!isCollapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            title="Collapse Sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#5E7471] hover:text-[#0F766E] hover:bg-[#E6F4F1] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#5E7471] hover:bg-[#F1F7F6]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Expand button strip when collapsed */}
      {isCollapsed && onToggleCollapse && (
        <div className="px-3 pt-3 flex justify-center">
          <button
            onClick={onToggleCollapse}
            title="Expand Sidebar"
            className="w-full py-2 rounded-xl bg-[#F3F8F7] hover:bg-[#E6F4F1] text-[#5E7471] hover:text-[#0F766E] flex items-center justify-center transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!isCollapsed ? (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A9490]">
                {group.label}
              </p>
            ) : (
              <div className="mx-3 mb-2 h-px bg-[#ECF3F1]" />
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => {
                      onSelectTab(item.id);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className={`relative w-full flex items-center ${
                      isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                    } gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#E6F4F1] text-[#0F766E] font-semibold shadow-[inset_3px_0_0_#0F766E]'
                        : 'text-[#4B6360] hover:bg-[#F3F8F7] hover:text-[#162A28]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                          isActive ? 'text-[#0F766E]' : 'text-[#7A9490]'
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {!isCollapsed && item.badge && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${item.badgeStyle}`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isCollapsed && item.badge && (
                      <span
                        className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${
                          item.dotColor || 'bg-[#0F766E]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Clinical Compliance Card */}
      {isCollapsed ? (
        <div className="p-3 flex justify-center border-t border-[#ECF3F1]">
          <div
            title="Clinical Control — RCI & Privacy Ready"
            className="w-10 h-10 rounded-xl bg-[#F2F9F7] border border-[#D8EBE7] text-[#0F766E] flex items-center justify-center"
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      ) : (
        <div className="p-4 m-3.5 rounded-2xl bg-[#F2F9F7] border border-[#D8EBE7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F766E] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#162A28]">Clinical Control</p>
              <p className="text-[11px] text-[#0F766E] font-medium">
                RCI &amp; Privacy Ready
              </p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[#526966]">
            Centralized oversight for therapists, patient packages &amp; live consultations.
          </p>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {renderSidebar(collapsed)}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-backdrop-in">
          <div className="h-full animate-drawer-in">{renderSidebar(false)}</div>
          <div
            className="flex-1 bg-[#0D2422]/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
        </div>
      )}
    </>
  );
}
