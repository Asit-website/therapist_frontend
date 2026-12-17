import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Users,
  Package,
  IndianRupee,
  RefreshCw,
  Download,
  CalendarDays,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { StatCard, StatusBadge } from '../components/common/UI';
import { downloadCSV, formatINR } from '../utils/format';
import { getCustomerSessionSummary } from '../utils/customerStats';
import {
  BOOKING_REPORTS_DATA,
  CANCELLATION_BREAKDOWN,
} from '../data/mockData';

function BookingVolumeBarChart({ rows }) {
  const maxVal = Math.max(...rows.map((r) => r.total), 1);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3">
        {rows.map((r) => {
          const completedPct = Math.round((r.completed / maxVal) * 100);
          const upcomingPct = Math.round((r.upcoming / maxVal) * 100);
          const rescheduledPct = Math.round((r.rescheduled / maxVal) * 100);
          const cancelledPct = Math.round((r.cancelled / maxVal) * 100);
          return (
            <div key={r.period} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172721] w-24">{r.period}</span>
                <span className="text-[#62756D]">
                  {r.total} bookings • {formatINR(r.revenue)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#EFF4F1] overflow-hidden flex">
                <div
                  title={`Completed: ${r.completed}`}
                  className="bg-[#0F766E] h-full"
                  style={{ width: `${completedPct}%` }}
                />
                <div
                  title={`Upcoming: ${r.upcoming}`}
                  className="bg-sky-500 h-full"
                  style={{ width: `${upcomingPct}%` }}
                />
                <div
                  title={`Rescheduled: ${r.rescheduled}`}
                  className="bg-indigo-500 h-full"
                  style={{ width: `${rescheduledPct}%` }}
                />
                <div
                  title={`Cancelled: ${r.cancelled}`}
                  className="bg-rose-400 h-full"
                  style={{ width: `${cancelledPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-[#62756D]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" /> Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Upcoming
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Rescheduled
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Cancelled
        </span>
      </div>
    </div>
  );
}

export function ReportsView({
  customers,
  therapists,
  packages,
  appointments,
  transactions,
}) {
  const [reportTab, setReportTab] = useState('bookings'); // 'bookings' | 'customers' | 'packages' | 'revenue' | 'cancellations'
  const [bookingGranularity, setBookingGranularity] = useState('monthly'); // 'daily' | 'monthly' | 'yearly'

  const bookingRows = BOOKING_REPORTS_DATA[bookingGranularity] || [];

  const therapistMap = useMemo(() => {
    const m = {};
    therapists.forEach((t) => {
      m[t.id] = t.name;
    });
    return m;
  }, [therapists]);

  const totalPkgSales = packages.reduce((s, p) => s + p.salesCount, 0);
  const totalPkgRevenue = packages.reduce((s, p) => s + p.salesCount * p.price, 0);

  const paidRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((s, t) => s + t.amount, 0);
  const refundedTotal = transactions
    .filter((t) => t.status === 'Refunded')
    .reduce((s, t) => s + t.amount, 0);

  const exportCurrentReport = () => {
    const dateTag = new Date().toISOString().slice(0, 10);
    if (reportTab === 'bookings') {
      downloadCSV(
        `booking-report-${bookingGranularity}-${dateTag}.csv`,
        ['Period', 'Total', 'Completed', 'Upcoming', 'Rescheduled', 'Cancelled', 'Revenue (INR)'],
        bookingRows.map((r) => [
          r.period,
          r.total,
          r.completed,
          r.upcoming,
          r.rescheduled,
          r.cancelled,
          r.revenue,
        ])
      );
    } else if (reportTab === 'customers') {
      downloadCSV(
        `customer-consultation-report-${dateTag}.csv`,
        [
          'Customer ID',
          'Name',
          'Concern',
          'Assigned Therapist',
          'Active Package',
          'Total Sessions (Completed + Remaining)',
          'Completed Sessions',
          'Remaining Credits',
          'Upcoming Scheduled',
          'Total Spend (INR)',
          'Status',
        ],
        customers.map((c) => {
          const stats = getCustomerSessionSummary(c, appointments);
          return [
            c.id,
            c.name,
            c.primaryConcern,
            therapistMap[c.assignedTherapistId] || 'Unassigned',
            c.activePackage,
            stats.totalWithRemaining,
            stats.lifetimeCompleted,
            stats.remainingCredits,
            stats.upcomingScheduled,
            c.totalSpent,
            c.status,
          ];
        })
      );
    } else if (reportTab === 'packages') {
      downloadCSV(
        `package-sales-report-${dateTag}.csv`,
        ['Package ID', 'Name', 'Sessions', 'Validity (Days)', 'Price (INR)', 'Sales Count', 'Active Subscribers', 'Gross Revenue (INR)', 'Status'],
        packages.map((p) => [
          p.id,
          p.name,
          p.sessionsCount,
          p.validityDays,
          p.price,
          p.salesCount,
          p.activeSubscribers,
          p.salesCount * p.price,
          p.status,
        ])
      );
    } else if (reportTab === 'revenue') {
      downloadCSV(
        `revenue-report-${dateTag}.csv`,
        ['Period', 'Gross Revenue (INR)', 'Platform Commission 15% (INR)', 'Clinician Payout 85% (INR)', 'Sessions'],
        BOOKING_REPORTS_DATA.monthly.map((m) => [
          m.period,
          m.revenue,
          Math.round(m.revenue * 0.15),
          Math.round(m.revenue * 0.85),
          m.total,
        ])
      );
    } else {
      downloadCSV(
        `cancellation-rescheduling-report-${dateTag}.csv`,
        ['Reason', 'Cancellations', 'Reschedules', 'Policy Applied'],
        CANCELLATION_BREAKDOWN.map((c) => [
          c.reason,
          c.cancellations,
          c.reschedules,
          c.policyImpact,
        ])
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Analytics KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="YTD Total Bookings"
          value="2,810"
          trend="+20.1%"
          subtitle="vs 2025 full year"
          icon={CalendarDays}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Session Completion Rate"
          value="94.8%"
          trend="2,540 completed"
          subtitle="across all modalities"
          icon={CheckCircle2}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
        <StatCard
          title="Package Sales Revenue"
          value={formatINR(totalPkgRevenue)}
          trend={`${totalPkgSales} sold`}
          subtitle="bundle revenue share"
          icon={Package}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Cancel & Reschedule Rate"
          value="6.6%"
          trend="186 cancelled"
          trendUp={false}
          subtitle="128 rescheduled slots"
          icon={XCircle}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Report Tabs + Export CSV */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'bookings', label: 'Daily / Monthly / Yearly Bookings', icon: BarChart3 },
            { id: 'customers', label: 'Customer Consultations', icon: Users },
            { id: 'packages', label: 'Package Sales', icon: Package },
            { id: 'revenue', label: 'Revenue Reports', icon: IndianRupee },
            { id: 'cancellations', label: 'Cancellations & Reschedules', icon: RefreshCw },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setReportTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  reportTab === tab.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={exportCurrentReport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold cursor-pointer self-start xl:self-auto"
        >
          <Download className="w-3.5 h-3.5" /> Export Report CSV
        </button>
      </div>

      {/* REPORT 1: Daily, Monthly & Yearly Booking Reports */}
      {reportTab === 'bookings' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-[#172721]">
                  Booking Volume & Outcome Report ({bookingGranularity.toUpperCase()})
                </h4>
                <p className="text-xs text-[#62756D]">
                  Switch between daily, monthly, and yearly booking performance
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-[#F2F6F4] border border-[#E2EAE5]">
                {['daily', 'monthly', 'yearly'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setBookingGranularity(g)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      bookingGranularity === g
                        ? 'bg-white text-[#172721] shadow-xs'
                        : 'text-[#62756D]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <BookingVolumeBarChart rows={bookingRows} />
          </div>

          <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                    <th className="py-3.5 px-5">Period</th>
                    <th className="py-3.5 px-4">Total Bookings</th>
                    <th className="py-3.5 px-4">Completed</th>
                    <th className="py-3.5 px-4">Upcoming</th>
                    <th className="py-3.5 px-4">Rescheduled</th>
                    <th className="py-3.5 px-4">Cancelled</th>
                    <th className="py-3.5 px-5 text-right">Booking Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0] text-sm">
                  {bookingRows.map((r) => (
                    <tr key={r.period} className="hover:bg-[#FAFDFB]">
                      <td className="py-3.5 px-5 font-semibold text-[#172721]">
                        {r.period}
                      </td>
                      <td className="py-3.5 px-4 font-bold">{r.total}</td>
                      <td className="py-3.5 px-4 text-emerald-700 font-semibold">
                        {r.completed}
                      </td>
                      <td className="py-3.5 px-4 text-sky-700">{r.upcoming}</td>
                      <td className="py-3.5 px-4 text-indigo-700">
                        {r.rescheduled}
                      </td>
                      <td className="py-3.5 px-4 text-rose-600">{r.cancelled}</td>
                      <td className="py-3.5 px-5 text-right font-bold text-[#0F766E]">
                        {formatINR(r.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REPORT 2: Customer-wise Consultation Reports */}
      {reportTab === 'customers' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5ECE8]">
            <h4 className="text-base font-bold text-[#172721]">
              Customer-wise Consultation Report
            </h4>
            <p className="text-xs text-[#62756D]">
              Completed sessions, remaining package credits, upcoming bookings & wellness progress per customer
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Therapist</th>
                  <th className="py-3.5 px-4">Active Package & Quota</th>
                  <th className="py-3.5 px-4">Completed</th>
                  <th className="py-3.5 px-4">Remaining</th>
                  <th className="py-3.5 px-4">Latest Wellness Score</th>
                  <th className="py-3.5 px-4">Total Spend</th>
                  <th className="py-3.5 px-5 text-right">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {customers.map((c) => {
                  const latestRep = c.consultationReports?.[0];
                  const stats = getCustomerSessionSummary(c, appointments);
                  return (
                    <tr key={c.id} className="hover:bg-[#FAFDFB]">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#172721]">{c.name}</p>
                        <p className="text-xs text-[#62756D]">
                          {c.id} • {c.primaryConcern}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs font-medium text-[#172721]">
                        {therapistMap[c.assignedTherapistId] || 'Unassigned'}
                      </td>
                      <td className="py-4 px-4 text-xs max-w-[220px]">
                        <p className="font-semibold text-[#172721] truncate">
                          {c.activePackage}
                        </p>
                        {stats.hasActivePackage ? (
                          <div className="mt-1.5 space-y-1">
                            <p className="text-[11px] text-[#0F766E] font-medium">
                              {stats.activePackageCompleted} / {stats.activePackageTotal}{' '}
                              done ({stats.activeCompletionPct}%)
                            </p>
                            <div className="h-1.5 rounded-full bg-[#EAF1ED] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0F766E]"
                                style={{ width: `${stats.activeCompletionPct}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#62756D] mt-0.5">
                            No active bundle ({stats.totalWithRemaining} total)
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                          {stats.lifetimeCompleted} Done
                        </span>
                        {stats.upcomingScheduled > 0 && (
                          <p className="text-[11px] text-sky-700 font-medium mt-1">
                            {stats.upcomingScheduled} upcoming
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ${
                            stats.remainingCredits > 0
                              ? 'bg-[#EFF6F3] text-[#0F766E] border-[#CBE3D8]'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {stats.remainingCredits} Left
                        </span>
                        <p className="text-[11px] text-[#62756D] mt-1">
                          of {stats.totalWithRemaining} total
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs">
                        {latestRep ? (
                          <span className="px-2.5 py-1 rounded-lg bg-[#EEF0FA] text-[#454880] font-semibold">
                            {latestRep.wellnessScore}
                          </span>
                        ) : (
                          <span className="text-[#899B93]">Pending intake</span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#0F766E]">
                        {formatINR(c.totalSpent)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <StatusBadge status={c.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT 3: Package Sales Reports */}
      {reportTab === 'packages' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-5">
          <div>
            <h4 className="text-base font-bold text-[#172721]">
              Package Sales & Conversion Report
            </h4>
            <p className="text-xs text-[#62756D]">
              Units sold, active subscribers, and revenue contribution per therapy package
            </p>
          </div>
          <div className="space-y-4">
            {packages.map((pkg) => {
              const rev = pkg.salesCount * pkg.price;
              const share =
                totalPkgSales > 0
                  ? Math.round((pkg.salesCount / totalPkgSales) * 100)
                  : 0;
              return (
                <div
                  key={pkg.id}
                  className="p-4 rounded-2xl border border-[#E5ECE8] bg-[#FAFDFB] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#172721]">{pkg.name}</span>
                      <span className="ml-2 text-xs text-[#62756D]">
                        ({pkg.sessionsCount} sessions • {pkg.validityDays}d •{' '}
                        {formatINR(pkg.price)})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-[#62756D]">
                        {pkg.salesCount} sold ({share}%)
                      </span>
                      <span className="text-sm font-bold text-[#0F766E]">
                        {formatINR(rev)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E8EFEA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F766E]"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* REPORT 4: Revenue Reports */}
      {reportTab === 'revenue' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#62756D]">
                6-Month Gross Revenue
              </p>
              <p className="text-2xl font-bold text-[#172721] mt-2">
                {formatINR(
                  BOOKING_REPORTS_DATA.monthly.reduce((s, m) => s + m.revenue, 0) +
                    paidRevenue
                )}
              </p>
              <p className="text-xs text-[#0F766E] mt-1">
                Includes package & single session collections
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#62756D]">
                Platform Net Commission (15%)
              </p>
              <p className="text-2xl font-bold text-[#0F766E] mt-2">
                {formatINR(
                  Math.round(
                    (BOOKING_REPORTS_DATA.monthly.reduce(
                      (s, m) => s + m.revenue,
                      0
                    ) +
                      paidRevenue) *
                      0.15
                  )
                )}
              </p>
              <p className="text-xs text-[#62756D] mt-1">
                85% allocated to therapist payouts
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#62756D]">
                Refunds Deducted
              </p>
              <p className="text-2xl font-bold text-rose-600 mt-2">
                {formatINR(refundedTotal)}
              </p>
              <p className="text-xs text-[#62756D] mt-1">
                Policy-verified customer refunds
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                    <th className="py-3.5 px-5">Month</th>
                    <th className="py-3.5 px-4">Sessions</th>
                    <th className="py-3.5 px-4">Gross Revenue</th>
                    <th className="py-3.5 px-4">Platform Share (15%)</th>
                    <th className="py-3.5 px-5 text-right">Therapist Payouts (85%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0] text-sm">
                  {BOOKING_REPORTS_DATA.monthly.map((m) => (
                    <tr key={m.period} className="hover:bg-[#FAFDFB]">
                      <td className="py-3.5 px-5 font-semibold text-[#172721]">
                        {m.period}
                      </td>
                      <td className="py-3.5 px-4">{m.total}</td>
                      <td className="py-3.5 px-4 font-bold text-[#172721]">
                        {formatINR(m.revenue)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#0F766E]">
                        {formatINR(Math.round(m.revenue * 0.15))}
                      </td>
                      <td className="py-3.5 px-5 text-right text-[#4A5D55]">
                        {formatINR(Math.round(m.revenue * 0.85))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REPORT 5: Cancellation & Rescheduling Reports */}
      {reportTab === 'cancellations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
            <h4 className="text-base font-bold text-[#172721]">
              Cancellation & Reschedule Root Causes
            </h4>
            <div className="space-y-3">
              {CANCELLATION_BREAKDOWN.map((item) => (
                <div
                  key={item.reason}
                  className="p-4 rounded-xl border border-[#E5ECE8] bg-[#FAFDFB] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#172721]">
                      {item.reason}
                    </p>
                    <p className="text-xs text-[#0F766E] mt-0.5">
                      Policy: {item.policyImpact}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-bold text-rose-600">
                      {item.cancellations} cancelled
                    </p>
                    <p className="font-semibold text-indigo-600 mt-0.5">
                      {item.reschedules} rescheduled
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
            <h4 className="text-base font-bold text-[#172721]">
              Recent Cancelled & Rescheduled Bookings
            </h4>
            <div className="space-y-3">
              {appointments
                .filter(
                  (a) =>
                    a.status === 'Cancelled' ||
                    a.status === 'Rescheduled' ||
                    Boolean(a.rescheduledFrom)
                )
                .map((apt) => (
                  <div
                    key={apt.id}
                    className="p-4 rounded-xl border border-[#E5ECE8] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#172721]">
                        {apt.customerName} • {apt.id}
                      </p>
                      <p className="text-xs text-[#62756D] mt-0.5">
                        {apt.therapistName} • {apt.date} {apt.time}
                      </p>
                      <p className="text-xs text-[#344A41] mt-1">
                        {apt.cancellationReason ||
                          `Moved from ${apt.rescheduledFrom} (${apt.rescheduleReason})`}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
