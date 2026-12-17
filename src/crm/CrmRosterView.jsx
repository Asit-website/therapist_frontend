import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Plus,
  Download,
  Users,
  Search,
  Info,
} from 'lucide-react';
import { Avatar } from '../components/common/UI';
import { getTherapistSlotsForDate, parseTimeToMinutes } from '../utils/schedule';
import { downloadCSV } from '../utils/format';

const ROSTER_HOURS = [
  { label: '9 AM', startMins: 9 * 60, defaultSlot: '09:00 AM' },
  { label: '10 AM', startMins: 10 * 60, defaultSlot: '10:00 AM' },
  { label: '11 AM', startMins: 11 * 60, defaultSlot: '11:00 AM' },
  { label: '12 PM', startMins: 12 * 60, defaultSlot: '12:00 PM' },
  { label: '1 PM', startMins: 13 * 60, defaultSlot: '01:00 PM' },
  { label: '2 PM', startMins: 14 * 60, defaultSlot: '02:00 PM' },
  { label: '3 PM', startMins: 15 * 60, defaultSlot: '03:00 PM' },
  { label: '4 PM', startMins: 16 * 60, defaultSlot: '04:00 PM' },
  { label: '5 PM', startMins: 17 * 60, defaultSlot: '05:00 PM' },
  { label: '6 PM', startMins: 18 * 60, defaultSlot: '06:00 PM' },
];

function shiftDate(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return [
    dt.getFullYear(),
    String(dt.getMonth() + 1).padStart(2, '0'),
    String(dt.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatReadableDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function CrmRosterView({
  therapists = [],
  appointments = [],
  onOpenNewBooking,
  onInspectBookedSlot,
  onSwitchToClients,
}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-11');
  const [query, setQuery] = useState('');

  const visibleTherapists = useMemo(() => {
    const q = query.trim().toLowerCase();
    return therapists
      .filter((t) => t.status === 'approved')
      .filter((t) => {
        if (!q) return true;
        return [t.name, ...(t.specializations || []), t.id]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [therapists, query]);

  const rosterRows = useMemo(() => {
    return visibleTherapists.map((t) => {
      const schedule = getTherapistSlotsForDate(t, selectedDate, appointments);
      const isOffDay = schedule.isBlockedDate || schedule.ranges.length === 0;

      const hourCells = ROSTER_HOURS.map((hr) => {
        const hourEnd = hr.startMins + 60;
        const slotsInHour = schedule.slots.filter((s) => {
          const mins = parseTimeToMinutes(s.slot);
          return mins != null && mins >= hr.startMins && mins < hourEnd;
        });

        const bookedItem = slotsInHour.find((s) => Boolean(s.booking));
        if (bookedItem) {
          return {
            hourLabel: hr.label,
            state: 'booked',
            slotTime: bookedItem.slot,
            booking: bookedItem.booking,
          };
        }

        const freeItem = slotsInHour.find((s) => !s.occupied);
        if (freeItem) {
          return {
            hourLabel: hr.label,
            state: 'available',
            slotTime: freeItem.slot,
            booking: null,
          };
        }

        const blockedItem = slotsInHour.find((s) => s.blocked);
        if (blockedItem || schedule.isBlockedDate) {
          return {
            hourLabel: hr.label,
            state: 'break',
            slotTime: hr.defaultSlot,
            booking: null,
          };
        }

        return {
          hourLabel: hr.label,
          state: 'off',
          slotTime: hr.defaultSlot,
          booking: null,
        };
      });

      const bookedCount = hourCells.filter((c) => c.state === 'booked').length;
      const availableCount = hourCells.filter((c) => c.state === 'available').length;

      return {
        therapist: t,
        isOffDay,
        availabilityStatus: schedule.isBlockedDate
          ? 'On Leave'
          : availableCount > 0 || bookedCount > 0
          ? 'Available'
          : 'On Break',
        hourCells,
        bookedCount,
        availableCount,
      };
    });
  }, [visibleTherapists, selectedDate, appointments]);

  const summary = useMemo(() => {
    const dayApts = appointments.filter((a) => a.date === selectedDate);
    const availableSlots = rosterRows.reduce(
      (s, r) => s + r.availableCount,
      0
    );
    const cancelledCount = dayApts.filter((a) => a.status === 'Cancelled').length;
    return {
      totalAppointments: dayApts.filter((a) => a.status !== 'Cancelled').length,
      availableSlots,
      cancelledCount,
    };
  }, [appointments, selectedDate, rosterRows]);

  const handleExportRoster = () => {
    downloadCSV(
      `therapist-roster-${selectedDate}.csv`,
      ['Therapist', 'Specialization', 'Status', ...ROSTER_HOURS.map((h) => h.label)],
      rosterRows.map((row) => [
        row.therapist.name,
        row.therapist.specializations?.[0] || 'Psychologist',
        row.availabilityStatus,
        ...row.hourCells.map((c) =>
          c.state === 'booked'
            ? `Booked (${c.booking.customerName} @ ${c.slotTime})`
            : c.state === 'available'
            ? `Available (${c.slotTime})`
            : c.state === 'break'
            ? 'Break'
            : 'Off Duty'
        ),
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar matching SS3 */}
      <div className="bg-white rounded-2xl border border-[#DCE8E3] p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#162A28]">
              Therapist Roster
            </h2>
            <p className="text-xs text-[#5E7870]">
              Live hourly slot grid synced with clinician schedules & client bookings
            </p>
          </div>
          <div className="inline-flex items-center gap-1 bg-[#F5F9F7] border border-[#DCE8E3] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
              className="p-1.5 rounded-lg hover:bg-white text-[#162A28] cursor-pointer"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <label className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-bold text-[#162A28] cursor-pointer">
              <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>{formatReadableDate(selectedDate)}</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
              className="p-1.5 rounded-lg hover:bg-white text-[#162A28] cursor-pointer"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E857D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter therapist..."
              className="pl-8 pr-3 py-2 rounded-xl border border-[#DCE8E3] bg-[#F8FBFA] text-xs w-44 focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {/* Status Legend */}
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-semibold text-[#5E7870] px-3 py-1.5 rounded-xl bg-[#F8FBFA] border border-[#E5ECE9]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              On Break
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenNewBooking({ date: selectedDate })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Appointment
          </button>
        </div>
      </div>

      {/* Hourly Therapist Roster Table */}
      <div className="bg-white rounded-2xl border border-[#DCE8E3] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1060px]">
            <thead>
              <tr className="bg-[#F6FAF8] border-b border-[#E2ECE8] text-[11px] font-bold uppercase tracking-wider text-[#5E7870]">
                <th className="py-3.5 px-4 w-56 sticky left-0 bg-[#F6FAF8] z-10">
                  Therapist
                </th>
                <th className="py-3.5 px-3 w-28">Status</th>
                {ROSTER_HOURS.map((hr) => (
                  <th key={hr.label} className="py-3.5 px-2 text-center">
                    {hr.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F1] text-xs">
              {rosterRows.map((row) => (
                <tr key={row.therapist.id} className="hover:bg-[#FAFDFC]">
                  <td className="py-3 px-4 sticky left-0 bg-white z-10 border-r border-[#EFF4F2]">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        name={row.therapist.name}
                        src={row.therapist.avatarUrl}
                        color="#0F766E"
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[#162A28] truncate">
                          {row.therapist.name}
                        </p>
                        <p className="text-[11px] text-[#5E7870] truncate">
                          {row.therapist.specializations?.[0] || 'Psychologist'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        row.availabilityStatus === 'Available'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          row.availabilityStatus === 'Available'
                            ? 'bg-emerald-500'
                            : 'bg-sky-500'
                        }`}
                      />
                      {row.availabilityStatus}
                    </span>
                  </td>

                  {row.hourCells.map((cell) => (
                    <td key={cell.hourLabel} className="p-1.5 text-center">
                      {cell.state === 'available' && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenNewBooking({
                              therapistId: row.therapist.id,
                              date: selectedDate,
                              time: cell.slotTime,
                            })
                          }
                          title={`Book ${row.therapist.name} at ${cell.slotTime}`}
                          className="w-full py-2.5 px-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 text-emerald-800 font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          Available
                        </button>
                      )}
                      {cell.state === 'booked' && (
                        <button
                          type="button"
                          onClick={() => onInspectBookedSlot(cell.booking)}
                          title={`${cell.booking.customerName} (${cell.slotTime})`}
                          className="w-full py-1.5 px-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-semibold text-[10px] leading-tight transition-colors cursor-pointer"
                        >
                          <span className="block font-bold">Booked</span>
                          <span className="block text-[9.5px] opacity-85 truncate">
                            {cell.slotTime}
                          </span>
                        </button>
                      )}
                      {cell.state === 'break' && (
                        <div className="w-full py-2.5 px-1.5 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-700 font-semibold text-[11px]">
                          Break
                        </div>
                      )}
                      {cell.state === 'off' && (
                        <div className="w-full py-2.5 px-1.5 rounded-xl bg-[#F6F8F7] text-[#9BAEA6] font-medium text-[11px]">
                          Off
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Overview & Actions matching SS3 */}
        <div className="px-5 py-3.5 bg-[#F8FBFA] border-t border-[#E2ECE8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5E7870]">
            <span className="inline-flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#0F766E]" />
              <strong>{summary.totalAppointments}</strong> Total Appointments
            </span>
            <span>•</span>
            <span>
              <strong className="text-emerald-700">
                {summary.availableSlots}
              </strong>{' '}
              Available Slots
            </span>
            <span>•</span>
            <span>
              <strong className="text-rose-600">{summary.cancelledCount}</strong>{' '}
              Cancelled
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportRoster}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#EFF4F1] text-xs font-semibold text-[#162A28] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Roster
            </button>
            <button
              type="button"
              onClick={onSwitchToClients}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              View Clients →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
