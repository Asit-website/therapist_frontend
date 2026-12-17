import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  CalendarClock,
  RefreshCw,
  XCircle,
  Stethoscope,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Avatar, Modal, StatusBadge } from '../components/common/UI';
import { GoogleMeetActions } from '../components/common/GoogleMeetLink';
import { getTherapistSlotsForDate } from '../utils/schedule';
import { formatINR } from '../utils/format';

export function CrmBookAppointmentModal({
  open,
  onClose,
  customer,
  customers = [],
  therapists = [],
  appointments = [],
  prefill = null,
  onBook,
}) {
  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );

  const [selectedCustomerId, setSelectedCustomerId] = useState(
    prefill?.customerId || customer?.id || customers[0]?.id || ''
  );
  const activeCustomer =
    customers.find((c) => c.id === selectedCustomerId) || customer || customers[0];

  const [therapistId, setTherapistId] = useState(
    prefill?.therapistId ||
      activeCustomer?.assignedTherapistId ||
      approvedTherapists[0]?.id ||
      ''
  );
  const [date, setDate] = useState(prefill?.date || '2026-12-12');
  const [time, setTime] = useState(prefill?.time || '');
  const [mode, setMode] = useState('Video');
  const [topic, setTopic] = useState(
    activeCustomer?.primaryConcern || 'Follow-up Counselling Session'
  );
  const [useCredit, setUseCredit] = useState(
    Boolean((activeCustomer?.creditsRemaining || 0) > 0)
  );

  const selectedTherapist =
    approvedTherapists.find((t) => t.id === therapistId) || approvedTherapists[0];

  const daySchedule = useMemo(() => {
    if (!selectedTherapist) return { slots: [], isBlockedDate: false };
    return getTherapistSlotsForDate(selectedTherapist, date, appointments);
  }, [selectedTherapist, date, appointments]);

  const availableSlots = daySchedule.slots.filter((s) => !s.occupied);
  const chosenSlot =
    time && availableSlots.some((s) => s.slot === time)
      ? time
      : availableSlots[0]?.slot || '';

  if (!activeCustomer) return null;

  const activePkg = (activeCustomer.purchasedPackages || []).find(
    (p) => p.status === 'Active' && p.usedSessions < p.totalSessions
  );
  const hasCredits = (activeCustomer.creditsRemaining || 0) > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedTherapist || !chosenSlot) return;
    const fee = useCredit && hasCredits ? 0 : selectedTherapist.sessionFee || 1499;
    onBook({
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      therapistId: selectedTherapist.id,
      therapistName: selectedTherapist.name,
      date,
      time: chosenSlot,
      mode,
      topic: topic.trim() || 'Scheduled Consultation',
      packageUsed:
        useCredit && hasCredits
          ? activePkg?.packageName || activeCustomer.activePackage || 'Client Credit'
          : 'Single Session',
      purchasedPackageId: useCredit && hasCredits ? activePkg?.id || null : null,
      deductCredit: Boolean(useCredit && hasCredits),
      amount: fee,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Book Appointment (CRM Desk)"
      subtitle={`Schedule consultation for ${activeCustomer.name} (${activeCustomer.id})`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!customer && (
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Select Client *
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id}) — {c.creditsRemaining} credits left
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Therapist *
            </label>
            <select
              value={therapistId}
              onChange={(e) => {
                setTherapistId(e.target.value);
                setTime('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              {approvedTherapists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({formatINR(t.sessionFee)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Appointment Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
            Available Time Slots ({daySchedule.dayKey}) *
          </label>
          {availableSlots.length === 0 ? (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
              No free slots left on {date} for {selectedTherapist?.name}. Try another date or therapist.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1">
              {availableSlots.map((item) => (
                <button
                  key={item.slot}
                  type="button"
                  onClick={() => setTime(item.slot)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    chosenSlot === item.slot
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white text-[#162A28] border-[#DCE6E0] hover:bg-[#EFF6F3]'
                  }`}
                >
                  {item.slot}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Session Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              {(selectedTherapist?.modes || ['Video', 'Audio', 'Chat']).map(
                (m) => (
                  <option key={m} value={m}>
                    {m} (Online)
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Session Focus / Topic
            </label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. CBT Check-in & Coping Tools"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F4F9F7] border border-[#DCE8E3] flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#162A28]">
              Payment / Credit Deduction
            </p>
            <p className="text-[11px] text-[#62756D]">
              Client has{' '}
              <strong className="text-[#0F766E]">
                {activeCustomer.creditsRemaining || 0} remaining credits
              </strong>
            </p>
          </div>
          {hasCredits ? (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E] cursor-pointer">
              <input
                type="checkbox"
                checked={useCredit}
                onChange={(e) => setUseCredit(e.target.checked)}
                className="accent-[#0F766E] w-4 h-4"
              />
              Deduct 1 Client Credit
            </label>
          ) : (
            <span className="text-xs font-bold text-[#162A28]">
              Pay {formatINR(selectedTherapist?.sessionFee || 1499)}
            </span>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5ECE8]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#62756D] hover:bg-[#EFF4F1] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!chosenSlot}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#0D5F59] text-white cursor-pointer disabled:opacity-45"
          >
            <CalendarPlus className="w-4 h-4" />
            Confirm Booking
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CrmManageSessionModal({
  open,
  onClose,
  customer,
  appointments = [],
  therapists = [],
  focusAppointmentId = null,
  onReschedule,
  onCancel,
}) {
  const manageableApts = useMemo(
    () =>
      appointments.filter(
        (a) =>
          a.customerId === customer?.id &&
          ['Upcoming', 'Rescheduled', 'Requested'].includes(a.status)
      ),
    [appointments, customer]
  );

  const defaultAptId =
    focusAppointmentId &&
    manageableApts.some((a) => a.id === focusAppointmentId)
      ? focusAppointmentId
      : manageableApts[0]?.id || '';

  const [selectedAptId, setSelectedAptId] = useState(defaultAptId);
  const [actionMode, setActionMode] = useState('reschedule'); // 'reschedule' | 'cancel'
  const activeApt =
    manageableApts.find((a) => a.id === selectedAptId) || manageableApts[0];

  const [newDate, setNewDate] = useState(activeApt?.date || '2026-12-13');
  const [newTime, setNewTime] = useState(activeApt?.time || '');
  const [reason, setReason] = useState('Client requested schedule change via CRM');
  const [restoreCredit, setRestoreCredit] = useState(true);

  const therapist = therapists.find((t) => t.id === activeApt?.therapistId);
  const daySchedule = useMemo(() => {
    if (!therapist) return { slots: [] };
    return getTherapistSlotsForDate(therapist, newDate, appointments);
  }, [therapist, newDate, appointments]);

  const freeSlots = daySchedule.slots.filter((s) => !s.occupied);
  const chosenTime =
    newTime && freeSlots.some((s) => s.slot === newTime)
      ? newTime
      : freeSlots[0]?.slot || '';

  if (!customer) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeApt) return;
    if (actionMode === 'reschedule') {
      if (!chosenTime) return;
      onReschedule(activeApt.id, {
        date: newDate,
        time: chosenTime,
        rescheduledFrom: `${activeApt.date} ${activeApt.time}`,
        rescheduleReason: reason.trim() || 'Rescheduled via CRM Desk',
      });
    } else {
      onCancel(customer.id, activeApt.id, {
        reason: reason.trim() || 'Cancelled via CRM Desk',
        restoreCredit,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manage Session — Cancel or Reschedule"
      subtitle={`${customer.name} (${customer.id})`}
      maxWidth="max-w-lg"
    >
      {manageableApts.length === 0 ? (
        <div className="py-6 text-center space-y-2">
          <CalendarClock className="w-8 h-8 text-[#8BA39B] mx-auto" />
          <p className="text-sm font-semibold text-[#162A28]">
            No Upcoming Bookings Found
          </p>
          <p className="text-xs text-[#62756D]">
            All appointments for this client are already completed or cancelled.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Select Appointment *
            </label>
            <select
              value={activeApt?.id || ''}
              onChange={(e) => {
                const next = manageableApts.find((a) => a.id === e.target.value);
                setSelectedAptId(e.target.value);
                if (next) {
                  setNewDate(next.date);
                  setNewTime('');
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              {manageableApts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} • {a.date} at {a.time} — {a.therapistName} ({a.status})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F6F4] border border-[#E3ECE7]">
            <button
              type="button"
              onClick={() => setActionMode('reschedule')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                actionMode === 'reschedule'
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-[#62756D]'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reschedule Slot
            </button>
            <button
              type="button"
              onClick={() => setActionMode('cancel')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                actionMode === 'cancel'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-[#62756D]'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel Session
            </button>
          </div>

          {actionMode === 'reschedule' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  New Date *
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setNewTime('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Pick New Time ({therapist?.name}) *
                </label>
                {freeSlots.length === 0 ? (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                    No open slots on {newDate}. Select another day.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {freeSlots.map((item) => (
                      <button
                        key={item.slot}
                        type="button"
                        onClick={() => setNewTime(item.slot)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          chosenTime === item.slot
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-white text-[#162A28] border-[#DCE6E0]'
                        }`}
                      >
                        {item.slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
              <p className="text-xs font-bold text-rose-800">
                Cancel Appointment {activeApt?.id}
              </p>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#162A28] cursor-pointer">
                <input
                  type="checkbox"
                  checked={restoreCredit}
                  onChange={(e) => setRestoreCredit(e.target.checked)}
                  className="accent-[#0F766E] w-4 h-4"
                />
                Restore +1 Session Credit back to client balance
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Reason / Notes
            </label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5ECE8]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#62756D] hover:bg-[#EFF4F1] cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={actionMode === 'reschedule' && !chosenTime}
              className={`px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-45 ${
                actionMode === 'reschedule'
                  ? 'bg-[#0F766E] hover:bg-[#0D5F59]'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {actionMode === 'reschedule' ? 'Save Reschedule' : 'Confirm Cancel'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function CrmChangeTherapistModal({
  open,
  onClose,
  customer,
  therapists = [],
  onChangeTherapist,
}) {
  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );
  const [selectedId, setSelectedId] = useState(
    customer?.assignedTherapistId || approvedTherapists[0]?.id || ''
  );

  if (!customer) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedId) return;
    onChangeTherapist(customer.id, selectedId);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Change Assigned Therapist — ${customer.name}`}
      subtitle={`Current concern: ${customer.primaryConcern}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {approvedTherapists.map((th) => {
            const isSelected = th.id === selectedId;
            return (
              <label
                key={th.id}
                className={`flex items-center justify-between gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#0F766E] bg-[#F2F9F7]'
                    : 'border-[#E5ECE8] bg-white hover:bg-[#FAFDFB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="radio"
                    name="crm-therapist"
                    checked={isSelected}
                    onChange={() => setSelectedId(th.id)}
                    className="accent-[#0F766E]"
                  />
                  <Avatar name={th.name} src={th.avatarUrl} color="#0F766E" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#162A28] truncate">
                      {th.name}
                    </p>
                    <p className="text-xs text-[#62756D] truncate">
                      {th.specializations?.slice(0, 2).join(' • ')}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[#0F766E]">
                    {formatINR(th.sessionFee)}/sess
                  </p>
                  <p className="text-[11px] text-[#62756D] inline-flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {th.availability?.split('•')[0]}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5ECE8]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#62756D] hover:bg-[#EFF4F1] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#0D5F59] text-white cursor-pointer"
          >
            <Stethoscope className="w-4 h-4" />
            Assign Therapist
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CrmBookingInspectModal({
  open,
  onClose,
  appointment,
  customer,
  onOpenClientProfile,
  onManageSession,
}) {
  if (!appointment) return null;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Booked Slot Details — ${appointment.id}`}
      subtitle={`${appointment.date} • ${appointment.time}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-[#F4F9F7] border border-[#DCE8E3] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm text-[#162A28]">
              {appointment.customerName}
            </span>
            <StatusBadge status={appointment.status} />
          </div>
          <p className="text-[#4B635B]">
            <strong>Therapist:</strong> {appointment.therapistName}
          </p>
          <p className="text-[#4B635B]">
            <strong>Mode:</strong> {appointment.mode} •{' '}
            <strong>Topic:</strong> {appointment.topic}
          </p>
          <p className="text-[#4B635B]">
            <strong>Package:</strong> {appointment.packageUsed}
          </p>
          {['Upcoming', 'Rescheduled', 'Live Now'].includes(
            appointment.status
          ) && (
            <div className="pt-1.5">
              <GoogleMeetActions
                appointment={appointment}
                label="Join Google Meet"
                variant="soft"
                compact
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          {customer && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenClientProfile(customer.id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              View Detail
            </button>
          )}
          {['Upcoming', 'Rescheduled', 'Requested'].includes(appointment.status) && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onManageSession(appointment);
              }}
              className="px-4 py-2 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#EFF4F1] text-[#162A28] text-xs font-semibold cursor-pointer"
            >
              Reschedule / Cancel
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
