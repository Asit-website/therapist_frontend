import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Ban,
  BarChart3,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Globe,
  IndianRupee,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Unlock,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Avatar,
  Modal,
  PhotoUploadField,
  StatCard,
  StatusBadge,
} from '../components/common/UI';
import { downloadCSV, downloadTextFile, formatINR } from '../utils/format';
import {
  formatMinutesToTime,
  getDayKeyFromDate,
  getTherapistSlotsForDate,
  parseTimeToMinutes,
} from '../utils/schedule';
import { getAppointmentMeetLink } from '../utils/meet';
import { GoogleMeetActions } from '../components/common/GoogleMeetLink';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SPECIALIZATION_SUGGESTIONS = [
  'Anxiety & Panic',
  'Depression & Mood',
  'Workplace Burnout',
  'Couples & Relationship',
  'Family Therapy',
  'Trauma & PTSD',
  'Sleep & Mindfulness',
  'OCD & Phobias',
  'Adolescent & Youth',
  'Grief & Loss',
];

const LANGUAGE_OPTIONS = [
  'English',
  'Hindi',
  'Marathi',
  'Malayalam',
  'Bengali',
  'Tamil',
  'Telugu',
  'Gujarati',
  'Punjabi',
];

const TIME_PICKER_OPTIONS = (() => {
  const opts = [];
  for (let mins = 420; mins <= 1320; mins += 30) {
    opts.push(formatMinutesToTime(mins));
  }
  return opts;
})();

const SPECIFIC_TIME_PRESETS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '07:00 PM',
];

/* =========================================================
   4.0 & 4.F THERAPIST DASHBOARD OVERVIEW
   ========================================================= */
export function TherapistDashboard({
  therapist,
  appointments,
  customers = [],
  payouts = [],
  onNavigate,
  onOpenClientHistory,
  onJoinConsultation,
  onNotify,
  onUpdateAvailabilityStatus,
  onUpdateAppointmentStatus,
}) {
  const myAppointments = useMemo(
    () => appointments.filter((a) => a.therapistId === therapist.id),
    [appointments, therapist.id]
  );

  const upcomingCount = myAppointments.filter(
    (a) =>
      a.status === 'Upcoming' ||
      a.status === 'Live Now' ||
      a.status === 'Rescheduled' ||
      a.status === 'Requested'
  ).length;
  const completedCount = myAppointments.filter(
    (a) => a.status === 'Completed'
  ).length;
  const cancelledCount = myAppointments.filter(
    (a) => a.status === 'Cancelled'
  ).length;

  const totalAppointmentsMetric =
    (therapist.stats?.totalSessions || 0) +
    myAppointments.filter((a) => a.status !== 'Completed').length;
  const totalCompletedMetric =
    (therapist.stats?.completedSessions || 0) + completedCount;
  const totalCancelledMetric =
    (therapist.stats?.cancelledSessions || 0) + cancelledCount;

  const myPayouts = useMemo(
    () => payouts.filter((p) => p.therapistId === therapist.id),
    [payouts, therapist.id]
  );
  const grossEarnings =
    therapist.stats?.revenueGenerated ||
    completedCount * (therapist.sessionFee || 1599);
  const netEarnings = Math.round(grossEarnings * 0.85);
  const nextPayout =
    myPayouts.find((p) => p.status !== 'Settled') || myPayouts[0] || null;

  const assignedClients = useMemo(() => {
    const clientIds = new Set(myAppointments.map((a) => a.customerId));
    return customers
      .filter(
        (c) => c.assignedTherapistId === therapist.id || clientIds.has(c.id)
      )
      .map((c) => {
        const cApts = myAppointments.filter((a) => a.customerId === c.id);
        return {
          ...c,
          mySessionCount: cApts.length,
          myCompletedCount: cApts.filter((a) => a.status === 'Completed')
            .length,
          reportsCount: c.consultationReports?.length || 0,
        };
      });
  }, [customers, myAppointments, therapist.id]);

  const todaySchedule = useMemo(
    () => getTherapistSlotsForDate(therapist, '2026-12-11', appointments),
    [therapist, appointments]
  );

  const weeklyVacantCount = useMemo(() => {
    const sampleDates = [
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
    ];
    return sampleDates.reduce((sum, dt) => {
      const info = getTherapistSlotsForDate(therapist, dt, appointments);
      return sum + info.slots.filter((s) => !s.occupied).length;
    }, 0);
  }, [therapist, appointments]);

  const queueAppointments = myAppointments
    .filter(
      (a) =>
        a.status === 'Live Now' ||
        a.status === 'Upcoming' ||
        a.status === 'Rescheduled'
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const nextSession = queueAppointments[0] || null;

  return (
    <div className="space-y-6">
      {/* Clinician Welcome Hero Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#134E4A] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-sm">
        <div className="flex items-start sm:items-center gap-4">
          <Avatar
            name={therapist.name}
            src={therapist.avatarUrl}
            color={therapist.avatarColor}
            size="lg"
          />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
                {therapist.licenseNumber || 'Licensed Clinician'}
              </span>
              <StatusBadge status={therapist.availabilityStatus} />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold">
              Welcome back, {therapist.name}
            </h3>
            <p className="text-xs sm:text-sm text-[#D7F2EC] max-w-2xl">
              {(therapist.qualifications || []).slice(0, 2).join(' • ')} •{' '}
              {therapist.slotIntervalMins || 60}-min slots •{' '}
              {formatINR(therapist.sessionFee)} / session
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={therapist.availabilityStatus}
            onChange={(e) => onUpdateAvailabilityStatus(e.target.value)}
            aria-label="Live Availability Status"
            className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/20 border border-white/25 text-xs font-semibold text-white cursor-pointer focus:outline-none"
          >
            <option value="Available" className="text-[#162A28]">
              Status: Available
            </option>
            <option value="In Session" className="text-[#162A28]">
              Status: In Session
            </option>
            <option value="On Leave" className="text-[#162A28]">
              Status: On Leave
            </option>
          </select>
          <button
            onClick={() => onNavigate('availability')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#0F766E] hover:bg-[#EDF7F5] text-xs font-bold cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" /> Manage Availability
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" /> Reports &amp; Earnings
          </button>
        </div>
      </div>

      {/* KPI Strip: Total, Upcoming, Completed, Cancelled */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Appointments"
          value={totalAppointmentsMetric}
          subtitle={`${weeklyVacantCount} open slots available next 7d`}
          icon={CalendarDays}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Upcoming Sessions"
          value={upcomingCount}
          subtitle={
            nextSession
              ? `Next: ${nextSession.date} • ${nextSession.time}`
              : 'No pending consultations'
          }
          icon={CalendarCheck}
          accentClass="bg-sky-50 text-sky-700"
        />
        <StatCard
          title="Completed Sessions"
          value={totalCompletedMetric}
          subtitle={`${therapist.stats?.completionRate || 96}% completion rate`}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          title="Cancelled Sessions"
          value={totalCancelledMetric}
          subtitle={`Rating: ${therapist.rating || 4.9} ★ (${therapist.reviewsCount || 0} reviews)`}
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Consultation Queue */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Consultation Queue
              </h4>
              <p className="text-xs text-[#5E7471]">
                Live &amp; upcoming client sessions assigned to you
              </p>
            </div>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {queueAppointments.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-[#D8E7E4] rounded-xl text-xs text-[#5E7471]">
              No upcoming sessions queued right now. Open more slots in Availability.
            </div>
          ) : (
            <div className="space-y-3">
              {queueAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="p-3.5 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#162A28]">
                        {apt.customerName}
                      </span>
                      <StatusBadge status={apt.status} />
                      <span className="px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] text-[10px] font-semibold">
                        {apt.mode}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E7471]">
                      {apt.date} at <strong className="text-[#162A28]">{apt.time}</strong> •{' '}
                      {apt.topic}
                    </p>
                    <p className="text-[11px] font-mono text-[#0F766E] mt-0.5 truncate">
                      {getAppointmentMeetLink(apt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(apt.status === 'Upcoming' ||
                      apt.status === 'Rescheduled') && (
                      <GoogleMeetActions
                        appointment={apt}
                        label="Start Google Meet"
                        variant="primary"
                        compact
                        showUrl={false}
                        onLaunch={(a) => onJoinConsultation?.(a)}
                        onCopied={(msg) => onNotify?.(msg)}
                      />
                    )}
                    {apt.status === 'Live Now' && (
                      <>
                        <GoogleMeetActions
                          appointment={apt}
                          label="Join Google Meet"
                          variant="primary"
                          compact
                          showUrl={false}
                          onLaunch={(a) => onJoinConsultation?.(a)}
                          onCopied={(msg) => onNotify?.(msg)}
                        />
                        <button
                          onClick={() =>
                            onUpdateAppointmentStatus(apt.id, 'Completed')
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today Slots & Weekly Overview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Today&apos;s Slots (Dec 11 • {todaySchedule.dayKey})
              </h4>
              <p className="text-xs text-[#5E7471]">
                {todaySchedule.slots.filter((s) => s.booking).length} booked •{' '}
                {todaySchedule.slots.filter((s) => !s.occupied).length} vacant
              </p>
            </div>
            <button
              onClick={() => onNavigate('availability')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Calendar →
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {todaySchedule.slots.length === 0 ? (
              <p className="text-xs text-[#5E7471]">No hours active today.</p>
            ) : (
              todaySchedule.slots.map((s) => (
                <span
                  key={s.slot}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${
                    s.booking
                      ? 'bg-[#EEF0FA] text-[#454880] border-[#D5D8EE]'
                      : s.blocked
                      ? 'bg-rose-50 text-rose-600 border-rose-200 line-through'
                      : 'bg-[#E6F4F1] text-[#0F766E] border-[#CBE5DF]'
                  }`}
                >
                  {s.slot}{' '}
                  {s.booking
                    ? `• ${s.booking.customerName.split(' ')[0]}`
                    : s.blocked
                    ? '• Blocked'
                    : ''}
                </span>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[#E6EFEA] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5E7471]">
              Active Consultation Days
            </p>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEK_DAYS.map((day) => {
                const active = (therapist.weeklyAvailability?.[day] || []).length > 0;
                return (
                  <div
                    key={day}
                    className={`py-2 rounded-xl text-[11px] font-bold border ${
                      active
                        ? 'bg-[#E6F4F1] text-[#0F766E] border-[#C5E3DC]'
                        : 'bg-[#F8FAF9] text-[#9EB2AE] border-[#E8EFED]'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Row 2: Customer-Wise Consultation Summary + Earnings & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Customer-Wise Consultation History
              </h4>
              <p className="text-xs text-[#5E7471]">
                Recent client engagement, completed sessions &amp; notes maintained
              </p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Full Report →
            </button>
          </div>

          {assignedClients.length === 0 ? (
            <p className="text-xs text-[#5E7471] py-6 text-center border border-dashed border-[#D8E7E4] rounded-xl">
              No assigned customers recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {assignedClients.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={c.name}
                      src={c.avatarUrl}
                      color="#0F766E"
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#162A28] truncate">
                        {c.name}{' '}
                        <span className="font-normal text-[#5E7471]">
                          • {c.primaryConcern}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#5E7471]">
                        {c.myCompletedCount} completed • {c.reportsCount} clinical
                        reports • Last: {c.lastSessionDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenClientHistory?.(c.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    Open History →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Earnings &amp; Practice Statistics
              </h4>
              <p className="text-xs text-[#5E7471]">
                Consultation revenue &amp; settlement cycle summary
              </p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Earnings Report →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F2F9F7] border border-[#D4E6E2]">
              <span className="text-[11px] text-[#5E7471] block">
                Gross Consultation Value
              </span>
              <span className="text-lg font-bold text-[#162A28]">
                {formatINR(grossEarnings)}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#E6F4F1] border border-[#BFE2DA]">
              <span className="text-[11px] text-[#0F766E] block">
                Net Clinician Share (85%)
              </span>
              <span className="text-lg font-bold text-[#0F766E]">
                {formatINR(netEarnings)}
              </span>
            </div>
          </div>

          {nextPayout ? (
            <div className="p-3.5 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#162A28]">
                  Current Payout Cycle ({nextPayout.cycle})
                </span>
                <StatusBadge status={nextPayout.status} />
              </div>
              <p className="text-[#5E7471]">
                {nextPayout.sessionsCount} sessions • Net Payable:{' '}
                <strong className="text-[#0F766E]">
                  {formatINR(nextPayout.netPayable)}
                </strong>{' '}
                via {nextPayout.payoutMethod}
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#5E7471]">
              Payouts are settled bi-weekly based on completed consultations.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   4.B AVAILABILITY & CALENDAR MANAGEMENT
   ========================================================= */
export function TherapistAvailability({
  therapist,
  appointments,
  onUpdateAvailability,
  onNotify,
}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-12');
  const [slotFilter, setSlotFilter] = useState('All'); // All | Vacant | Booked | Blocked
  const [activeDayTab, setActiveDayTab] = useState('Mon');
  const [shiftStart, setShiftStart] = useState('09:00 AM');
  const [shiftEnd, setShiftEnd] = useState('01:00 PM');
  const [specificTime, setSpecificTime] = useState('10:00 AM');
  const [specificScope, setSpecificScope] = useState('date'); // date | weekday

  const intervalMins = therapist.slotIntervalMins || 60;
  const blockedDates = therapist.blockedDates || [];
  const blockedSlots = therapist.blockedSlots || {};
  const customSlots = therapist.customSlots || {};
  const weeklyCustomSlots = therapist.weeklyCustomSlots || {};
  const weeklyAvailability = therapist.weeklyAvailability || {};

  const calendarDays = useMemo(() => {
    const year = 2026;
    const monthIndex = 11; // December
    const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `2026-12-${String(d).padStart(2, '0')}`;
      const info = getTherapistSlotsForDate(therapist, dateStr, appointments);
      const bookedCount = info.slots.filter((s) => Boolean(s.booking)).length;
      const vacantCount = info.slots.filter((s) => !s.occupied).length;
      cells.push({
        day: d,
        dateStr,
        isBlockedDate: info.isBlockedDate,
        bookedCount,
        vacantCount,
        past: d < 11,
      });
    }
    return cells;
  }, [therapist, appointments]);

  const selectedDayInfo = useMemo(
    () => getTherapistSlotsForDate(therapist, selectedDate, appointments),
    [therapist, selectedDate, appointments]
  );

  const filteredSelectedSlots = useMemo(() => {
    return selectedDayInfo.slots.filter((s) => {
      if (slotFilter === 'Booked') return Boolean(s.booking);
      if (slotFilter === 'Blocked') return s.blocked;
      if (slotFilter === 'Vacant') return !s.occupied;
      return true;
    });
  }, [selectedDayInfo, slotFilter]);

  const handleIntervalChange = (mins) => {
    onUpdateAvailability({ slotIntervalMins: mins });
    onNotify(`Slot interval updated to ${mins} minutes`);
  };

  const handleToggleDay = (day) => {
    const current = weeklyAvailability[day] || [];
    const nextWeekly = {
      ...weeklyAvailability,
      [day]: current.length > 0 ? [] : ['10:00 AM - 04:00 PM'],
    };
    onUpdateAvailability({ weeklyAvailability: nextWeekly });
    onNotify(
      current.length > 0
        ? `${day} marked as unavailable`
        : `${day} enabled (10:00 AM - 04:00 PM)`
    );
  };

  const handleAddShift = (e) => {
    e.preventDefault();
    const sMins = parseTimeToMinutes(shiftStart);
    const eMins = parseTimeToMinutes(shiftEnd);
    if (sMins == null || eMins == null || eMins <= sMins) {
      onNotify('End time must be after start time', 'warning');
      return;
    }
    const label = `${shiftStart} - ${shiftEnd}`;
    const existing = weeklyAvailability[activeDayTab] || [];
    if (existing.includes(label)) {
      onNotify('This shift range is already added', 'warning');
      return;
    }
    onUpdateAvailability({
      weeklyAvailability: {
        ...weeklyAvailability,
        [activeDayTab]: [...existing, label],
      },
    });
    onNotify(`Added ${label} on ${activeDayTab}`);
  };

  const handleRemoveShift = (day, range) => {
    const existing = weeklyAvailability[day] || [];
    onUpdateAvailability({
      weeklyAvailability: {
        ...weeklyAvailability,
        [day]: existing.filter((r) => r !== range),
      },
    });
    onNotify(`Removed ${range} from ${day}`);
  };

  const handleToggleBlockDate = (dateStr) => {
    const currentlyBlocked = blockedDates.includes(dateStr);
    const nextBlockedDates = currentlyBlocked
      ? blockedDates.filter((d) => d !== dateStr)
      : [...blockedDates, dateStr];
    onUpdateAvailability({ blockedDates: nextBlockedDates });
    onNotify(
      currentlyBlocked
        ? `Unblocked ${dateStr} — slots are open for booking`
        : `Blocked ${dateStr} (existing booked appointments remain protected)`
    );
  };

  const handleToggleBlockSlot = (slot) => {
    if (selectedDayInfo.isBlockedDate) {
      onNotify('Unblock the full date first to manage individual slots', 'warning');
      return;
    }
    const existing = blockedSlots[selectedDate] || [];
    const isBlocked = existing.includes(slot);
    const nextForDate = isBlocked
      ? existing.filter((s) => s !== slot)
      : [...existing, slot];
    onUpdateAvailability({
      blockedSlots: {
        ...blockedSlots,
        [selectedDate]: nextForDate,
      },
    });
    onNotify(
      isBlocked
        ? `Unblocked ${slot} on ${selectedDate}`
        : `Blocked ${slot} on ${selectedDate}`
    );
  };

  const handleAddSpecificSlot = (timeLabel) => {
    if (!timeLabel) return;
    if (specificScope === 'date') {
      const existing = customSlots[selectedDate] || [];
      if (existing.includes(timeLabel)) {
        onNotify(`${timeLabel} is already set on ${selectedDate}`, 'warning');
        return;
      }
      onUpdateAvailability({
        customSlots: {
          ...customSlots,
          [selectedDate]: [...existing, timeLabel],
        },
      });
      onNotify(`Specific slot ${timeLabel} added for ${selectedDate}`);
    } else {
      const dayKey = getDayKeyFromDate(selectedDate);
      const existing = weeklyCustomSlots[dayKey] || [];
      if (existing.includes(timeLabel)) {
        onNotify(`${timeLabel} is already set for every ${dayKey}`, 'warning');
        return;
      }
      onUpdateAvailability({
        weeklyCustomSlots: {
          ...weeklyCustomSlots,
          [dayKey]: [...existing, timeLabel],
        },
      });
      onNotify(`Specific slot ${timeLabel} added for every ${dayKey}`);
    }
  };

  const handleRemoveSpecificSlot = (timeLabel) => {
    const dateList = (customSlots[selectedDate] || []).filter(
      (t) => t !== timeLabel
    );
    const dayKey = getDayKeyFromDate(selectedDate);
    const weekdayList = (weeklyCustomSlots[dayKey] || []).filter(
      (t) => t !== timeLabel
    );
    onUpdateAvailability({
      customSlots: {
        ...customSlots,
        [selectedDate]: dateList,
      },
      weeklyCustomSlots: {
        ...weeklyCustomSlots,
        [dayKey]: weekdayList,
      },
    });
    onNotify(`Removed custom slot ${timeLabel}`);
  };

  const selectedBookedCount = selectedDayInfo.slots.filter((s) =>
    Boolean(s.booking)
  ).length;
  const selectedVacantCount = selectedDayInfo.slots.filter(
    (s) => !s.occupied
  ).length;
  const selectedBlockedCount = selectedDayInfo.slots.filter(
    (s) => s.blocked
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Row: Configurable Slot Interval + Double-Booking Guard Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-[#162A28]">
              Configurable Slot Interval
            </h4>
            <p className="text-xs text-[#5E7471] mt-0.5">
              Automatically generates booking slots from your weekly working hours
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { mins: 30, label: '30 mins' },
              { mins: 45, label: '45 mins' },
              { mins: 60, label: '1 hour (60m)' },
            ].map((opt) => (
              <button
                key={opt.mins}
                type="button"
                onClick={() => handleIntervalChange(opt.mins)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  intervalMins === opt.mins
                    ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                    : 'bg-[#FAFDFC] text-[#4B6360] border-[#DCE8E4] hover:border-[#0F766E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#E6F4F1] rounded-2xl border border-[#C3E4DC] p-5 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#162A28]">
              Double-Booking Prevention Active
            </p>
            <p className="text-xs text-[#3C5853] mt-0.5 leading-relaxed">
              Booked and blocked slots are locked in real time across Client
              Booking, Public Profiles &amp; Admin Scheduling.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Calendar + Selected Date Booked / Vacant / Blocked Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Availability Calendar — December 2026
              </h4>
              <p className="text-xs text-[#5E7471]">
                Click any date to inspect booked &amp; vacant slots or block dates
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#5E7471]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Vacant
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#5B5F97]" /> Booked
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Blocked
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1.5 font-bold text-[#7A9490] text-[11px]">
                {d}
              </div>
            ))}
            {calendarDays.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const isSelected = selectedDate === cell.dateStr;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`p-2 rounded-xl border text-xs flex flex-col items-center justify-between min-h-[66px] transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
                      : cell.isBlockedDate
                      ? 'bg-rose-50/80 text-rose-800 border-rose-200 hover:border-rose-400'
                      : cell.past
                      ? 'bg-[#F8FAF9] text-[#8FA4A0] border-[#EDF2F0]'
                      : 'bg-white hover:bg-[#F1F9F7] text-[#162A28] border-[#E2ECE9]'
                  }`}
                >
                  <span className="font-bold">{cell.day}</span>
                  <div className="flex flex-col items-center gap-0.5 mt-1">
                    {cell.isBlockedDate ? (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        Blocked
                      </span>
                    ) : (
                      <>
                        {cell.vacantCount > 0 && (
                          <span
                            className={`text-[10px] font-semibold ${
                              isSelected ? 'text-[#CCFBF1]' : 'text-emerald-700'
                            }`}
                          >
                            {cell.vacantCount} open
                          </span>
                        )}
                        {cell.bookedCount > 0 && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EEF0FA] text-[#5B5F97]'
                            }`}
                          >
                            {cell.bookedCount} bkd
                          </span>
                        )}
                        {cell.vacantCount === 0 && cell.bookedCount === 0 && (
                          <span className="text-[9px] opacity-55">Off</span>
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Date Slots Inspector & Block/Unblock Controls */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E6EFEA]">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                {selectedDate} ({selectedDayInfo.dayKey})
              </h4>
              <p className="text-xs text-[#5E7471] mt-0.5">
                {selectedBookedCount} booked • {selectedVacantCount} vacant •{' '}
                {selectedBlockedCount} blocked
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggleBlockDate(selectedDate)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                selectedDayInfo.isBlockedDate
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
              }`}
            >
              {selectedDayInfo.isBlockedDate ? (
                <>
                  <Unlock className="w-3.5 h-3.5" /> Unblock Full Date
                </>
              ) : (
                <>
                  <Ban className="w-3.5 h-3.5" /> Block Full Date
                </>
              )}
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'All', label: `All (${selectedDayInfo.slots.length})` },
              { id: 'Vacant', label: `Vacant (${selectedVacantCount})` },
              { id: 'Booked', label: `Booked (${selectedBookedCount})` },
              { id: 'Blocked', label: `Blocked (${selectedBlockedCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSlotFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  slotFilter === f.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F2F7F5] text-[#4B6360] hover:bg-[#E6F4F1]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Slots List */}
          <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
            {filteredSelectedSlots.length === 0 ? (
              <p className="text-xs text-[#5E7471] py-8 text-center border border-dashed border-[#D8E7E4] rounded-xl">
                No {slotFilter === 'All' ? '' : slotFilter.toLowerCase()} slots on{' '}
                {selectedDate}. Add working hours or a specific time slot below.
              </p>
            ) : (
              filteredSelectedSlots.map((s) => (
                <div
                  key={s.slot}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    s.booking
                      ? 'bg-[#F5F6FC] border-[#D9DCF2]'
                      : s.blocked
                      ? 'bg-rose-50/70 border-rose-200'
                      : 'bg-[#F4FBF9] border-[#CBE5DF]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#162A28]">
                        {s.slot}
                      </span>
                      {s.booking ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#5B5F97] text-white text-[10px] font-bold">
                          Booked
                        </span>
                      ) : s.blocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                          Blocked
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                          Vacant
                        </span>
                      )}
                      {s.isCustom && (
                        <span className="px-1.5 py-0.5 rounded bg-white text-[#0F766E] border border-[#CBE5DF] text-[9px] font-semibold">
                          Specific Slot
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#5E7471] truncate mt-0.5">
                      {s.booking
                        ? `${s.booking.customerName} • ${s.booking.mode} • ${s.booking.topic}`
                        : s.blocked
                        ? 'Unavailable for client bookings'
                        : 'Available for booking'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {s.booking ? (
                      <span
                        title="Double-booking prevented while appointment is active"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#D9DCF2] text-[10px] font-semibold text-[#5B5F97]"
                      >
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleBlockSlot(s.slot)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            s.blocked
                              ? 'bg-white border border-rose-200 text-rose-700 hover:bg-rose-100'
                              : 'bg-white border border-[#CBE5DF] text-[#0F766E] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                          }`}
                        >
                          {s.blocked ? 'Unblock' : 'Block Slot'}
                        </button>
                        {s.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecificSlot(s.slot)}
                            title="Remove custom slot"
                            className="p-1.5 rounded-lg text-[#6E8581] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Specific Availability Quick Adder (e.g. 10:00 AM, 11:00 AM, 12:00 PM) */}
          <div className="pt-3 border-t border-[#E6EFEA] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#162A28]">
                Set Specific Availability Slot
              </p>
              <select
                value={specificScope}
                onChange={(e) => setSpecificScope(e.target.value)}
                className="px-2 py-1 rounded-lg border border-[#DCE6E0] text-[11px] font-semibold text-[#3C5048]"
              >
                <option value="date">Only {selectedDate}</option>
                <option value="weekday">Every {selectedDayInfo.dayKey}</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SPECIFIC_TIME_PRESETS.map((tm) => (
                <button
                  key={tm}
                  type="button"
                  onClick={() => handleAddSpecificSlot(tm)}
                  className="px-2 py-1 rounded-lg bg-[#F2F8F7] hover:bg-[#0F766E] hover:text-white text-[11px] font-semibold text-[#0F766E] border border-[#D4E6E2] cursor-pointer transition-colors"
                >
                  + {tm}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <select
                value={specificTime}
                onChange={(e) => setSpecificTime(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs"
              >
                {TIME_PICKER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleAddSpecificSlot(specificTime)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Slot
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Weekly Consultation Days & Working Hours Builder */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-[#162A28]">
              Consultation Days &amp; Weekly Working Hours
            </h4>
            <p className="text-xs text-[#5E7471]">
              Enable/disable consultation days and configure working hour shifts
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold">
            Generating {intervalMins}-minute slots automatically
          </span>
        </div>

        {/* 7-Day Availability Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {WEEK_DAYS.map((day) => {
            const shifts = weeklyAvailability[day] || [];
            const isActive = shifts.length > 0;
            const isFocused = activeDayTab === day;
            return (
              <div
                key={day}
                onClick={() => setActiveDayTab(day)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                  isFocused
                    ? 'border-[#0F766E] bg-[#F4FBF9] ring-1 ring-[#0F766E]/15'
                    : 'border-[#E2ECE9] bg-[#FAFDFC] hover:border-[#BDD8D2]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#162A28]">{day}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleDay(day);
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                      isActive
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#E9EFEA] text-[#6B7E79]'
                    }`}
                  >
                    {isActive ? 'Active' : 'Off'}
                  </button>
                </div>

                {shifts.length === 0 ? (
                  <p className="text-xs text-[#7D948F]">
                    No consultation hours set
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {shifts.map((rng) => (
                      <div
                        key={rng}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE8E4] text-xs"
                      >
                        <span className="font-medium text-[#162A28]">{rng}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveShift(day, rng);
                          }}
                          className="text-[#7D948F] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Shift Range Builder */}
        <form
          onSubmit={handleAddShift}
          className="p-4 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
              Day of Week
            </label>
            <select
              value={activeDayTab}
              onChange={(e) => setActiveDayTab(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs font-semibold"
            >
              {WEEK_DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
              Shift Start
            </label>
            <select
              value={shiftStart}
              onChange={(e) => setShiftStart(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
            >
              {TIME_PICKER_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
              Shift End
            </label>
            <select
              value={shiftEnd}
              onChange={(e) => setShiftEnd(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
            >
              {TIME_PICKER_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Working Hours Shift
          </button>
        </form>
      </div>
    </div>
  );
}

/* =========================================================
   4.C THERAPIST APPOINTMENT MANAGEMENT
   ========================================================= */
export function TherapistAppointments({
  therapist,
  appointments,
  customers = [],
  onJoinConsultation,
  onUpdateAppointmentStatus,
  onRescheduleAppointment,
  onOpenClientHistory,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [approvalPolicy, setApprovalPolicy] = useState('manual'); // manual | auto
  const [inspectApt, setInspectApt] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-14');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState(
    'Adjusted per therapist schedule'
  );
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState(
    'Unable to accommodate requested time slot'
  );

  const therapistAppointments = useMemo(
    () => appointments.filter((a) => a.therapistId === therapist.id),
    [appointments, therapist.id]
  );

  const counts = useMemo(
    () => ({
      requests: therapistAppointments.filter((a) => a.status === 'Requested')
        .length,
      upcoming: therapistAppointments.filter(
        (a) => a.status === 'Upcoming' || a.status === 'Live Now'
      ).length,
      rescheduledOrCancelled: therapistAppointments.filter(
        (a) => a.status === 'Rescheduled' || a.status === 'Cancelled'
      ).length,
      completed: therapistAppointments.filter((a) => a.status === 'Completed')
        .length,
    }),
    [therapistAppointments]
  );

  const myAppointments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return therapistAppointments
      .filter((a) => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Requests') return a.status === 'Requested';
        return a.status === statusFilter;
      })
      .filter(
        (a) =>
          !q ||
          a.customerName.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.topic.toLowerCase().includes(q)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [therapistAppointments, statusFilter, query]);

  const rescheduleSchedule = useMemo(() => {
    if (!rescheduleTarget) return { slots: [] };
    return getTherapistSlotsForDate(therapist, rescheduleDate, appointments);
  }, [rescheduleTarget, therapist, rescheduleDate, appointments]);

  const effectiveRescheduleSlot = useMemo(() => {
    if (
      rescheduleSlot &&
      rescheduleSchedule.slots.some(
        (s) => s.slot === rescheduleSlot && !s.occupied
      )
    ) {
      return rescheduleSlot;
    }
    return rescheduleSchedule.slots.find((s) => !s.occupied)?.slot || '';
  }, [rescheduleSlot, rescheduleSchedule]);

  const inspectedCustomer = inspectApt
    ? customers.find((c) => c.id === inspectApt.customerId) || null
    : null;

  const handleAcceptRequest = (apt) => {
    onUpdateAppointmentStatus(apt.id, 'Upcoming', {
      acceptedAt: '2026-12-11 Just now',
    });
  };

  const handleSubmitReschedule = (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !effectiveRescheduleSlot) return;
    onRescheduleAppointment(rescheduleTarget.id, {
      date: rescheduleDate,
      time: effectiveRescheduleSlot,
      rescheduledFrom: `${rescheduleTarget.date} ${rescheduleTarget.time}`,
      rescheduleReason: rescheduleReason.trim() || 'Therapist rescheduled session',
    });
    setRescheduleTarget(null);
  };

  const handleConfirmCancel = (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    onUpdateAppointmentStatus(cancelTarget.id, 'Cancelled', {
      cancellationReason:
        cancelReason.trim() || 'Declined / cancelled by therapist',
    });
    setCancelTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Pending Requests"
          value={counts.requests}
          subtitle="awaiting therapist confirmation"
          icon={AlertCircle}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Upcoming & Live"
          value={counts.upcoming}
          subtitle="confirmed sessions queued"
          icon={CalendarCheck}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Rescheduled / Cancelled"
          value={counts.rescheduledOrCancelled}
          subtitle="slot changes & cancellations"
          icon={RefreshCw}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Completed Records"
          value={counts.completed}
          subtitle="documented consultation sessions"
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
      </div>

      {/* System Configuration Banner + Filters */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#EDF3F1]">
          <div className="flex items-center gap-2 text-xs text-[#4B6360]">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>
              <strong>Request Workflow Mode:</strong>{' '}
              {approvalPolicy === 'manual'
                ? 'Therapist approval required for new consultation requests'
                : 'Auto-confirm bookings in open vacant slots'}
            </span>
          </div>
          <div className="inline-flex rounded-xl bg-[#F4F8F7] p-1 border border-[#DCE8E4] self-start">
            <button
              type="button"
              onClick={() => {
                setApprovalPolicy('manual');
                onNotify('Appointment requests set to Therapist Acceptance mode');
              }}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                approvalPolicy === 'manual'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B6360]'
              }`}
            >
              Require Acceptance
            </button>
            <button
              type="button"
              onClick={() => {
                setApprovalPolicy('auto');
                onNotify('Appointment mode set to Auto-Confirm');
              }}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                approvalPolicy === 'auto'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#4B6360]'
              }`}
            >
              Auto-Confirm Slots
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              'All',
              'Requests',
              'Upcoming',
              'Live Now',
              'Rescheduled',
              'Completed',
              'Cancelled',
            ].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F4F8F7] text-[#4B6360] hover:bg-[#E6F4F1]'
                }`}
              >
                {st}
                {st === 'Requests' && counts.requests > 0
                  ? ` (${counts.requests})`
                  : ''}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-[#7D948F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client, ID or topic..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
            />
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F6FAF9] border-b border-[#E2ECE9] text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                <th className="py-3.5 px-4">Appointment</th>
                <th className="py-3.5 px-4">Assigned Client</th>
                <th className="py-3.5 px-4">Schedule &amp; Audit</th>
                <th className="py-3.5 px-4">Mode &amp; Package</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Manage Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3F1] text-xs">
              {myAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#5E7471]">
                    No consultations match the current filter.
                  </td>
                </tr>
              ) : (
                myAppointments.map((apt) => {
                  const client = customers.find((c) => c.id === apt.customerId);
                  const hasReportForDate = Boolean(
                    client?.consultationReports?.some((r) => r.date === apt.date)
                  );
                  return (
                    <tr key={apt.id} className="hover:bg-[#FAFDFC]">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#162A28] block">
                          {apt.id}
                        </span>
                        <span className="text-[11px] text-[#5E7471] block mt-0.5">
                          {apt.topic}
                        </span>
                        {apt.requestNote && (
                          <span className="text-[10px] text-amber-700 font-medium block mt-0.5">
                            Request: {apt.requestNote}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            name={apt.customerName}
                            src={client?.avatarUrl}
                            color="#0F766E"
                            size="sm"
                          />
                          <div>
                            <button
                              type="button"
                              onClick={() => setInspectApt(apt)}
                              className="font-semibold text-[#162A28] hover:text-[#0F766E] hover:underline text-left cursor-pointer"
                            >
                              {apt.customerName}
                            </button>
                            <span className="block text-[11px] text-[#5E7471]">
                              {client?.primaryConcern || apt.customerId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#162A28]">
                          {apt.date}
                        </span>
                        <span className="block text-[11px] text-[#0F766E] font-medium">
                          {apt.time}
                        </span>
                        {['Upcoming', 'Rescheduled', 'Live Now'].includes(
                          apt.status
                        ) && (
                          <span className="block text-[10px] font-mono text-[#0F766E] mt-0.5 truncate max-w-[200px]">
                            GMeet: {getAppointmentMeetLink(apt).replace('https://', '')}
                          </span>
                        )}
                        {apt.startedAt && (
                          <span className="block text-[10px] text-[#4B6360] mt-0.5">
                            Meet Start: {apt.startedAt}
                            {apt.endedAt ? ` • End: ${apt.endedAt}` : ''}
                            {apt.actualDurationMins
                              ? ` (${apt.actualDurationMins}m)`
                              : ''}
                          </span>
                        )}
                        {apt.rescheduledFrom && (
                          <span className="block text-[10px] text-indigo-600 mt-0.5">
                            Moved from {apt.rescheduledFrom}
                            {apt.rescheduleReason
                              ? ` • ${apt.rescheduleReason}`
                              : ''}
                          </span>
                        )}
                        {apt.cancellationReason && (
                          <span className="block text-[10px] text-rose-600 mt-0.5">
                            {apt.cancellationReason}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] font-semibold text-[11px]">
                          {apt.mode}
                        </span>
                        <span className="block text-[11px] text-[#5E7471] mt-1">
                          {apt.packageUsed}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <StatusBadge status={apt.status} />
                        {apt.status === 'Completed' && (
                          <span
                            className={`block text-[10px] font-semibold ${
                              hasReportForDate
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {hasReportForDate
                              ? '✓ Record Maintained'
                              : 'Pending Note'}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectApt(apt)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#DCE6E0] bg-white hover:bg-[#F3F8F7] text-[11px] font-semibold text-[#162A28] cursor-pointer"
                          >
                            Client Info
                          </button>

                          {apt.status === 'Requested' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleAcceptRequest(apt)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(apt);
                                  setRescheduleDate(apt.date);
                                  setRescheduleSlot('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold cursor-pointer"
                              >
                                Propose Time
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(apt)}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {(apt.status === 'Upcoming' ||
                            apt.status === 'Rescheduled') && (
                            <>
                              <GoogleMeetActions
                                appointment={apt}
                                label="Start GMeet"
                                variant="primary"
                                compact
                                showUrl={false}
                                onLaunch={(a) => onJoinConsultation?.(a)}
                                onCopied={(msg) => onNotify?.(msg)}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(apt);
                                  setRescheduleDate(apt.date);
                                  setRescheduleSlot('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold cursor-pointer"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(apt)}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {apt.status === 'Live Now' && (
                            <>
                              <GoogleMeetActions
                                appointment={apt}
                                label="Join GMeet"
                                variant="primary"
                                compact
                                showUrl={false}
                                onLaunch={(a) => onJoinConsultation?.(a)}
                                onCopied={(msg) => onNotify?.(msg)}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateAppointmentStatus(apt.id, 'Completed')
                                }
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Complete Session
                              </button>
                            </>
                          )}

                          {apt.status === 'Completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenClientHistory?.(apt.customerId, apt)
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] text-[11px] font-semibold cursor-pointer"
                            >
                              {hasReportForDate
                                ? 'View Record'
                                : 'Add Session Note'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assigned Customer Details Modal */}
      <Modal
        open={Boolean(inspectApt)}
        onClose={() => setInspectApt(null)}
        title={
          inspectApt
            ? `Session & Client Details — ${inspectApt.customerName}`
            : ''
        }
        subtitle={
          inspectApt
            ? `${inspectApt.id} • ${inspectApt.date} at ${inspectApt.time} (${inspectApt.mode})`
            : ''
        }
        maxWidth="max-w-lg"
      >
        {inspectApt && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] flex items-center gap-3.5">
              <Avatar
                name={inspectApt.customerName}
                src={inspectedCustomer?.avatarUrl}
                color="#0F766E"
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-[#162A28]">
                    {inspectApt.customerName}
                  </p>
                  <StatusBadge status={inspectApt.status} />
                </div>
                <p className="text-xs text-[#5E7471] mt-0.5">
                  {inspectedCustomer
                    ? `${inspectedCustomer.age} yrs • ${inspectedCustomer.gender} • ${inspectedCustomer.city}`
                    : inspectApt.customerId}
                </p>
                {inspectedCustomer?.primaryConcern && (
                  <p className="text-xs font-semibold text-[#0F766E] mt-1">
                    Primary Concern: {inspectedCustomer.primaryConcern}
                  </p>
                )}
              </div>
            </div>

            {inspectedCustomer && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-[#E2ECE9] space-y-1">
                  <p className="font-bold text-[#5E7471] text-[11px]">
                    Contact Details
                  </p>
                  <p className="flex items-center gap-1.5 text-[#162A28]">
                    <Phone className="w-3.5 h-3.5 text-[#0F766E]" />
                    {inspectedCustomer.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-[#162A28] truncate">
                    <Mail className="w-3.5 h-3.5 text-[#0F766E]" />
                    {inspectedCustomer.email}
                  </p>
                </div>
                <div className="p-3 rounded-xl border border-[#E2ECE9] space-y-1">
                  <p className="font-bold text-[#5E7471] text-[11px]">
                    Care Package &amp; Emergency
                  </p>
                  <p className="text-[#162A28] font-semibold">
                    {inspectedCustomer.activePackage} ({inspectedCustomer.creditsRemaining} credits left)
                  </p>
                  <p className="text-[#5E7471]">
                    Emergency: {inspectedCustomer.emergencyContact}
                  </p>
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#FAFDFC] border border-[#E2ECE9] text-xs space-y-1">
              <p className="font-bold text-[#162A28]">Session Agenda &amp; Billing</p>
              <p className="text-[#4B6360]">
                Topic: <strong>{inspectApt.topic}</strong>
              </p>
              <p className="text-[#5E7471]">
                Package / Billing: {inspectApt.packageUsed} •{' '}
                {formatINR(inspectApt.amount)}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInspectApt(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold text-[#4B6360] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = inspectApt;
                  setInspectApt(null);
                  onOpenClientHistory?.(target.customerId, target);
                }}
                className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
              >
                Open Consultation History &amp; Notes →
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Therapist Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule ${rescheduleTarget?.id || ''}`}
        subtitle={
          rescheduleTarget
            ? `Client: ${rescheduleTarget.customerName} • Current: ${rescheduleTarget.date} ${rescheduleTarget.time}`
            : ''
        }
        maxWidth="max-w-md"
      >
        {rescheduleTarget && (
          <form onSubmit={handleSubmitReschedule} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                New Consultation Date
              </label>
              <input
                required
                type="date"
                value={rescheduleDate}
                onChange={(e) => {
                  setRescheduleDate(e.target.value);
                  setRescheduleSlot('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
                Vacant Time Slots ({rescheduleSchedule.dayKey})
              </label>
              {rescheduleSchedule.slots.filter((s) => !s.occupied).length === 0 ? (
                <p className="text-xs text-rose-600 p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                  No open slots available on this date. Pick another date.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {rescheduleSchedule.slots.map((s) => (
                    <button
                      key={s.slot}
                      type="button"
                      disabled={s.occupied}
                      onClick={() => setRescheduleSlot(s.slot)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        s.occupied
                          ? 'bg-stone-100 text-stone-400 border-stone-200 line-through cursor-not-allowed'
                          : effectiveRescheduleSlot === s.slot
                          ? 'bg-[#0F766E] text-white border-[#0F766E] cursor-pointer'
                          : 'bg-white text-[#162A28] border-[#DCE6E0] hover:border-[#0F766E] cursor-pointer'
                      }`}
                    >
                      {s.slot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Reason for Rescheduling
              </label>
              <input
                type="text"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!effectiveRescheduleSlot}
                className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reschedule
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel / Decline Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Cancel / Decline ${cancelTarget?.id || ''}`}
        subtitle={
          cancelTarget
            ? `${cancelTarget.customerName} • ${cancelTarget.date} at ${cancelTarget.time}`
            : ''
        }
        maxWidth="max-w-md"
      >
        {cancelTarget && (
          <form onSubmit={handleConfirmCancel} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Cancellation / Decline Note
              </label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   4.D CUSTOMER CONSULTATION & HISTORY (NOTES, FEEDBACK, RX & DOCS)
   ========================================================= */
export function TherapistClientConsultations({
  therapist,
  customers,
  appointments,
  initialCustomerId = '',
  onAddConsultationRecord,
  onUploadCustomerDocument,
  onRemoveCustomerDocument,
  onNotify,
}) {
  const assignedCustomers = useMemo(() => {
    const clientIdsWithAppointments = new Set(
      appointments
        .filter((a) => a.therapistId === therapist.id)
        .map((a) => a.customerId)
    );
    return customers.filter(
      (c) =>
        c.assignedTherapistId === therapist.id ||
        clientIdsWithAppointments.has(c.id)
    );
  }, [customers, appointments, therapist.id]);

  const [clientQuery, setClientQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    () =>
      (initialCustomerId &&
      assignedCustomers.some((c) => c.id === initialCustomerId)
        ? initialCustomerId
        : assignedCustomers[0]?.id) || ''
  );
  const [workspaceTab, setWorkspaceTab] = useState('reports'); // reports | history | documents
  const [previewDoc, setPreviewDoc] = useState(null);

  // Add Session Note & Customer Feedback Modal
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteForm, setNoteForm] = useState({
    date: '2026-12-11',
    mode: 'Video',
    durationMins: 50,
    wellnessScore: '7.8 / 10',
    focusArea: '',
    summary: '',
    clinicalObservations: '',
    therapistFeedback: '',
    followUpPlan: '',
    downloadPermitted: true,
    prescriptionTitle: '',
    prescriptionContent: '',
  });

  // Upload Prescription / Document Modal
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docForm, setDocForm] = useState({
    reportId: '',
    type: 'Care Prescription',
    title: '',
    content: '',
    fileName: '',
    fileSize: '',
    fileDataUrl: '',
  });

  const filteredCustomers = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    return assignedCustomers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.primaryConcern.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [assignedCustomers, clientQuery]);

  const activeCustomer =
    assignedCustomers.find((c) => c.id === selectedCustomerId) ||
    assignedCustomers[0] ||
    null;

  const clientAppointments = useMemo(() => {
    if (!activeCustomer) return [];
    return appointments
      .filter(
        (a) =>
          a.customerId === activeCustomer.id && a.therapistId === therapist.id
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [appointments, activeCustomer, therapist.id]);

  const reports = useMemo(
    () => activeCustomer?.consultationReports || [],
    [activeCustomer]
  );

  const allDocuments = useMemo(() => {
    return reports.flatMap((rep) =>
      (rep.documents || []).map((doc) => ({
        ...doc,
        reportId: rep.id,
        reportFocus: rep.focusArea,
      }))
    );
  }, [reports]);

  const openNoteModalForAppointment = (apt = null) => {
    setNoteForm({
      date: apt?.date || '2026-12-11',
      mode: apt?.mode || 'Video',
      durationMins: therapist.slotIntervalMins || 50,
      wellnessScore: '7.8 / 10',
      focusArea: apt?.topic || activeCustomer?.primaryConcern || 'Therapy Session',
      summary: '',
      clinicalObservations: '',
      therapistFeedback: '',
      followUpPlan: '',
      downloadPermitted: true,
      prescriptionTitle: '',
      prescriptionContent: '',
    });
    setNoteModalOpen(true);
  };

  const openDocModal = (targetReportId = '') => {
    setDocForm({
      reportId: targetReportId || reports[0]?.id || '',
      type: 'Care Prescription',
      title: '',
      content: '',
      fileName: '',
      fileSize: '',
      fileDataUrl: '',
    });
    setDocModalOpen(true);
  };

  const handleDocumentFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const sizeKb = Math.max(12, Math.round(file.size / 1024));
      setDocForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileSize: `${sizeKb} KB`,
        title: prev.title || file.name.replace(/\.[^.]+$/, ''),
        fileDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveSessionRecord = (e) => {
    e.preventDefault();
    if (!activeCustomer || !noteForm.focusArea.trim() || !noteForm.summary.trim()) {
      onNotify('Please enter Focus Area and Session Notes', 'warning');
      return;
    }

    const docs = [];
    if (noteForm.prescriptionTitle.trim() && noteForm.prescriptionContent.trim()) {
      docs.push({
        id: `DOC-${Date.now().toString().slice(-4)}`,
        title: noteForm.prescriptionTitle.trim(),
        type: 'Care Prescription',
        size: '160 KB',
        uploadedDate: noteForm.date,
        content: noteForm.prescriptionContent.trim(),
      });
    }

    onAddConsultationRecord(activeCustomer.id, {
      date: noteForm.date,
      therapistName: therapist.name,
      mode: noteForm.mode,
      durationMins: Number(noteForm.durationMins) || 50,
      wellnessScore: noteForm.wellnessScore.trim() || '7.5 / 10',
      focusArea: noteForm.focusArea.trim(),
      summary: noteForm.summary.trim(),
      clinicalObservations: noteForm.clinicalObservations.trim(),
      therapistFeedback: noteForm.therapistFeedback.trim(),
      followUpPlan:
        noteForm.followUpPlan.trim() || 'Continue recommended exercises & check in next session.',
      downloadPermitted: Boolean(noteForm.downloadPermitted),
      authorizedRoles: ['Super Admin', 'Clinical Auditor', 'Assigned Therapist'],
      documents: docs,
    });

    setNoteModalOpen(false);
    setWorkspaceTab('reports');
  };

  const handleSaveDocument = (e) => {
    e.preventDefault();
    if (!activeCustomer || !docForm.title.trim()) {
      onNotify('Please provide a document title', 'warning');
      return;
    }
    const today = '2026-12-11';
    onUploadCustomerDocument(activeCustomer.id, docForm.reportId, {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      title: docForm.title.trim(),
      type: docForm.type,
      size: docForm.fileSize || '185 KB',
      uploadedDate: today,
      fileName: docForm.fileName || '',
      fileDataUrl: docForm.fileDataUrl || '',
      content:
        docForm.content.trim() ||
        `${docForm.type}: ${docForm.title.trim()}${
          docForm.fileName ? `\nAttached File: ${docForm.fileName}` : ''
        }`,
      therapistName: therapist.name,
    });
    setDocModalOpen(false);
  };

  const handleDownloadReportSummary = (rep) => {
    if (!activeCustomer) return;
    const text = [
      `SERENECARE CLINICAL CONSULTATION RECORD`,
      `Report ID: ${rep.id}`,
      `Client: ${activeCustomer.name} (${activeCustomer.id})`,
      `Therapist: ${rep.therapistName}`,
      `Date: ${rep.date} | Mode: ${rep.mode} (${rep.durationMins} mins)`,
      `Wellness Score: ${rep.wellnessScore}`,
      `Focus Area: ${rep.focusArea}`,
      `\nSession Notes & Observations:\n${rep.summary}`,
      rep.clinicalObservations
        ? `\nClinical Observations:\n${rep.clinicalObservations}`
        : '',
      rep.therapistFeedback
        ? `\nFeedback Shared with Client:\n${rep.therapistFeedback}`
        : '',
      `\nFollow-Up Plan & Recommendations:\n${rep.followUpPlan}`,
    ]
      .filter(Boolean)
      .join('\n');
    downloadTextFile(`${rep.id}-${activeCustomer.id}-Record.txt`, text);
    onNotify(`Downloaded ${rep.id} consultation record`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Assigned Customers List */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-3 h-fit">
        <div>
          <h4 className="text-sm font-bold text-[#162A28]">
            Assigned Customers ({assignedCustomers.length})
          </h4>
          <p className="text-[11px] text-[#5E7471]">
            Access client profiles &amp; customer-wise consultation records
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#7D948F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={clientQuery}
            onChange={(e) => setClientQuery(e.target.value)}
            placeholder="Search assigned client..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {filteredCustomers.length === 0 ? (
            <p className="text-xs text-[#5E7471] py-8 text-center">
              No assigned customers found.
            </p>
          ) : (
            filteredCustomers.map((c) => {
              const selected = activeCustomer?.id === c.id;
              const repCount = c.consultationReports?.length || 0;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCustomerId(c.id)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                    selected
                      ? 'bg-[#E6F4F1] border-[#0F766E] shadow-xs'
                      : 'bg-[#FAFDFC] border-[#E2ECE9] hover:border-[#BDD8D2]'
                  }`}
                >
                  <Avatar
                    name={c.name}
                    src={c.avatarUrl}
                    color="#0F766E"
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-[#162A28] truncate">
                        {c.name}
                      </p>
                      <span className="text-[10px] font-semibold text-[#0F766E] shrink-0">
                        {repCount} recs
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5E7471] truncate">
                      {c.primaryConcern}
                    </p>
                    <p className="text-[10px] text-[#6B8580] mt-1">
                      {c.totalSessions} sessions • {c.creditsRemaining} credits left
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Customer Consultation Workspace */}
      <div className="lg:col-span-8 space-y-5">
        {!activeCustomer ? (
          <div className="bg-white rounded-2xl border border-[#E2ECE9] p-12 text-center text-sm text-[#5E7471]">
            Select an assigned customer from the left to inspect consultation
            history and records.
          </div>
        ) : (
          <>
            {/* Customer Profile Summary Header */}
            <div className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <Avatar
                    name={activeCustomer.name}
                    src={activeCustomer.avatarUrl}
                    color="#0F766E"
                    size="lg"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-lg font-bold text-[#162A28]">
                        {activeCustomer.name}
                      </h4>
                      <StatusBadge status={activeCustomer.status} />
                    </div>
                    <p className="text-xs text-[#5E7471]">
                      {activeCustomer.id} • {activeCustomer.age} yrs •{' '}
                      {activeCustomer.gender} • {activeCustomer.city}
                    </p>
                    <p className="text-xs font-semibold text-[#0F766E] mt-0.5">
                      Primary Focus: {activeCustomer.primaryConcern}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openNoteModalForAppointment()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Session Notes &amp;
                    Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => openDocModal()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0F766E] text-[#0F766E] hover:bg-[#E6F4F1] text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload Rx / Document
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EDF3F1] text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAFDFC] border border-[#E6EFEA]">
                  <span className="text-[10px] text-[#5E7471] block">
                    Contact
                  </span>
                  <span className="font-semibold text-[#162A28] truncate block">
                    {activeCustomer.phone}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAFDFC] border border-[#E6EFEA]">
                  <span className="text-[10px] text-[#5E7471] block">
                    Active Package
                  </span>
                  <span className="font-semibold text-[#162A28] truncate block">
                    {activeCustomer.activePackage}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAFDFC] border border-[#E6EFEA]">
                  <span className="text-[10px] text-[#5E7471] block">
                    Emergency Contact
                  </span>
                  <span className="font-semibold text-[#162A28] truncate block">
                    {activeCustomer.emergencyContact}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAFDFC] border border-[#E6EFEA]">
                  <span className="text-[10px] text-[#5E7471] block">
                    Records &amp; Docs
                  </span>
                  <span className="font-semibold text-[#0F766E] block">
                    {reports.length} notes • {allDocuments.length} docs
                  </span>
                </div>
              </div>
            </div>

            {/* Sub-navigation tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'reports',
                  label: `Session Notes & Feedback (${reports.length})`,
                  icon: ClipboardList,
                },
                {
                  id: 'history',
                  label: `Consultation History (${clientAppointments.length})`,
                  icon: CalendarCheck,
                },
                {
                  id: 'documents',
                  label: `Prescriptions & Documents (${allDocuments.length})`,
                  icon: FileText,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = workspaceTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWorkspaceTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                        : 'bg-white text-[#4B6360] border-[#DCE6E0] hover:bg-[#F3F8F7]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Consultation Reports, Notes & Feedback */}
            {workspaceTab === 'reports' && (
              <div className="space-y-4">
                {reports.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E2ECE9] py-12 text-center space-y-3">
                    <p className="text-xs text-[#5E7471]">
                      No consultation records logged for {activeCustomer.name} yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => openNoteModalForAppointment()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create First Consultation
                      Record
                    </button>
                  </div>
                ) : (
                  reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#0F766E] bg-[#E6F4F1] px-2 py-0.5 rounded">
                              {rep.id}
                            </span>
                            <h5 className="text-sm font-bold text-[#162A28]">
                              {rep.focusArea}
                            </h5>
                          </div>
                          <p className="text-[11px] text-[#5E7471] mt-1">
                            {rep.date} • {rep.mode} ({rep.durationMins} mins) •{' '}
                            {rep.therapistName}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#EEF0FA] text-[#454880] text-[11px] font-semibold">
                            Wellness: {rep.wellnessScore}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              rep.downloadPermitted
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {rep.downloadPermitted
                              ? 'Client Download ON'
                              : 'View Only'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadReportSummary(rep)}
                            className="p-1.5 rounded-lg border border-[#DCE6E0] text-[#0F766E] hover:bg-[#E6F4F1] cursor-pointer"
                            title="Download Record"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-3.5 rounded-xl bg-[#FAFDFC] border border-[#E6EFEA] space-y-1.5">
                          <p className="font-bold text-[#162A28]">
                            Session Notes &amp; Observations
                          </p>
                          <p className="text-[#4B6360] leading-relaxed">
                            {rep.summary}
                          </p>
                          {rep.clinicalObservations && (
                            <p className="text-[11px] text-[#5B5F97] pt-1 border-t border-[#EDF3F1]">
                              <strong>Clinical Observations:</strong>{' '}
                              {rep.clinicalObservations}
                            </p>
                          )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F2F9F7] border border-[#D4E6E2] space-y-1.5">
                          <p className="font-bold text-[#0F766E] flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5" /> Customer
                            Feedback &amp; Recommendations
                          </p>
                          <p className="text-[#2D4744] leading-relaxed">
                            {rep.therapistFeedback ||
                              'Feedback synced with client follow-up plan.'}
                          </p>
                          <p className="text-[11px] text-[#0F766E] font-medium pt-1">
                            Follow-up Plan: {rep.followUpPlan}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#EDF3F1] space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                            Prescriptions &amp; Consultation Documents (
                            {(rep.documents || []).length})
                          </p>
                          <button
                            type="button"
                            onClick={() => openDocModal(rep.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Attach Rx / Doc
                          </button>
                        </div>

                        {(rep.documents || []).length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {rep.documents.map((doc) => (
                              <div
                                key={doc.id}
                                className="p-2.5 rounded-xl border border-[#DCE8E4] bg-[#FAFDFC] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#162A28] truncate">
                                    {doc.title}
                                  </p>
                                  <p className="text-[10px] text-[#5E7471]">
                                    {doc.type} • {doc.size} • {doc.uploadedDate}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDoc(doc)}
                                    className="p-1.5 rounded-lg bg-white border border-[#DCE6E0] text-[#0F766E] hover:bg-[#E6F4F1] cursor-pointer"
                                    title="Preview"
                                  >
                                    <Eye className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRemoveCustomerDocument(
                                        activeCustomer.id,
                                        rep.id,
                                        doc.id
                                      )
                                    }
                                    className="p-1.5 rounded-lg text-[#7D948F] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    title="Remove"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: Customer Appointment History */}
            {workspaceTab === 'history' && (
              <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
                <div className="divide-y divide-[#EDF3F1]">
                  {clientAppointments.length === 0 ? (
                    <p className="py-10 text-center text-xs text-[#5E7471]">
                      No appointment history recorded with you for this client.
                    </p>
                  ) : (
                    clientAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFDFC]"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0F766E]">
                              {apt.id}
                            </span>
                            <span className="text-xs font-bold text-[#162A28]">
                              {apt.topic}
                            </span>
                            <StatusBadge status={apt.status} />
                          </div>
                          <p className="text-xs text-[#5E7471]">
                            {apt.date} at {apt.time} • {apt.mode} •{' '}
                            {apt.packageUsed}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openNoteModalForAppointment(apt)}
                          className="px-3 py-1.5 rounded-xl bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] text-xs font-semibold cursor-pointer shrink-0"
                        >
                          Log Note / Feedback
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Prescriptions & Document Vault */}
            {workspaceTab === 'documents' && (
              <div className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h5 className="text-sm font-bold text-[#162A28]">
                      Uploaded Prescriptions, Recommendations &amp; Reports
                    </h5>
                    <p className="text-xs text-[#5E7471]">
                      All shared clinical documents appear live in the Client&apos;s
                      Reports &amp; Documents tab
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDocModal()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload New
                  </button>
                </div>

                {allDocuments.length === 0 ? (
                  <p className="text-xs text-[#5E7471] py-8 text-center border border-dashed border-[#D8E7E4] rounded-xl">
                    No prescriptions or client documents uploaded yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3.5 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#E6F4F1] text-[#0F766E] text-[10px] font-bold mb-1">
                            {doc.type}
                          </span>
                          <p className="text-xs font-bold text-[#162A28] truncate">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-[#5E7471]">
                            {doc.reportId} • {doc.size} • {doc.uploadedDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="p-1.5 rounded-lg bg-white border border-[#DCE6E0] text-[#0F766E] hover:bg-[#E6F4F1] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveCustomerDocument(
                                activeCustomer.id,
                                doc.reportId,
                                doc.id
                              )
                            }
                            className="p-1.5 rounded-lg text-[#7D948F] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Session Notes, Observations & Customer Feedback Modal */}
      <Modal
        open={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title={`Add Session Record — ${activeCustomer?.name || ''}`}
        subtitle="Log clinical observations, feedback & shareable consultation summary"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveSessionRecord} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Session Date
              </label>
              <input
                required
                type="date"
                value={noteForm.date}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, date: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Mode &amp; Duration
              </label>
              <div className="flex gap-2">
                <select
                  value={noteForm.mode}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, mode: e.target.value })
                  }
                  className="flex-1 px-2.5 py-2 rounded-xl border border-[#DCE6E0] text-xs bg-white"
                >
                  <option value="Video">Video</option>
                  <option value="Audio">Audio</option>
                  <option value="Chat">Chat</option>
                </select>
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={noteForm.durationMins}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, durationMins: e.target.value })
                  }
                  className="w-16 px-2.5 py-2 rounded-xl border border-[#DCE6E0] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Wellness Rating
              </label>
              <input
                type="text"
                value={noteForm.wellnessScore}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, wellnessScore: e.target.value })
                }
                placeholder="7.8 / 10"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Consultation Focus Area *
            </label>
            <input
              required
              type="text"
              value={noteForm.focusArea}
              onChange={(e) =>
                setNoteForm({ ...noteForm, focusArea: e.target.value })
              }
              placeholder="e.g. Cognitive Reframing & Panic Regulation"
              className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Session Notes &amp; Summary *
              </label>
              <textarea
                required
                rows={3}
                value={noteForm.summary}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, summary: e.target.value })
                }
                placeholder="Key session takeaways, exercises practiced..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Clinical Observations
              </label>
              <textarea
                rows={3}
                value={noteForm.clinicalObservations}
                onChange={(e) =>
                  setNoteForm({
                    ...noteForm,
                    clinicalObservations: e.target.value,
                  })
                }
                placeholder="Affect, sleep markers, behavioral progress notes..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Customer Feedback (Shared after session)
              </label>
              <textarea
                rows={2}
                value={noteForm.therapistFeedback}
                onChange={(e) =>
                  setNoteForm({
                    ...noteForm,
                    therapistFeedback: e.target.value,
                  })
                }
                placeholder="Supportive feedback & encouragement for client..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Recommendations &amp; Follow-up Plan
              </label>
              <textarea
                rows={2}
                value={noteForm.followUpPlan}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, followUpPlan: e.target.value })
                }
                placeholder="Homework exercises, next session interval..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
              />
            </div>
          </div>

          {/* Optional Prescription Attachment */}
          <div className="p-3.5 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] space-y-2.5">
            <p className="text-xs font-bold text-[#162A28]">
              Optional Quick Care Prescription / Exercise Sheet
            </p>
            <input
              type="text"
              value={noteForm.prescriptionTitle}
              onChange={(e) =>
                setNoteForm({ ...noteForm, prescriptionTitle: e.target.value })
              }
              placeholder="Prescription / Worksheet Title (optional)"
              className="w-full px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white text-xs"
            />
            {noteForm.prescriptionTitle && (
              <textarea
                rows={2}
                value={noteForm.prescriptionContent}
                onChange={(e) =>
                  setNoteForm({
                    ...noteForm,
                    prescriptionContent: e.target.value,
                  })
                }
                placeholder="Write prescription / daily exercise steps..."
                className="w-full px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white text-xs"
              />
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#162A28] cursor-pointer">
            <input
              type="checkbox"
              checked={noteForm.downloadPermitted}
              onChange={(e) =>
                setNoteForm({
                  ...noteForm,
                  downloadPermitted: e.target.checked,
                })
              }
              className="accent-[#0F766E]"
            />
            Allow client to download this Consultation Report from Customer Panel
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" /> Save &amp; Share Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Upload Prescription / Recommendation / Document Modal */}
      <Modal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        title={`Upload Clinical Document — ${activeCustomer?.name || ''}`}
        subtitle="Prescriptions, recommendations & reports sync directly to Customer Panel"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveDocument} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Document Category
              </label>
              <select
                value={docForm.type}
                onChange={(e) =>
                  setDocForm({ ...docForm, type: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs font-semibold"
              >
                <option value="Care Prescription">Care Prescription</option>
                <option value="Clinical Recommendation">
                  Clinical Recommendation
                </option>
                <option value="Consultation Report">Consultation Report</option>
                <option value="Therapy Worksheet">Therapy Worksheet</option>
                <option value="Wellness Guide">Wellness Guide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Link to Consultation Record
              </label>
              <select
                value={docForm.reportId}
                onChange={(e) =>
                  setDocForm({ ...docForm, reportId: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} ({r.date})
                  </option>
                ))}
                <option value="">Create New Clinical Document Entry</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Document / Prescription Title *
            </label>
            <input
              required
              type="text"
              value={docForm.title}
              onChange={(e) =>
                setDocForm({ ...docForm, title: e.target.value })
              }
              placeholder="e.g. Mindfulness Grounding Prescription"
              className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Prescription / Recommendation Details
            </label>
            <textarea
              rows={3}
              value={docForm.content}
              onChange={(e) =>
                setDocForm({ ...docForm, content: e.target.value })
              }
              placeholder="Enter written clinical instructions, recommended routine, or summary..."
              className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs"
            />
          </div>

          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#9ECAC0] bg-[#F5F9F8] hover:bg-[#E6F4F1] text-xs font-semibold text-[#0F766E] cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>
              {docForm.fileName
                ? `Attached: ${docForm.fileName} (${docForm.fileSize})`
                : 'Optional: Attach File (PDF / Image)'}
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
              onChange={handleDocumentFileSelect}
              className="hidden"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDocModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
            >
              Upload &amp; Share with Client
            </button>
          </div>
        </form>
      </Modal>

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={
          previewDoc
            ? `${previewDoc.type} • ${previewDoc.size} • Uploaded ${previewDoc.uploadedDate}`
            : ''
        }
        maxWidth="max-w-lg"
      >
        {previewDoc && (
          <div className="space-y-4">
            {previewDoc.fileDataUrl?.startsWith('data:image/') && (
              <img
                src={previewDoc.fileDataUrl}
                alt={previewDoc.title}
                className="w-full max-h-72 object-contain rounded-2xl border border-[#D8E7E4] bg-[#F8FAF9]"
              />
            )}
            {previewDoc.content && (
              <pre className="whitespace-pre-wrap font-sans text-sm text-[#2B3D36] bg-[#F5F9F8] p-4 rounded-2xl border border-[#D8E7E4] leading-relaxed">
                {previewDoc.content}
              </pre>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   4.F THERAPIST REPORTS & EARNINGS ANALYTICS
   ========================================================= */
function TherapistSessionVolumeChart({ rows }) {
  const maxVal = Math.max(...rows.map((r) => r.total), 1);
  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {rows.map((r) => {
          const completedPct = Math.round((r.completed / maxVal) * 100);
          const upcomingPct = Math.round((r.upcoming / maxVal) * 100);
          const cancelledPct = Math.round((r.cancelled / maxVal) * 100);
          return (
            <div key={r.period} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#162A28] w-24">
                  {r.period}
                </span>
                <span className="text-[#5E7471]">
                  {r.total} sessions • {formatINR(r.earnings)} net
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#EDF3F1] overflow-hidden flex">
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
                  title={`Cancelled: ${r.cancelled}`}
                  className="bg-rose-400 h-full"
                  style={{ width: `${cancelledPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-[#5E7471]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" /> Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Upcoming /
          Queued
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Cancelled
        </span>
      </div>
    </div>
  );
}

export function TherapistReports({
  therapist,
  appointments,
  customers = [],
  transactions = [],
  payouts = [],
  onOpenClientHistory,
  onNotify,
}) {
  const [reportTab, setReportTab] = useState('sessions'); // sessions | customers | earnings
  const [granularity, setGranularity] = useState('monthly'); // weekly | monthly
  const [clientQuery, setClientQuery] = useState('');

  const myAppointments = useMemo(
    () => appointments.filter((a) => a.therapistId === therapist.id),
    [appointments, therapist.id]
  );

  const liveUpcoming = myAppointments.filter(
    (a) =>
      a.status === 'Upcoming' ||
      a.status === 'Live Now' ||
      a.status === 'Rescheduled' ||
      a.status === 'Requested'
  ).length;
  const liveCompleted = myAppointments.filter(
    (a) => a.status === 'Completed'
  ).length;
  const liveCancelled = myAppointments.filter(
    (a) => a.status === 'Cancelled'
  ).length;

  const totalAppointments =
    (therapist.stats?.totalSessions || 0) +
    myAppointments.filter((a) => a.status !== 'Completed').length;
  const totalCompleted =
    (therapist.stats?.completedSessions || 0) + liveCompleted;
  const totalCancelled =
    (therapist.stats?.cancelledSessions || 0) + liveCancelled;

  const grossRevenue =
    therapist.stats?.revenueGenerated ||
    liveCompleted * (therapist.sessionFee || 1599);
  const netEarnings = Math.round(grossRevenue * 0.85);
  const platformFeeTotal = grossRevenue - netEarnings;

  const myPayouts = useMemo(
    () => payouts.filter((p) => p.therapistId === therapist.id),
    [payouts, therapist.id]
  );
  const myTransactions = useMemo(
    () => transactions.filter((t) => t.therapistId === therapist.id),
    [transactions, therapist.id]
  );

  const pendingPayoutTotal = myPayouts
    .filter((p) => p.status !== 'Settled')
    .reduce((s, p) => s + p.netPayable, 0);
  const settledPayoutTotal = myPayouts
    .filter((p) => p.status === 'Settled')
    .reduce((s, p) => s + p.netPayable, 0);

  const chartRows = useMemo(() => {
    const netPerSession = Math.round((therapist.sessionFee || 1599) * 0.85);
    const scale = Math.max(0.4, (therapist.stats?.completedSessions || 40) / 454);
    if (granularity === 'weekly') {
      return [
        {
          period: 'Week 1 Dec',
          completed: Math.round(14 * scale),
          upcoming: 0,
          cancelled: Math.max(0, Math.round(1 * scale)),
        },
        {
          period: 'Week 2 Dec',
          completed: Math.round(16 * scale) + liveCompleted,
          upcoming: liveUpcoming,
          cancelled: liveCancelled + 1,
        },
        {
          period: 'Week 3 Dec',
          completed: Math.round(12 * scale),
          upcoming: Math.max(2, liveUpcoming),
          cancelled: 0,
        },
      ].map((r) => ({
        ...r,
        total: r.completed + r.upcoming + r.cancelled,
        earnings: r.completed * netPerSession,
      }));
    }
    return [
      {
        period: 'Sep 2026',
        completed: Math.round(52 * scale),
        upcoming: 0,
        cancelled: Math.round(2 * scale),
      },
      {
        period: 'Oct 2026',
        completed: Math.round(58 * scale),
        upcoming: 0,
        cancelled: Math.round(3 * scale),
      },
      {
        period: 'Nov 2026',
        completed: Math.round(64 * scale),
        upcoming: 0,
        cancelled: Math.round(2 * scale),
      },
      {
        period: 'Dec 2026',
        completed: Math.round(48 * scale) + liveCompleted,
        upcoming: liveUpcoming,
        cancelled: liveCancelled + 1,
      },
    ].map((r) => ({
      ...r,
      total: r.completed + r.upcoming + r.cancelled,
      earnings: r.completed * netPerSession,
    }));
  }, [therapist, granularity, liveCompleted, liveUpcoming, liveCancelled]);

  const modeBreakdown = useMemo(() => {
    const modes = ['Video', 'Audio', 'Chat'];
    const totalLive = Math.max(myAppointments.length, 1);
    return modes.map((mode) => {
      const cnt = myAppointments.filter((a) => a.mode === mode).length;
      const pct = Math.round((cnt / totalLive) * 100);
      return { mode, count: cnt, pct };
    });
  }, [myAppointments]);

  const customerHistoryRows = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    const clientIds = new Set(myAppointments.map((a) => a.customerId));
    return customers
      .filter(
        (c) => c.assignedTherapistId === therapist.id || clientIds.has(c.id)
      )
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.primaryConcern.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
      )
      .map((c) => {
        const clientApts = myAppointments.filter((a) => a.customerId === c.id);
        const docsCount = (c.consultationReports || []).reduce(
          (s, r) => s + (r.documents?.length || 0),
          0
        );
        return {
          ...c,
          totalClientSessions: clientApts.length,
          completedSessions: clientApts.filter((a) => a.status === 'Completed')
            .length,
          upcomingSessions: clientApts.filter(
            (a) =>
              a.status === 'Upcoming' ||
              a.status === 'Live Now' ||
              a.status === 'Rescheduled' ||
              a.status === 'Requested'
          ).length,
          cancelledSessions: clientApts.filter((a) => a.status === 'Cancelled')
            .length,
          reportsCount: c.consultationReports?.length || 0,
          docsCount,
          billedAmount: clientApts
            .filter((a) => a.status !== 'Cancelled')
            .reduce((s, a) => s + (a.amount || 0), 0),
        };
      });
  }, [customers, myAppointments, therapist.id, clientQuery]);

  const handleExportSessionsCSV = () => {
    downloadCSV(
      `${therapist.id}-Sessions-Report.csv`,
      ['Appointment ID', 'Client', 'Date', 'Time', 'Mode', 'Status', 'Topic', 'Fee INR'],
      myAppointments.map((a) => [
        a.id,
        a.customerName,
        a.date,
        a.time,
        a.mode,
        a.status,
        a.topic,
        a.amount,
      ])
    );
    onNotify('Exported therapist appointment report CSV');
  };

  const handleExportClientsCSV = () => {
    downloadCSV(
      `${therapist.id}-Customer-Consultation-History.csv`,
      [
        'Client ID',
        'Name',
        'Primary Concern',
        'Total Sessions',
        'Completed',
        'Upcoming',
        'Cancelled',
        'Clinical Reports',
        'Documents Shared',
        'Last Session',
        'Billed INR',
      ],
      customerHistoryRows.map((c) => [
        c.id,
        c.name,
        c.primaryConcern,
        c.totalClientSessions,
        c.completedSessions,
        c.upcomingSessions,
        c.cancelledSessions,
        c.reportsCount,
        c.docsCount,
        c.lastSessionDate,
        c.billedAmount,
      ])
    );
    onNotify('Exported customer-wise consultation history CSV');
  };

  const handleExportPayoutsCSV = () => {
    downloadCSV(
      `${therapist.id}-Earnings-Payouts.csv`,
      ['Payout ID', 'Cycle', 'Sessions', 'Gross INR', 'Platform Fee', 'Net Payable', 'Status', 'Settled Date'],
      myPayouts.map((p) => [
        p.id,
        p.cycle,
        p.sessionsCount,
        p.grossAmount,
        p.platformFee,
        p.netPayable,
        p.status,
        p.settledDate || 'Pending',
      ])
    );
    onNotify('Exported clinician earnings & payouts CSV');
  };

  return (
    <div className="space-y-6">
      {/* Top 4 KPIs matching Section 4.F */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Appointments"
          value={totalAppointments}
          subtitle={`${myAppointments.length} in active schedule`}
          icon={CalendarDays}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Upcoming Sessions"
          value={liveUpcoming}
          subtitle="confirmed, live & requested"
          icon={CalendarCheck}
          accentClass="bg-sky-50 text-sky-700"
        />
        <StatCard
          title="Completed Sessions"
          value={totalCompleted}
          subtitle={`${therapist.stats?.completionRate || 96}% completion rate`}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          title="Cancelled Sessions"
          value={totalCancelled}
          subtitle="tracked in cancellation log"
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Earnings & Consultation Statistics Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#5E7471] flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-[#0F766E]" /> Gross
            Consultation Revenue
          </span>
          <p className="text-xl font-bold text-[#162A28]">
            {formatINR(grossRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#0F766E] block">
            Net Clinician Earnings (85%)
          </span>
          <p className="text-xl font-bold text-[#0F766E]">
            {formatINR(netEarnings)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#5E7471] block">
            Due / Processing Payout
          </span>
          <p className="text-xl font-bold text-amber-700">
            {formatINR(pendingPayoutTotal)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#5E7471] block">
            Settled Payouts (Platform Fee {formatINR(platformFeeTotal)})
          </span>
          <p className="text-xl font-bold text-emerald-700">
            {formatINR(settledPayoutTotal)}
          </p>
        </div>
      </div>

      {/* Report Sub-tabs (matching Admin ReportsView pattern) */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'sessions',
            label: 'Consultation Statistics',
            icon: BarChart3,
          },
          {
            id: 'customers',
            label: `Customer-Wise History (${customerHistoryRows.length})`,
            icon: Users,
          },
          {
            id: 'earnings',
            label: 'Earnings & Payout Statements',
            icon: IndianRupee,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = reportTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setReportTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                active
                  ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                  : 'bg-white text-[#4B6360] border-[#DCE6E0] hover:bg-[#F3F8F7]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Sub-Tab 1: Consultation Statistics & Volume Chart */}
      {reportTab === 'sessions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-[#162A28]">
                  Session Volume &amp; Earnings Trend
                </h4>
                <p className="text-xs text-[#5E7471]">
                  Completed, upcoming &amp; cancelled sessions breakdown
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl bg-[#F4F8F7] p-1 border border-[#DCE8E4]">
                  {[
                    { id: 'weekly', label: 'Weekly' },
                    { id: 'monthly', label: 'Monthly' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGranularity(g.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        granularity === g.id
                          ? 'bg-[#0F766E] text-white'
                          : 'text-[#4B6360]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleExportSessionsCSV}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <TherapistSessionVolumeChart rows={chartRows} />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Consultation Channel Breakdown
              </h4>
              <p className="text-xs text-[#5E7471]">
                Distribution across Video, Audio &amp; Chat consultations
              </p>
            </div>

            <div className="space-y-3">
              {modeBreakdown.map((m) => (
                <div
                  key={m.mode}
                  className="p-3 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#162A28]">
                      {m.mode} Consultations
                    </span>
                    <span className="font-semibold text-[#0F766E]">
                      {m.count} sessions ({m.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E8EFEA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F766E]"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-[#F2F9F7] border border-[#D4E6E2] text-xs space-y-1">
              <p className="font-bold text-[#162A28]">Clinical Quality Metrics</p>
              <p className="text-[#4B6360]">
                Average Duration:{' '}
                <strong>{therapist.stats?.avgDurationMins || 50} mins</strong> •
                Client Rating: <strong>{therapist.rating || 4.9} ★</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Customer-Wise Consultation History */}
      {reportTab === 'customers' && (
        <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
          <div className="p-4 border-b border-[#E2ECE9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Customer-Wise Consultation History
              </h4>
              <p className="text-xs text-[#5E7471]">
                Session ledger, notes maintained &amp; total consultation value per
                client
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7D948F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder="Search client..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <button
                type="button"
                onClick={handleExportClientsCSV}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6FAF9] border-b border-[#E2ECE9] text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Sessions</th>
                  <th className="py-3.5 px-4">Completed / Queued / Cancelled</th>
                  <th className="py-3.5 px-4">Notes &amp; Docs</th>
                  <th className="py-3.5 px-4">Value</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3F1] text-xs">
                {customerHistoryRows.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFDFC]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={c.name}
                          src={c.avatarUrl}
                          color="#0F766E"
                          size="sm"
                        />
                        <div>
                          <p className="font-bold text-[#162A28]">{c.name}</p>
                          <p className="text-[11px] text-[#5E7471]">
                            {c.id} • {c.primaryConcern}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#162A28]">
                      {c.totalClientSessions}
                      <span className="block text-[11px] font-normal text-[#5E7471]">
                        Last: {c.lastSessionDate}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-emerald-700 font-semibold">
                        {c.completedSessions} done
                      </span>{' '}
                      •{' '}
                      <span className="text-sky-700 font-semibold">
                        {c.upcomingSessions} upcoming
                      </span>{' '}
                      •{' '}
                      <span className="text-rose-600 font-semibold">
                        {c.cancelledSessions} cancelled
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#162A28]">
                        {c.reportsCount} reports
                      </span>
                      <span className="block text-[11px] text-[#0F766E]">
                        {c.docsCount} Rx / docs shared
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#162A28]">
                      {formatINR(c.billedAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenClientHistory?.(c.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] text-[11px] font-semibold cursor-pointer"
                      >
                        Inspect History →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Earnings & Payout Statistics */}
      {reportTab === 'earnings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
            <div className="p-4 border-b border-[#E2ECE9] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-[#162A28]">
                  Clinician Payout Statements
                </h4>
                <p className="text-xs text-[#5E7471]">
                  Live settlement sync with Admin Financial Operations (85% net
                  clinician share)
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportPayoutsCSV}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Payouts CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6FAF9] border-b border-[#E2ECE9] text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                    <th className="py-3.5 px-4">Payout Cycle</th>
                    <th className="py-3.5 px-4">Sessions</th>
                    <th className="py-3.5 px-4">Gross Amount</th>
                    <th className="py-3.5 px-4">Platform Fee (15%)</th>
                    <th className="py-3.5 px-4">Net Payable</th>
                    <th className="py-3.5 px-4">Account</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3F1] text-xs">
                  {myPayouts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#5E7471]">
                        No payout cycles generated yet.
                      </td>
                    </tr>
                  ) : (
                    myPayouts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FAFDFC]">
                        <td className="py-3.5 px-4 font-bold text-[#162A28]">
                          {p.cycle}
                          <span className="block text-[11px] font-normal text-[#5E7471]">
                            {p.id}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold">
                          {p.sessionsCount}
                        </td>
                        <td className="py-3.5 px-4">{formatINR(p.grossAmount)}</td>
                        <td className="py-3.5 px-4 text-[#5E7471]">
                          -{formatINR(p.platformFee)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#0F766E]">
                          {formatINR(p.netPayable)}
                        </td>
                        <td className="py-3.5 px-4 text-[#5E7471]">
                          {p.payoutMethod} ({p.accountMasked})
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={p.status} />
                          {p.settledDate && (
                            <span className="block text-[10px] text-[#5E7471] mt-0.5">
                              Settled {p.settledDate}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
            <div className="p-4 border-b border-[#E2ECE9]">
              <h4 className="text-base font-bold text-[#162A28]">
                Recent Client Payment Ledger
              </h4>
              <p className="text-xs text-[#5E7471]">
                Individual consultations &amp; package purchases linked to you
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6FAF9] border-b border-[#E2ECE9] text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                    <th className="py-3 px-4">Transaction</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Consultation / Package</th>
                    <th className="py-3 px-4">Gross Fee</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3F1] text-xs">
                  {myTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#5E7471]">
                        No client transactions linked yet.
                      </td>
                    </tr>
                  ) : (
                    myTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-[#FAFDFC]">
                        <td className="py-3 px-4 font-bold text-[#162A28]">
                          {t.id}
                          <span className="block text-[11px] font-normal text-[#5E7471]">
                            {t.date}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold">
                          {t.customerName}
                        </td>
                        <td className="py-3 px-4 text-[#4B6360]">{t.item}</td>
                        <td className="py-3 px-4 font-bold">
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
        </div>
      )}
    </div>
  );
}

/* =========================================================
   4.A THERAPIST PROFILE & CERTIFICATES MANAGEMENT
   ========================================================= */
export function TherapistProfile({ therapist, onUpdateProfile, onNotify }) {
  const [form, setForm] = useState({
    name: therapist.name || '',
    email: therapist.email || '',
    phone: therapist.phone || '',
    avatarUrl: therapist.avatarUrl || '',
    licenseNumber: therapist.licenseNumber || '',
    experienceYears: therapist.experienceYears || 5,
    availabilityStatus: therapist.availabilityStatus || 'Available',
    sessionFee: therapist.sessionFee || 1599,
    slotIntervalMins: therapist.slotIntervalMins || 60,
    bio: therapist.bio || '',
    languages: therapist.languages || ['English'],
    modes: therapist.modes || ['Video'],
    qualifications: therapist.qualifications || [],
    specializations: therapist.specializations || [],
    certificates: therapist.certificates || [],
  });

  const [newQual, setNewQual] = useState('');
  const [newSpec, setNewSpec] = useState('');
  const [newLang, setNewLang] = useState('');

  // Certificate upload modal / inline form
  const [certForm, setCertForm] = useState({
    title: '',
    issuer: '',
    year: '2026',
    fileName: '',
    fileDataUrl: '',
  });
  const [previewCert, setPreviewCert] = useState(null);

  const toggleArrayValue = (key, value) => {
    setForm((prev) => {
      const exists = prev[key].includes(value);
      if (exists && prev[key].length === 1 && key === 'modes') {
        onNotify('Select at least one consultation mode', 'warning');
        return prev;
      }
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  };

  const handleAddTag = (key, value, clearFn) => {
    const clean = value.trim();
    if (!clean) return;
    if (form[key].includes(clean)) {
      onNotify(`"${clean}" is already listed`, 'warning');
      return;
    }
    setForm((prev) => ({ ...prev, [key]: [...prev[key], clean] }));
    clearFn('');
  };

  const handleCertificateFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCertForm((prev) => ({
        ...prev,
        fileName: file.name,
        title: prev.title || file.name.replace(/\.[^.]+$/, ''),
        fileDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddCertificate = (e) => {
    e.preventDefault();
    if (!certForm.title.trim()) {
      onNotify('Please enter a certificate title', 'warning');
      return;
    }
    const newCert = {
      id: `CERT-${Date.now().toString().slice(-4)}`,
      title: certForm.title.trim(),
      issuer: certForm.issuer.trim() || 'Accredited Clinical Board',
      year: certForm.year.trim() || '2026',
      verified: false,
      fileName: certForm.fileName || `${certForm.title.trim().replace(/\s+/g, '_')}.pdf`,
      fileDataUrl: certForm.fileDataUrl || '',
    };
    const nextCerts = [...form.certificates, newCert];
    setForm((prev) => ({ ...prev, certificates: nextCerts }));
    onUpdateProfile({ certificates: nextCerts });
    setCertForm({
      title: '',
      issuer: '',
      year: '2026',
      fileName: '',
      fileDataUrl: '',
    });
    onNotify(`Certificate "${newCert.title}" uploaded to your profile`);
  };

  const handleRemoveCertificate = (certId) => {
    const nextCerts = form.certificates.filter((c) => c.id !== certId);
    setForm((prev) => ({ ...prev, certificates: nextCerts }));
    onUpdateProfile({ certificates: nextCerts });
    onNotify('Certificate removed');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateProfile({
      name: form.name.trim() || therapist.name,
      email: form.email.trim() || therapist.email,
      phone: form.phone.trim(),
      avatarUrl: form.avatarUrl,
      licenseNumber: form.licenseNumber.trim(),
      experienceYears: Number(form.experienceYears) || 1,
      availabilityStatus: form.availabilityStatus,
      sessionFee: Number(form.sessionFee) || 1599,
      slotIntervalMins: Number(form.slotIntervalMins) || 60,
      bio: form.bio.trim(),
      languages: form.languages,
      modes: form.modes,
      qualifications: form.qualifications,
      specializations: form.specializations,
      certificates: form.certificates,
    });
    onNotify('Therapist profile & consultation details saved!');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personal & Professional Details */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EFEA] pb-4">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Personal &amp; Professional Profile
              </h4>
              <p className="text-xs text-[#5E7471]">
                Changes sync live with Public Therapist Directory &amp; Client Booking
              </p>
            </div>
            <StatusBadge status={therapist.status === 'approved' ? 'Verified' : 'Pending'} />
          </div>

          <PhotoUploadField
            label="Profile Photo"
            value={form.avatarUrl}
            name={form.name}
            color={therapist.avatarColor}
            onChange={(url) => {
              setForm((prev) => ({ ...prev, avatarUrl: url }));
              onUpdateProfile({ avatarUrl: url });
              onNotify(
                url
                  ? 'Profile photo updated!'
                  : 'Profile photo removed (using initials)'
              );
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Full Name &amp; Title
              </label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Professional Email
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                RCI / Clinical License Number
              </label>
              <input
                type="text"
                value={form.licenseNumber}
                onChange={(e) =>
                  setForm({ ...form, licenseNumber: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Years of Clinical Experience
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.experienceYears}
                onChange={(e) =>
                  setForm({ ...form, experienceYears: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Availability Status
              </label>
              <select
                value={form.availabilityStatus}
                onChange={(e) =>
                  setForm({ ...form, availabilityStatus: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="Available">Available</option>
                <option value="In Session">In Session</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Clinical Bio &amp; Therapeutic Approach
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>

          {/* Languages */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#3C5048]">
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" /> Languages Spoken
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...LANGUAGE_OPTIONS, ...form.languages])).map(
                (lang) => {
                  const active = form.languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleArrayValue('languages', lang)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F8FAF9] text-[#4B6360] border-[#DCE6E0]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                }
              )}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                placeholder="Add another language..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs"
              />
              <button
                type="button"
                onClick={() => handleAddTag('languages', newLang, setNewLang)}
                className="px-3 py-1.5 rounded-xl bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Right: Qualifications, Specializations & Consultation Details */}
        <div className="lg:col-span-5 space-y-6">
          {/* Consultation Details */}
          <div className="bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#0F766E]" />
              <h4 className="text-base font-bold text-[#162A28]">
                Consultation Details
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Session Fee (₹ INR)
                </label>
                <input
                  required
                  type="number"
                  min={300}
                  step={50}
                  value={form.sessionFee}
                  onChange={(e) =>
                    setForm({ ...form, sessionFee: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Slot Interval Duration
                </label>
                <select
                  value={form.slotIntervalMins}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slotIntervalMins: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes (1 hr)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-2">
                Consultation Modes Offered
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Video', 'Audio', 'Chat'].map((m) => {
                  const checked = form.modes.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleArrayValue('modes', m)}
                      className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        checked
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#FAFDFC] text-[#4B6360] border-[#DCE6E0]'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Qualifications & Specializations */}
          <div className="bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#0F766E]" />
                <h4 className="text-sm font-bold text-[#162A28]">
                  Academic Qualifications
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.qualifications.map((q) => (
                  <span
                    key={q}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold"
                  >
                    {q}
                    <button
                      type="button"
                      onClick={() => toggleArrayValue('qualifications', q)}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newQual}
                  onChange={(e) => setNewQual(e.target.value)}
                  placeholder="e.g. M.Phil Clinical Psychology"
                  className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleAddTag('qualifications', newQual, setNewQual)
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6EFEA] space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5B5F97]" />
                <h4 className="text-sm font-bold text-[#162A28]">
                  Clinical Specializations
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(
                  new Set([
                    ...SPECIALIZATION_SUGGESTIONS,
                    ...form.specializations,
                  ])
                ).map((sp) => {
                  const active = form.specializations.includes(sp);
                  return (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => toggleArrayValue('specializations', sp)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#EEF0FA] text-[#454880] border-[#BFC4EA]'
                          : 'bg-[#F8FAF9] text-[#5E7471] border-[#DCE6E0]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {sp}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newSpec}
                  onChange={(e) => setNewSpec(e.target.value)}
                  placeholder="Add custom specialization..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleAddTag('specializations', newSpec, setNewSpec)
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#EEF0FA] text-[#454880] text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-xs cursor-pointer"
            >
              Save Profile &amp; Consultation Settings
            </button>
          </div>
        </div>
      </form>

      {/* Certificates & Credentials Manager */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-5">
        <div>
          <h4 className="text-base font-bold text-[#162A28]">
            Licenses &amp; Relevant Certificates
          </h4>
          <p className="text-xs text-[#5E7471]">
            Upload degrees, RCI registration documents, and specialty certificates
            (PDF, JPG, PNG)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {form.certificates.length === 0 ? (
              <p className="text-xs text-[#5E7471] py-8 text-center border border-dashed border-[#D8E7E4] rounded-xl">
                No certificates uploaded yet. Add your clinical credentials on the
                right.
              </p>
            ) : (
              form.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3.5 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-bold text-[#162A28]">
                          {cert.title}
                        </p>
                        <StatusBadge
                          status={cert.verified ? 'Verified' : 'Pending'}
                        />
                      </div>
                      <p className="text-[11px] text-[#5E7471] mt-0.5">
                        {cert.issuer} • {cert.year} • {cert.fileName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE6E0] bg-white hover:bg-[#F3F8F7] text-[11px] font-semibold text-[#162A28] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveCertificate(cert.id)}
                      className="p-1.5 rounded-lg text-[#7D948F] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddCertificate}
            className="lg:col-span-5 p-4 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] space-y-3"
          >
            <h5 className="text-xs font-bold text-[#162A28]">
              Upload New Certificate
            </h5>
            <div>
              <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
                Certificate / Degree Title *
              </label>
              <input
                type="text"
                value={certForm.title}
                onChange={(e) =>
                  setCertForm({ ...certForm, title: e.target.value })
                }
                placeholder="e.g. Trauma-Focused CBT Certification"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
                  Issuing Institute / Board
                </label>
                <input
                  type="text"
                  value={certForm.issuer}
                  onChange={(e) =>
                    setCertForm({ ...certForm, issuer: e.target.value })
                  }
                  placeholder="e.g. RCI / NIMHANS"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#3C5048] mb-1">
                  Year
                </label>
                <input
                  type="text"
                  value={certForm.year}
                  onChange={(e) =>
                    setCertForm({ ...certForm, year: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] bg-white text-xs"
                />
              </div>
            </div>
            <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#9ECAC0] bg-white hover:bg-[#EFF8F6] text-xs font-semibold text-[#0F766E] cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>
                {certForm.fileName
                  ? `Selected: ${certForm.fileName}`
                  : 'Choose PDF / Image File'}
              </span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={handleCertificateFile}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
            >
              Add Certificate to Profile
            </button>
          </form>
        </div>
      </div>

      {/* Certificate Preview Modal */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.title || 'Certificate Preview'}
        subtitle={
          previewCert
            ? `${previewCert.issuer} • ${previewCert.year} • ${previewCert.fileName}`
            : ''
        }
        maxWidth="max-w-lg"
      >
        {previewCert && (
          <div className="space-y-4">
            {previewCert.fileDataUrl?.startsWith('data:image/') ? (
              <img
                src={previewCert.fileDataUrl}
                alt={previewCert.title}
                className="w-full max-h-80 object-contain rounded-xl border border-[#E2ECE9] bg-[#F8FAF9]"
              />
            ) : (
              <div className="p-6 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] text-center space-y-2">
                <FileText className="w-10 h-10 text-[#0F766E] mx-auto" />
                <p className="text-sm font-bold text-[#162A28]">
                  {previewCert.fileName}
                </p>
                <p className="text-xs text-[#5E7471]">
                  Issued by {previewCert.issuer} ({previewCert.year})
                </p>
                <p className="text-[11px] text-[#0F766E] font-semibold">
                  {previewCert.verified
                    ? 'Verified by SereneCare Clinical Compliance'
                    : 'Uploaded — queued for Admin credential review'}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
