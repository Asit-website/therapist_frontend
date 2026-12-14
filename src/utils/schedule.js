const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getDayKeyFromDate(dateStr) {
  if (!dateStr) return 'Mon';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 'Mon';
  const dt = new Date(y, m - 1, d);
  return DAY_KEYS[dt.getDay()] || 'Mon';
}

export function parseTimeToMinutes(timeStr) {
  const match = String(timeStr || '')
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function formatMinutesToTime(totalMins) {
  const h24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

/**
 * Expands a therapist's weeklyAvailability ranges, configurable slotIntervalMins
 * (30, 45, or 60 mins), specific custom slots, and blocked dates/slots into
 * collision-safe consultation slots for the given YYYY-MM-DD date.
 */
export function getTherapistSlotsForDate(therapist, dateStr, appointments = []) {
  const dayKey = getDayKeyFromDate(dateStr);
  const ranges = therapist?.weeklyAvailability?.[dayKey] || [];
  const intervalMins = Math.max(15, Number(therapist?.slotIntervalMins) || 60);
  const isBlockedDate = Boolean(therapist?.blockedDates?.includes(dateStr));
  const blockedDateSlots = therapist?.blockedSlots?.[dateStr] || [];
  const customDateSlots = therapist?.customSlots?.[dateStr] || [];
  const customWeekdaySlots = therapist?.weeklyCustomSlots?.[dayKey] || [];
  const slotsSet = new Set();

  ranges.forEach((range) => {
    const parts = range.split('-').map((s) => s.trim());
    if (parts.length !== 2) return;
    const startMins = parseTimeToMinutes(parts[0]);
    const endMins = parseTimeToMinutes(parts[1]);
    if (startMins == null || endMins == null || endMins <= startMins) return;

    for (let t = startMins; t + intervalMins <= endMins; t += intervalMins) {
      slotsSet.add(formatMinutesToTime(t));
    }
  });

  customWeekdaySlots.forEach((s) => {
    if (s) slotsSet.add(s);
  });
  customDateSlots.forEach((s) => {
    if (s) slotsSet.add(s);
  });

  // Ensure any existing active booking for that therapist & date is always visible
  const dayBookings = appointments.filter(
    (a) =>
      a.therapistId === therapist?.id &&
      a.date === dateStr &&
      a.status !== 'Cancelled'
  );
  dayBookings.forEach((b) => {
    if (b.time) slotsSet.add(b.time);
  });

  const sortedSlots = Array.from(slotsSet).sort(
    (a, b) => (parseTimeToMinutes(a) ?? 0) - (parseTimeToMinutes(b) ?? 0)
  );

  return {
    dayKey,
    ranges,
    intervalMins,
    isBlockedDate,
    slots: sortedSlots.map((slot) => {
      const booking = dayBookings.find((b) => b.time === slot) || null;
      const isBlocked = !booking && (isBlockedDate || blockedDateSlots.includes(slot));
      const isCustom =
        customDateSlots.includes(slot) || customWeekdaySlots.includes(slot);
      return {
        slot,
        occupied: Boolean(booking || isBlocked),
        blocked: isBlocked,
        isCustom,
        booking,
      };
    }),
  };
}
