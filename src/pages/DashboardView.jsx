import React, { useState } from 'react';
import {
  Users,
  Stethoscope,
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  IndianRupee,
  ArrowUpRight,
  Video,
  Phone,
  MessageSquare,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import { Avatar, StatCard, StatusBadge } from '../components/common/UI';
import { formatINR } from '../utils/format';
import {
  REVENUE_TREND_MONTHLY,
  REVENUE_TREND_WEEKLY,
  SPECIALIZATION_DEMAND,
} from '../data/mockData';

function RevenueChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 620;
  const height = 220;
  const padX = 38;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxRev = Math.max(...data.map((d) => d.revenue)) * 1.12;
  const points = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * innerW;
    const y = padY + innerH - (d.revenue / maxRev) * innerH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padY + innerH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
        <defs>
          <linearGradient id="sageGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0F766E" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0.25, 0.5, 0.75, 1].map((step) => {
          const y = padY + innerH - step * innerH;
          return (
            <g key={step}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#E8EFEA"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7B8E86] text-[10px]"
              >
                {Math.round((maxRev * step) / 1000)}k
              </text>
            </g>
          );
        })}

        {/* Area & Line */}
        <path d={areaPath} fill="url(#sageGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#0F766E"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points & Labels */}
        {points.map((p, i) => {
          const active = hoveredIdx === i;
          return (
            <g
              key={p.label}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {active && (
                <line
                  x1={p.x}
                  y1={padY}
                  x2={p.x}
                  y2={padY + innerH}
                  stroke="#9EC4B4"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? 6 : 4}
                fill={active ? '#17332A' : '#FFFFFF'}
                stroke="#0F766E"
                strokeWidth="2.5"
              />
              <text
                x={p.x}
                y={height - 4}
                textAnchor="middle"
                className={`text-[11px] ${
                  active ? 'fill-[#172721] font-semibold' : 'fill-[#6D8078]'
                }`}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div className="mt-2 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#F4F8F6] border border-[#DCE8E1] text-xs">
          <span className="font-semibold text-[#172721]">
            {points[hoveredIdx].label} Performance
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[#0F766E] font-bold">
              {formatINR(points[hoveredIdx].revenue)}
            </span>
            <span className="text-[#62756D]">
              {points[hoveredIdx].sessions} sessions
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

const MODE_ICON = {
  Video: Video,
  Audio: Phone,
  Chat: MessageSquare,
};

export function DashboardView({
  therapists,
  customers,
  appointments,
  packages,
  transactions,
  onNavigate,
  onApproveTherapist,
  onRejectTherapist,
}) {
  const [trendMode, setTrendMode] = useState('monthly');

  const approvedTherapists = therapists.filter((t) => t.status === 'approved');
  const pendingTherapists = therapists.filter((t) => t.status === 'pending');

  // Aggregate baseline platform metrics + live interactive items
  const totalCustomersCount = 1476 + customers.length;
  const totalTherapistsCount = 62 + approvedTherapists.length;
  const completedCount =
    3417 + appointments.filter((a) => a.status === 'Completed').length;
  const cancelledCount =
    185 + appointments.filter((a) => a.status === 'Cancelled').length;
  const upcomingCount =
    80 +
    appointments.filter(
      (a) => a.status === 'Upcoming' || a.status === 'Live Now'
    ).length;
  const totalAppointmentsCount = completedCount + cancelledCount + upcomingCount;
  const totalPackageSales = packages.reduce((acc, p) => acc + p.salesCount, 0);

  const paidRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyRevenue = 313200 + paidRevenue;
  const totalRevenue = 1815600 + paidRevenue;
  const completionRate = Math.round(
    (completedCount / (completedCount + cancelledCount)) * 100
  );

  const upcomingQueue = appointments.filter(
    (a) => a.status === 'Live Now' || a.status === 'Upcoming'
  );

  return (
    <div className="space-y-6">
      {/* Calm Clinical Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F766E] via-[#128278] to-[#1D9488] text-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#D2F5EE] text-xs font-medium mb-2.5">
            <Sparkles className="w-3.5 h-3.5" />
            Platform Health: Optimal • 99.9% Video Uptime
          </div>
          <h3 className="font-display text-2xl font-bold tracking-tight">
            Care Operations at a Glance
          </h3>
          <p className="text-sm text-[#DAF2ED] mt-1 max-w-2xl">
            Monitor therapist verifications, client care packages, live consultations,
            and revenue performance from one unified workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('therapists')}
            className="px-4 py-2.5 rounded-xl bg-white text-[#0F766E] text-xs sm:text-sm font-semibold hover:bg-[#EDF7F5] transition-colors cursor-pointer"
          >
            Review Therapists ({pendingTherapists.length} Pending)
          </button>
          <button
            onClick={() => onNavigate('appointments')}
            className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/25 transition-colors cursor-pointer"
          >
            Live Sessions
          </button>
        </div>
      </div>

      {/* Primary SOW Dashboard KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Registered Customers"
          value={totalCustomersCount.toLocaleString('en-IN')}
          trend="+14.2%"
          subtitle="vs last month"
          icon={Users}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
          onClick={() => onNavigate('customers')}
        />
        <StatCard
          title="Registered Therapists"
          value={totalTherapistsCount}
          trend={`${pendingTherapists.length} pending`}
          trendUp={pendingTherapists.length === 0}
          subtitle="verified clinicians"
          icon={Stethoscope}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
          onClick={() => onNavigate('therapists')}
        />
        <StatCard
          title="Total Appointments"
          value={totalAppointmentsCount.toLocaleString('en-IN')}
          trend={`${upcomingCount} upcoming`}
          subtitle={`${completedCount} completed`}
          icon={CalendarCheck}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
          onClick={() => onNavigate('appointments')}
        />
        <StatCard
          title="Total Revenue (All-Time)"
          value={formatINR(totalRevenue)}
          trend={`${formatINR(monthlyRevenue)} Dec`}
          subtitle="net gateway settled"
          icon={IndianRupee}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
          onClick={() => onNavigate('payments')}
        />
      </div>

      {/* Secondary SOW Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('appointments')}
          className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex items-center gap-4 cursor-pointer hover:border-[#B9D3C7] transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#62756D]">Upcoming Consultations</p>
            <p className="text-xl font-bold text-[#172721] mt-0.5">{upcomingCount}</p>
            <p className="text-[11px] text-sky-700 font-medium">Next 7 days scheduled</p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('appointments')}
          className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex items-center gap-4 cursor-pointer hover:border-[#B9D3C7] transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#62756D]">Completed Sessions</p>
            <p className="text-xl font-bold text-[#172721] mt-0.5">
              {completedCount.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-emerald-700 font-medium">
              {completionRate}% completion rate
            </p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('appointments')}
          className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex items-center gap-4 cursor-pointer hover:border-[#B9D3C7] transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#62756D]">Cancelled Sessions</p>
            <p className="text-xl font-bold text-[#172721] mt-0.5">{cancelledCount}</p>
            <p className="text-[11px] text-rose-600 font-medium">
              {100 - completionRate}% cancellation rate
            </p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('packages')}
          className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex items-center gap-4 cursor-pointer hover:border-[#B9D3C7] transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#62756D]">Total Package Sales</p>
            <p className="text-xl font-bold text-[#172721] mt-0.5">{totalPackageSales}</p>
            <p className="text-[11px] text-violet-700 font-medium">
              {packages.filter((p) => p.status === 'Active').length} active plans
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue & Session Volume Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Revenue & Consultation Growth
              </h4>
              <p className="text-xs text-[#62756D]">
                Hover points to inspect consultation volume and collections
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#F2F6F4] border border-[#E2EAE5]">
              {['monthly', 'weekly'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setTrendMode(mode)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    trendMode === mode
                      ? 'bg-white text-[#172721] shadow-xs'
                      : 'text-[#62756D] hover:text-[#172721]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <RevenueChart
            data={trendMode === 'monthly' ? REVENUE_TREND_MONTHLY : REVENUE_TREND_WEEKLY}
          />
        </div>

        {/* Specializations Demand */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-base font-bold text-[#172721]">
                Top Clinical Specializations
              </h4>
              <span className="text-xs font-medium text-[#0F766E]">By sessions</span>
            </div>
            <p className="text-xs text-[#62756D] mb-5">
              Client demand distribution across therapy domains
            </p>

            <div className="space-y-4">
              {SPECIALIZATION_DEMAND.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#233830]">{item.name}</span>
                    <span className="text-[#62756D]">
                      {item.sessions} ({item.share}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFF4F1] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.share}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EDF2EF] flex items-center justify-between text-xs">
            <span className="text-[#62756D]">Avg. Client Satisfaction</span>
            <span className="font-bold text-[#0F766E]">4.86 / 5.0 ★</span>
          </div>
        </div>
      </div>

      {/* Bottom Operational Split: Pending Approvals + Today's Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Therapist Registrations */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Pending Therapist Verifications
              </h4>
              <p className="text-xs text-[#62756D]">
                Approve or reject onboarding requests after license verification
              </p>
            </div>
            <button
              onClick={() => onNavigate('therapists')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Manage all <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingTherapists.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-[#F8FAF9] border border-dashed border-[#DCE6E0]">
              <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#172721]">
                All Applications Reviewed
              </p>
              <p className="text-xs text-[#62756D] mt-0.5">
                No pending therapist registrations right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTherapists.map((th) => (
                <div
                  key={th.id}
                  className="p-3.5 rounded-xl border border-[#E5ECE8] bg-[#FAFDFB] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={th.name} src={th.avatarUrl} color={th.avatarColor} />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[#172721]">{th.name}</p>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#EBF2EE] text-[#0F766E] font-medium">
                          {th.licenseNumber}
                        </span>
                      </div>
                      <p className="text-xs text-[#62756D] mt-0.5">
                        {th.qualifications[0]} • {th.experienceYears} yrs exp
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => onApproveTherapist(th.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => onRejectTherapist(th.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live & Upcoming Consultations */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Live & Upcoming Consultations
              </h4>
              <p className="text-xs text-[#62756D]">
                Real-time session queue across video, audio & chat
              </p>
            </div>
            <button
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              View schedule <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingQueue.slice(0, 4).map((apt) => {
              const ModeIcon = MODE_ICON[apt.mode] || Video;
              return (
                <div
                  key={apt.id}
                  className="p-3.5 rounded-xl border border-[#E5ECE8] hover:border-[#C5D8CE] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#EFF6F2] text-[#0F766E] flex items-center justify-center shrink-0">
                      <ModeIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#172721] truncate">
                        {apt.customerName}{' '}
                        <span className="font-normal text-[#62756D]">with</span>{' '}
                        {apt.therapistName}
                      </p>
                      <p className="text-xs text-[#62756D] truncate">
                        {apt.date} • {apt.time} • {apt.topic}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
