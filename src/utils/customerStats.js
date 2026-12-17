export function getCustomerSessionSummary(customer, appointments = []) {
  const purchased = customer?.purchasedPackages || [];
  const activePackages = purchased.filter((p) => p.status === 'Active');

  const activePackageTotal = activePackages.reduce(
    (sum, p) => sum + (Number(p.totalSessions) || 0),
    0
  );
  const activePackageUsed = activePackages.reduce(
    (sum, p) => sum + (Number(p.usedSessions) || 0),
    0
  );
  const activePackageRemaining = Math.max(0, activePackageTotal - activePackageUsed);

  const lifetimeCompleted = Number(customer?.totalSessions) || 0;
  const remainingCredits =
    activePackages.length > 0
      ? activePackageRemaining
      : Math.max(0, Number(customer?.creditsRemaining) || 0);

  const customerApts = appointments.filter((a) => a.customerId === customer?.id);
  const upcomingScheduled = customerApts.filter((a) =>
    ['Upcoming', 'Live Now', 'Rescheduled', 'Requested'].includes(a.status)
  ).length;
  const liveNowCount = customerApts.filter((a) => a.status === 'Live Now').length;
  const cancelledCount = customerApts.filter((a) => a.status === 'Cancelled').length;

  const activeCompletionPct =
    activePackageTotal > 0
      ? Math.min(100, Math.round((activePackageUsed / activePackageTotal) * 100))
      : lifetimeCompleted > 0
      ? 100
      : 0;

  return {
    hasActivePackage: activePackages.length > 0,
    activePackageTotal,
    activePackageCompleted: activePackageUsed,
    activePackageRemaining,
    activeCompletionPct,
    lifetimeCompleted,
    remainingCredits,
    totalWithRemaining: lifetimeCompleted + remainingCredits,
    upcomingScheduled,
    liveNowCount,
    cancelledCount,
    totalAppointmentsTracked: customerApts.length,
  };
}

export function matchesCustomerSearch(customer, rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return true;

  const queryDigits = q.replace(/\D/g, '');
  if (queryDigits.length >= 2) {
    const phoneDigits = String(customer?.phone || '').replace(/\D/g, '');
    const partnerDigits = String(customer?.partnerMobile || '').replace(/\D/g, '');
    if (
      phoneDigits.includes(queryDigits) ||
      partnerDigits.includes(queryDigits)
    ) {
      return true;
    }
  }

  const haystack = [
    customer?.name,
    customer?.email,
    customer?.phone,
    customer?.partnerMobile,
    customer?.id,
    customer?.city,
    customer?.primaryConcern,
    customer?.activePackage,
    customer?.registrationSource,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(q);
}
