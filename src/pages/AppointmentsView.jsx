import React, { useMemo, useState } from 'react';
import {
  Video,
  Phone,
  MessageSquare,
  Search,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  Plus,
  RefreshCw,
  Users,
  CalendarClock,
  AlertCircle,
} from 'lucide-react';
import {
  Modal,
  StatCard,
  StatusBadge,
} from '../components/common/UI';
import { formatINR } from '../utils/format';
import { getTherapistSlotsForDate } from '../utils/schedule';
import { GoogleMeetActions } from '../components/common/GoogleMeetLink';

const MODE_ICON = {
  Video: Video,
  Audio: Phone,
  Chat: MessageSquare,
};

export function AppointmentsView({
  appointments,
  therapists,
  customers,
  packages,
  globalSearch,
  onCreateAppointment,
  onRescheduleAppointment,
  onUpdateAppointmentStatus,
  onNotify,
}) {
  const [subTab, setSubTab] = useState('all'); // 'all' | 'calendar' | 'customerHistory' | 'monitor'
  const [statusFilter, setStatusFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [therapistFilter, setTherapistFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  // Calendar & Slot Monitor state
  const [calendarTherapistId, setCalendarTherapistId] = useState(
    therapists.find((t) => t.status === 'approved')?.id || 'TH-101'
  );
  const [calendarDate, setCalendarDate] = useState('2026-12-11');

  // Customer-wise History state
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    customers[0]?.id || 'CU-2041'
  );

  // Manual Booking Modal
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookForm, setBookForm] = useState({
    customerId: customers[0]?.id || 'CU-2041',
    therapistId: 'TH-101',
    date: '2026-12-12',
    time: '02:00 PM',
    mode: 'Video',
    packageUsed: 'Single Session',
    topic: '',
  });

  // Reschedule Modal
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    date: '2026-12-13',
    time: '03:00 PM',
    reason: 'Client requested new slot',
  });

  // Cancel Reason Modal
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('Client requested cancellation (>24h)');

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );

  const filtered = useMemo(() => {
    return appointments.filter((apt) => {
      if (statusFilter !== 'All' && apt.status !== statusFilter) return false;
      if (modeFilter !== 'All' && apt.mode !== modeFilter) return false;
      if (therapistFilter !== 'All' && apt.therapistId !== therapistFilter)
        return false;
      if (query) {
        const hay = [
          apt.id,
          apt.customerName,
          apt.therapistName,
          apt.topic,
          apt.packageUsed,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystackMatch(hay, query)) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, modeFilter, therapistFilter, query]);

  const counts = {
    total: appointments.length,
    upcoming: appointments.filter(
      (a) => a.status === 'Upcoming' || a.status === 'Live Now'
    ).length,
    rescheduled: appointments.filter(
      (a) => a.status === 'Rescheduled' || Boolean(a.rescheduledFrom)
    ).length,
    cancelled: appointments.filter((a) => a.status === 'Cancelled').length,
  };

  // Slots dynamically derived from selected therapist's weeklyAvailability + appointments
  const selectedCalendarTherapist = useMemo(
    () => therapists.find((t) => t.id === calendarTherapistId) || approvedTherapists[0],
    [therapists, calendarTherapistId, approvedTherapists]
  );

  const calendarSchedule = useMemo(
    () =>
      getTherapistSlotsForDate(selectedCalendarTherapist, calendarDate, appointments),
    [selectedCalendarTherapist, calendarDate, appointments]
  );

  const slotStatusList = calendarSchedule.slots;

  const bookTherapist = useMemo(
    () => therapists.find((t) => t.id === bookForm.therapistId),
    [therapists, bookForm.therapistId]
  );

  const bookSlotSchedule = useMemo(
    () => getTherapistSlotsForDate(bookTherapist, bookForm.date, appointments),
    [bookTherapist, bookForm.date, appointments]
  );

  const rescheduleTherapist = useMemo(
    () =>
      rescheduleTarget
        ? therapists.find((t) => t.id === rescheduleTarget.therapistId)
        : null,
    [therapists, rescheduleTarget]
  );

  const rescheduleSlotSchedule = useMemo(
    () =>
      rescheduleTherapist
        ? getTherapistSlotsForDate(
            rescheduleTherapist,
            rescheduleForm.date,
            appointments
          )
        : { dayKey: '', ranges: [], slots: [] },
    [rescheduleTherapist, rescheduleForm.date, appointments]
  );

  const customerHistoryList = useMemo(() => {
    return appointments.filter((a) => a.customerId === selectedCustomerId);
  }, [appointments, selectedCustomerId]);

  const activityMonitorList = useMemo(() => {
    return appointments.filter(
      (a) =>
        a.status === 'Cancelled' ||
        a.status === 'Rescheduled' ||
        Boolean(a.rescheduledFrom) ||
        a.status === 'Live Now'
    );
  }, [appointments]);

  const openBookWithPrefill = (therapistId, date, time) => {
    const tId = therapistId || bookForm.therapistId;
    const targetDate = date || bookForm.date;
    const th = therapists.find((t) => t.id === tId);
    const computed = getTherapistSlotsForDate(th, targetDate, appointments);
    const firstAvailable =
      computed.slots.find((s) => !s.occupied)?.slot ||
      computed.slots[0]?.slot ||
      '';
    setBookForm((prev) => ({
      ...prev,
      therapistId: tId,
      date: targetDate,
      time: time || firstAvailable,
    }));
    setBookModalOpen(true);
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === bookForm.customerId);
    const therapist = therapists.find((t) => t.id === bookForm.therapistId);
    onCreateAppointment({
      customerId: customer?.id || 'CU-2041',
      customerName: customer?.name || 'Client',
      therapistId: therapist?.id || 'TH-101',
      therapistName: therapist?.name || 'Dr. Ananya Sharma',
      date: bookForm.date,
      time: bookForm.time,
      mode: bookForm.mode,
      packageUsed: bookForm.packageUsed,
      amount: therapist?.sessionFee || 1599,
      topic: bookForm.topic || 'Admin Scheduled Consultation',
    });
    setBookModalOpen(false);
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    onRescheduleAppointment(rescheduleTarget.id, {
      date: rescheduleForm.date,
      time: rescheduleForm.time,
      rescheduledFrom: `${rescheduleTarget.date} ${rescheduleTarget.time}`,
      rescheduleReason: rescheduleForm.reason,
    });
    setRescheduleTarget(null);
  };

  const handleCancelSubmit = (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    onUpdateAppointmentStatus(cancelTarget.id, 'Cancelled', {
      cancellationReason: cancelReason,
    });
    setCancelTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="All Appointments"
          value={counts.total}
          subtitle="current schedule pool"
          icon={Calendar}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Live & Upcoming"
          value={counts.upcoming}
          subtitle="active consultation queue"
          icon={CalendarClock}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
        <StatCard
          title="Rescheduled Bookings"
          value={counts.rescheduled}
          subtitle="slot adjustments tracked"
          icon={RefreshCw}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Cancelled Sessions"
          value={counts.cancelled}
          subtitle="monitored with reasons"
          icon={AlertCircle}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Sub-navigation + Manual Booking Button */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Appointments', icon: Calendar },
            { id: 'calendar', label: 'Therapist Calendar & Slots', icon: Clock },
            { id: 'customerHistory', label: 'Customer-wise History', icon: Users },
            {
              id: 'monitor',
              label: `Reschedule & Cancel Monitor (${activityMonitorList.length})`,
              icon: RefreshCw,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  subTab === tab.id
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
          onClick={() => openBookWithPrefill()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs sm:text-sm font-semibold cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      {/* SUB-TAB 1: View All Appointments */}
      {subTab === 'all' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                'All',
                'Requested',
                'Live Now',
                'Upcoming',
                'Rescheduled',
                'Completed',
                'Cancelled',
              ].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={therapistFilter}
                onChange={(e) => setTherapistFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs bg-white"
              >
                <option value="All">All Therapists</option>
                {approvedTherapists.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs bg-white"
              >
                <option value="All">All Modes</option>
                <option value="Video">Video</option>
                <option value="Audio">Audio</option>
                <option value="Chat">Chat</option>
              </select>

              <div className="relative w-56">
                <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search ID, client, topic..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                    <th className="py-3.5 px-5">Booking ID & Topic</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Therapist</th>
                    <th className="py-3.5 px-4">Schedule & Mode</th>
                    <th className="py-3.5 px-4">Package / Fee</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0] text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-sm text-[#62756D]"
                      >
                        No appointments match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((apt) => {
                      const ModeIcon = MODE_ICON[apt.mode] || Video;
                      const canModify =
                        apt.status === 'Upcoming' ||
                        apt.status === 'Live Now' ||
                        apt.status === 'Rescheduled';
                      return (
                        <tr
                          key={apt.id}
                          className="hover:bg-[#FAFDFB] transition-colors"
                        >
                          <td className="py-4 px-5">
                            <p className="font-semibold text-[#172721]">{apt.id}</p>
                            <p className="text-xs text-[#62756D] mt-0.5">
                              {apt.topic}
                            </p>
                          </td>
                          <td className="py-4 px-4 font-medium text-[#172721]">
                            {apt.customerName}
                          </td>
                          <td className="py-4 px-4 text-[#344A41]">
                            {apt.therapistName}
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-xs font-semibold text-[#172721]">
                              {apt.date} • {apt.time}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] font-medium mt-0.5">
                              <ModeIcon className="w-3.5 h-3.5" /> {apt.mode}{' '}
                              Consultation
                            </span>
                            {['Upcoming', 'Rescheduled', 'Live Now', 'Requested'].includes(
                              apt.status
                            ) && (
                              <div className="mt-1.5">
                                <GoogleMeetActions
                                  appointment={apt}
                                  label="Google Meet"
                                  variant="soft"
                                  compact
                                  onCopied={(msg) => onNotify?.(msg)}
                                />
                              </div>
                            )}
                            {apt.startedAt && (
                              <p className="text-[10px] text-[#5E7471] mt-1">
                                Meet Started: {apt.startedAt}
                                {apt.endedAt ? ` • End: ${apt.endedAt}` : ''}
                                {apt.actualDurationMins
                                  ? ` (${apt.actualDurationMins}m)`
                                  : ''}
                              </p>
                            )}
                            {apt.rescheduledFrom && (
                              <p className="text-[11px] text-indigo-600 mt-0.5">
                                Moved from {apt.rescheduledFrom}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-semibold text-[#172721]">
                              {formatINR(apt.amount)}
                            </p>
                            <p className="text-[11px] text-[#62756D]">
                              {apt.packageUsed}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <StatusBadge status={apt.status} />
                          </td>
                          <td className="py-4 px-5 text-right">
                            {canModify ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  title="Reschedule Slot"
                                  onClick={() => {
                                    setRescheduleTarget(apt);
                                    setRescheduleForm({
                                      date: apt.date,
                                      time: apt.time,
                                      reason: 'Admin rescheduled slot',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 cursor-pointer"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </button>
                                <button
                                  title="Mark Completed"
                                  onClick={() =>
                                    onUpdateAppointmentStatus(apt.id, 'Completed')
                                  }
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button
                                  title="Cancel Session"
                                  onClick={() => {
                                    setCancelTarget(apt);
                                    setCancelReason(
                                      'Cancelled by admin as per request'
                                    );
                                  }}
                                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-[#8D9E97]">
                                {apt.cancellationReason ? 'Cancelled' : 'Archived'}
                              </span>
                            )}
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
      )}

      {/* SUB-TAB 2: Therapist-wise Appointment Calendar & Available/Occupied Time Slots */}
      {subTab === 'calendar' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEF3F0]">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Therapist-wise Calendar & Slot Availability
              </h4>
              <p className="text-xs text-[#62756D]">
                Monitor occupied vs available time slots — click any available slot to book manually
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={calendarTherapistId}
                onChange={(e) => setCalendarTherapistId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm bg-white font-medium"
              >
                {approvedTherapists.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.availabilityStatus})
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={calendarDate}
                onChange={(e) => setCalendarDate(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available (
                {slotStatusList.filter((s) => !s.occupied).length})
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-800 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Occupied (
                {slotStatusList.filter((s) => s.occupied).length})
              </span>
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#F3F7F5] text-[#0F766E] font-semibold">
              {calendarSchedule.dayKey} Shift:{' '}
              {calendarSchedule.ranges.length > 0
                ? calendarSchedule.ranges.join(' , ')
                : 'Off Day / No Shift'}
            </span>
          </div>

          {slotStatusList.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-[#DCE6E0] bg-[#FAFDFB]">
              <Clock className="w-8 h-8 text-[#7B9188] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#172721]">
                {selectedCalendarTherapist?.name} is Unavailable on {calendarSchedule.dayKey}
              </p>
              <p className="text-xs text-[#62756D] mt-1">
                No weekly availability configured for {calendarSchedule.dayKey}. Select another date or update therapist availability.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {slotStatusList.map(({ slot, occupied, booking }) => (
                <div
                  key={slot}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between min-h-[120px] ${
                    occupied
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-[#F6FAF8] border-[#D3E5DC] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#172721]">{slot}</span>
                    <StatusBadge status={occupied ? 'Occupied' : 'Available'} />
                  </div>

                  {occupied && booking ? (
                    <div className="mt-3 text-xs">
                      <p className="font-semibold text-[#172721] truncate">
                        {booking.customerName}
                      </p>
                      <p className="text-[#62756D] truncate">
                        {booking.mode} • {booking.id}
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() =>
                        openBookWithPrefill(calendarTherapistId, calendarDate, slot)
                      }
                      className="mt-3 w-full py-1.5 rounded-xl bg-white border border-[#C6DDD1] hover:bg-[#0F766E] hover:text-white text-[#0F766E] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      + Assign Slot
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: Customer-wise Appointment History */}
      {subTab === 'customerHistory' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EEF3F0]">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Customer-wise Appointment History
              </h4>
              <p className="text-xs text-[#62756D]">
                Inspect full booking timeline for any registered client
              </p>
            </div>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white font-medium"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>

          {customerHistoryList.length === 0 ? (
            <p className="text-sm text-[#62756D] py-10 text-center border border-dashed border-[#DCE6E0] rounded-xl">
              No appointments found for this customer.
            </p>
          ) : (
            <div className="space-y-2.5">
              {customerHistoryList.map((apt) => {
                const ModeIcon = MODE_ICON[apt.mode] || Video;
                return (
                  <div
                    key={apt.id}
                    className="p-4 rounded-xl border border-[#E5ECE8] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#EFF6F2] text-[#0F766E] flex items-center justify-center shrink-0">
                        <ModeIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#172721]">
                          {apt.id} • {apt.therapistName}
                        </p>
                        <p className="text-xs text-[#62756D]">
                          {apt.date} at {apt.time} • {apt.mode} • {apt.topic}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-[#172721]">
                        {formatINR(apt.amount)}
                      </span>
                      <StatusBadge status={apt.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: Booking, Cancellation & Rescheduling Monitor */}
      {subTab === 'monitor' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
          <div>
            <h4 className="text-base font-bold text-[#172721]">
              Booking, Cancellation & Rescheduling Monitor
            </h4>
            <p className="text-xs text-[#62756D]">
              Live audit feed of rescheduled sessions, cancellations and active calls
            </p>
          </div>
          <div className="space-y-3">
            {activityMonitorList.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-xl border border-[#E5ECE8] bg-[#FAFDFB] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#172721]">
                      {apt.id}
                    </span>
                    <StatusBadge status={apt.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#172721] mt-1">
                    {apt.customerName} with {apt.therapistName}
                  </p>
                  <p className="text-xs text-[#62756D] mt-0.5">
                    Current Slot: {apt.date} {apt.time}
                    {apt.rescheduledFrom
                      ? ` • Rescheduled from ${apt.rescheduledFrom} (${apt.rescheduleReason})`
                      : ''}
                    {apt.cancellationReason
                      ? ` • Reason: ${apt.cancellationReason}`
                      : ''}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#0F766E]">
                  {apt.packageUsed}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Booking Modal */}
      <Modal
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title="Manually Book Appointment"
        subtitle="Authorized admin booking for client consultation"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleBookSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Customer
            </label>
            <select
              value={bookForm.customerId}
              onChange={(e) =>
                setBookForm({ ...bookForm, customerId: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Therapist
            </label>
            <select
              value={bookForm.therapistId}
              onChange={(e) => {
                const nextId = e.target.value;
                const th = therapists.find((t) => t.id === nextId);
                const nextSchedule = getTherapistSlotsForDate(
                  th,
                  bookForm.date,
                  appointments
                );
                const nextSlot =
                  nextSchedule.slots.find((s) => !s.occupied)?.slot || '';
                setBookForm({ ...bookForm, therapistId: nextId, time: nextSlot });
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              {approvedTherapists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({formatINR(t.sessionFee)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Date
              </label>
              <input
                required
                type="date"
                value={bookForm.date}
                onChange={(e) => {
                  const nextDate = e.target.value;
                  const nextSchedule = getTherapistSlotsForDate(
                    bookTherapist,
                    nextDate,
                    appointments
                  );
                  const nextSlot =
                    nextSchedule.slots.find((s) => !s.occupied)?.slot || '';
                  setBookForm({ ...bookForm, date: nextDate, time: nextSlot });
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Time Slot ({bookSlotSchedule.dayKey})
              </label>
              <select
                required
                value={bookForm.time}
                onChange={(e) => setBookForm({ ...bookForm, time: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                {bookSlotSchedule.slots.length === 0 ? (
                  <option value="">No shifts on {bookSlotSchedule.dayKey}</option>
                ) : (
                  bookSlotSchedule.slots.map((s) => (
                    <option key={s.slot} value={s.slot} disabled={s.occupied}>
                      {s.slot} {s.occupied ? '(Occupied)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Consultation Mode
              </label>
              <select
                value={bookForm.mode}
                onChange={(e) => setBookForm({ ...bookForm, mode: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="Video">Video</option>
                <option value="Audio">Audio</option>
                <option value="Chat">Chat</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Package / Billing
              </label>
              <select
                value={bookForm.packageUsed}
                onChange={(e) =>
                  setBookForm({ ...bookForm, packageUsed: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="Single Session">Single Session</option>
                {(packages || []).map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Session Topic / Notes
            </label>
            <input
              type="text"
              value={bookForm.topic}
              onChange={(e) => setBookForm({ ...bookForm, topic: e.target.value })}
              placeholder="e.g., Follow-up CBT Check-in"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
            <button
              type="button"
              onClick={() => setBookModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] text-white cursor-pointer"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule ${rescheduleTarget?.id || ''}`}
        subtitle={`${rescheduleTarget?.customerName || ''} with ${
          rescheduleTarget?.therapistName || ''
        }`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                New Date
              </label>
              <input
                required
                type="date"
                value={rescheduleForm.date}
                onChange={(e) => {
                  const nextDate = e.target.value;
                  const nextSchedule = getTherapistSlotsForDate(
                    rescheduleTherapist,
                    nextDate,
                    appointments
                  );
                  const nextSlot =
                    nextSchedule.slots.find((s) => !s.occupied)?.slot || '';
                  setRescheduleForm({
                    ...rescheduleForm,
                    date: nextDate,
                    time: nextSlot,
                  });
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                New Time Slot ({rescheduleSlotSchedule.dayKey})
              </label>
              <select
                required
                value={rescheduleForm.time}
                onChange={(e) =>
                  setRescheduleForm({ ...rescheduleForm, time: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                {rescheduleSlotSchedule.slots.length === 0 ? (
                  <option value="">
                    No shifts on {rescheduleSlotSchedule.dayKey}
                  </option>
                ) : (
                  rescheduleSlotSchedule.slots.map((s) => (
                    <option key={s.slot} value={s.slot} disabled={s.occupied}>
                      {s.slot} {s.occupied ? '(Occupied)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Reschedule Reason
            </label>
            <input
              required
              type="text"
              value={rescheduleForm.reason}
              onChange={(e) =>
                setRescheduleForm({ ...rescheduleForm, reason: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] text-white cursor-pointer"
            >
              Save New Slot
            </button>
          </div>
        </form>
      </Modal>

      {/* Cancel Session Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Cancel Appointment ${cancelTarget?.id || ''}`}
        subtitle="Cancellation reason will be logged for policy & refund audit"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Cancellation Reason
            </label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              <option value="Client requested cancellation (>24h)">
                Client requested cancellation (&gt;24h)
              </option>
              <option value="Last-minute client cancellation (<12h)">
                Last-minute client cancellation (&lt;12h)
              </option>
              <option value="Therapist unavailable / leave">
                Therapist unavailable / leave
              </option>
              <option value="Admin schedule adjustment">
                Admin schedule adjustment
              </option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Keep Booking
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              Confirm Cancellation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function haystackMatch(hay, query) {
  return hay.includes(query);
}
