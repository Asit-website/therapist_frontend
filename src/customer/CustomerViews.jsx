import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Package,
  Stethoscope,
  Video,
  Phone,
  MessageSquare,
  Star,
  Award,
  Search,
  Sparkles,
  Lock,
  UserCheck,
  CreditCard,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  XCircle,
  Heart,
  FileText,
  Download,
  Receipt,
  Eye,
  AlertCircle,
} from 'lucide-react';
import {
  Avatar,
  Modal,
  PasswordInput,
  PhotoUploadField,
  StatCard,
  StatusBadge,
} from '../components/common/UI';
import { downloadTextFile, formatINR } from '../utils/format';
import { getTherapistSlotsForDate } from '../utils/schedule';
import { SPECIALIZATIONS_CATALOG } from '../data/mockData';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MODE_ICON = { Video, Audio: Phone, Chat: MessageSquare };

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date('2026-12-11');
  const diff = Math.ceil((target - now) / 86400000);
  return diff;
}

/* =========================================================
   1. CUSTOMER DASHBOARD
   ========================================================= */
export function CustomerDashboard({
  customer,
  therapists,
  appointments,
  notifications,
  onNavigate,
  onJoinConsultation,
}) {
  const preferredTherapist = therapists.find(
    (t) => t.id === customer.assignedTherapistId
  );
  const myAppointments = appointments.filter(
    (a) => a.customerId === customer.id
  );
  const upcoming = myAppointments.filter(
    (a) =>
      a.status === 'Upcoming' ||
      a.status === 'Live Now' ||
      a.status === 'Rescheduled'
  );
  const activePackages = (customer.purchasedPackages || []).filter(
    (p) => p.status === 'Active'
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F766E] via-[#128278] to-[#1D9488] text-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#D2F5EE] text-xs font-medium mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Personal Wellness Space • Confidential Care
          </div>
          <h3 className="text-2xl font-bold tracking-tight">
            Welcome back, {customer.name}
          </h3>
          <p className="text-sm text-[#DAF2ED] mt-1">
            {upcoming.length > 0
              ? `Your next session is scheduled for ${upcoming[0].date} at ${upcoming[0].time} with ${upcoming[0].therapistName}.`
              : 'Ready for your next step? Book an upcoming consultation anytime.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          {upcoming[0] && upcoming[0].mode !== 'Chat' && (
            <button
              onClick={() => onJoinConsultation?.(upcoming[0])}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#CCFBF1] text-[#0F766E] hover:bg-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
            >
              <Video className="w-4 h-4" />
              {upcoming[0].status === 'Live Now'
                ? 'Join Live Call'
                : `Join ${upcoming[0].mode} Room`}
            </button>
          )}
          <button
            onClick={() => onNavigate('book')}
            className="px-4 py-2.5 rounded-xl bg-white text-[#0F766E] text-xs sm:text-sm font-bold hover:bg-[#EDF7F5] cursor-pointer"
          >
            + Book Consultation
          </button>
          <button
            onClick={() => onNavigate('packages')}
            className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/25 cursor-pointer"
          >
            My Packages ({customer.creditsRemaining} credits)
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Session Credits Left"
          value={customer.creditsRemaining}
          trend={`${activePackages.length} active plan`}
          subtitle="ready to book"
          icon={Package}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
          onClick={() => onNavigate('packages')}
        />
        <StatCard
          title="Upcoming Sessions"
          value={upcoming.length}
          subtitle={upcoming[0] ? `${upcoming[0].date} ${upcoming[0].time}` : 'None scheduled'}
          icon={Calendar}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
          onClick={() => onNavigate('appointments')}
        />
        <StatCard
          title="Completed Consultations"
          value={customer.totalSessions}
          subtitle={`Focus: ${customer.primaryConcern}`}
          icon={CheckCircle2}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
          onClick={() => onNavigate('appointments')}
        />
        <StatCard
          title="Preferred Therapist"
          value={preferredTherapist?.name?.replace(/^Dr\.\s+/, 'Dr. ') || 'Not Set'}
          subtitle={preferredTherapist ? preferredTherapist.availabilityStatus : 'Choose specialist'}
          icon={Stethoscope}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
          onClick={() => onNavigate('therapists')}
        />
      </div>

      {/* Upcoming Consultations & Automatic Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Upcoming Consultations
              </h4>
              <p className="text-xs text-[#5E7471]">
                Your confirmed upcoming therapy sessions
              </p>
            </div>
            <button
              onClick={() => onNavigate('book')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Book new slot <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-[#D8E7E4] bg-[#F8FCFB]">
              <Calendar className="w-8 h-8 text-[#7A9490] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#162A28]">
                No Upcoming Consultations
              </p>
              <button
                onClick={() => onNavigate('book')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                Schedule a Session
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((apt) => {
                const ModeIcon = MODE_ICON[apt.mode] || Video;
                return (
                  <div
                    key={apt.id}
                    className="p-4 rounded-xl border border-[#E2ECE9] bg-[#FAFDFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                        <ModeIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#162A28]">
                          {apt.therapistName} •{' '}
                          <span className="font-mono text-xs text-[#5E7471]">
                            {apt.id}
                          </span>
                        </p>
                        <p className="text-xs text-[#5E7471]">
                          {apt.date} at {apt.time} • {apt.mode} • {apt.topic}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={apt.status} />
                      {apt.mode !== 'Chat' && (
                        <button
                          type="button"
                          onClick={() => onJoinConsultation?.(apt)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            apt.status === 'Live Now'
                              ? 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                              : 'bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E]'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          {apt.status === 'Live Now'
                            ? 'Join Live'
                            : 'Join Room'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Automatic Appointment Notifications */}
        <div className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
          <div>
            <h4 className="text-base font-bold text-[#162A28]">
              Appointment Notifications
            </h4>
            <p className="text-xs text-[#5E7471]">
              Automatic reminders &amp; booking updates
            </p>
          </div>
          <div className="space-y-2.5">
            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-xl bg-[#F5F9F8] border border-[#E2ECE9] text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F766E]">{n.title}</span>
                  <span className="text-[10px] text-[#7A9490]">{n.time}</span>
                </div>
                <p className="text-[#4B6360] leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   2. B. THERAPIST SELECTION
   ========================================================= */
export function CustomerTherapists({
  customer,
  therapists,
  appointments,
  onSelectPreferredTherapist,
  onBookWithTherapist,
}) {
  const [query, setQuery] = useState('');
  const [specFilter, setSpecFilter] = useState('All');
  const [inspectTherapist, setInspectTherapist] = useState(null);

  const approved = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approved.filter((t) => {
      if (specFilter !== 'All' && !t.specializations.includes(specFilter))
        return false;
      if (q) {
        const hay = [
          t.name,
          ...t.specializations,
          ...t.qualifications,
          ...t.languages,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approved, specFilter, query]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7A9490] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Browse therapists by name, qualification, language..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D8E7E4] text-sm focus:outline-none focus:border-[#0F766E]"
          />
        </div>
        <select
          value={specFilter}
          onChange={(e) => setSpecFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-xs sm:text-sm bg-white"
        >
          <option value="All">All Specializations</option>
          {SPECIALIZATIONS_CATALOG.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((th) => {
          const isPreferred = customer.assignedTherapistId === th.id;
          return (
            <div
              key={th.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-all ${
                isPreferred
                  ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20 shadow-sm'
                  : 'border-[#E2ECE9]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar name={th.name} src={th.avatarUrl} color={th.avatarColor} size="lg" />
                    <div>
                      <h4 className="text-base font-bold text-[#162A28]">
                        {th.name}
                      </h4>
                      <p className="text-xs text-[#5E7471]">
                        {th.experienceYears} yrs exp • {th.licenseNumber}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold">{th.rating}</span>
                        <span className="text-[#5E7471]">({th.reviewsCount})</span>
                      </div>
                    </div>
                  </div>
                  {isPreferred ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] text-[11px] font-bold">
                      <Heart className="w-3 h-3 fill-[#0F766E]" /> Preferred
                    </span>
                  ) : (
                    <StatusBadge status={th.availabilityStatus} />
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {th.qualifications.map((q) => (
                    <span
                      key={q}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F4F1] text-[#0F766E] text-[11px] font-medium"
                    >
                      <Award className="w-3 h-3" /> {q}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {th.specializations.map((sp) => (
                    <span
                      key={sp}
                      className="px-2 py-0.5 rounded-md bg-[#EEF0FA] text-[#454880] text-[11px] font-medium"
                    >
                      {sp}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-[#4B6360] leading-relaxed line-clamp-2">
                  {th.bio}
                </p>
              </div>

              <div className="pt-3 border-t border-[#ECF3F1] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5E7471]">
                    {th.languages.join(', ')} • {th.modes.join('/')}
                  </span>
                  <span className="font-bold text-sm text-[#162A28]">
                    {formatINR(th.sessionFee)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setInspectTherapist(th)}
                    className="flex-1 py-2 rounded-xl border border-[#D8E7E4] hover:bg-[#F3F8F7] text-xs font-semibold text-[#162A28] cursor-pointer"
                  >
                    Profile &amp; Availability
                  </button>
                  <button
                    onClick={() => onBookWithTherapist(th.id)}
                    className="flex-1 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                  >
                    Book Slot
                  </button>
                </div>

                {!isPreferred && (
                  <button
                    onClick={() => onSelectPreferredTherapist(th.id)}
                    className="w-full py-1.5 rounded-xl bg-[#F3F8F7] hover:bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold cursor-pointer"
                  >
                    Set as Preferred Therapist
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Therapist Profile & Availability Modal */}
      <Modal
        open={Boolean(inspectTherapist)}
        onClose={() => setInspectTherapist(null)}
        title={inspectTherapist?.name || ''}
        subtitle={
          inspectTherapist
            ? `${inspectTherapist.qualifications.join(' • ')} • ${
                inspectTherapist.experienceYears
              } yrs experience`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {inspectTherapist && (
          <div className="space-y-5">
            <p className="text-sm text-[#3D524A] leading-relaxed">
              {inspectTherapist.bio}
            </p>
            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#5E7471] mb-2">
                Weekly Availability Schedule
              </h5>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {DAYS.map((d) => {
                  const shifts = inspectTherapist.weeklyAvailability?.[d] || [];
                  return (
                    <div
                      key={d}
                      className="p-2.5 rounded-xl border border-[#E2ECE9] bg-[#F8FCFB]"
                    >
                      <p className="font-bold text-[#0F766E]">{d}</p>
                      <p className="text-[11px] text-[#4B6360] mt-0.5">
                        {shifts.length ? shifts.join(', ') : 'Off'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E9F1EF]">
              <button
                onClick={() => {
                  onSelectPreferredTherapist(inspectTherapist.id);
                  setInspectTherapist(null);
                }}
                className="px-4 py-2 rounded-xl border border-[#0F766E] text-[#0F766E] text-xs font-semibold hover:bg-[#E6F4F1] cursor-pointer"
              >
                Set as Preferred Therapist
              </button>
              <button
                onClick={() => {
                  const id = inspectTherapist.id;
                  setInspectTherapist(null);
                  onBookWithTherapist(id);
                }}
                className="px-5 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                Book Consultation ({appointments.filter((a) => a.therapistId === inspectTherapist.id && a.status === 'Completed').length}+ done)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   3. C. PACKAGE MANAGEMENT (PURCHASED + AVAILABLE)
   ========================================================= */
export function CustomerPackages({
  customer,
  packages,
  onPurchasePackage,
  initialPackageId = '',
  onClearInitialPackage,
}) {
  const [checkoutPkg, setCheckoutPkg] = useState(
    () => packages.find((p) => p.id === initialPackageId && p.status === 'Active') || null
  );
  const [tierFilter, setTierFilter] = useState('All');
  const [gateway, setGateway] = useState('Razorpay UPI');

  const purchased = customer.purchasedPackages || [];
  const totalSessionsBought = purchased.reduce((s, p) => s + p.totalSessions, 0);
  const totalSessionsUsed = purchased.reduce((s, p) => s + p.usedSessions, 0);
  const totalRemaining = Math.max(0, totalSessionsBought - totalSessionsUsed);

  const activeCatalog = packages.filter(
    (p) =>
      p.status === 'Active' &&
      (tierFilter === 'All' || p.tierId === tierFilter)
  );

  const handleConfirmPurchase = () => {
    if (!checkoutPkg) return;
    onPurchasePackage(checkoutPkg.id, gateway);
    setCheckoutPkg(null);
    onClearInitialPackage?.();
  };

  return (
    <div className="space-y-6">
      {/* Credits Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Sessions Purchased"
          value={totalSessionsBought}
          subtitle={`across ${purchased.length} package(s)`}
          icon={Package}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Sessions Used"
          value={totalSessionsUsed}
          subtitle="completed or reserved"
          icon={CheckCircle2}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Remaining Session Credits"
          value={totalRemaining}
          subtitle="available for booking"
          icon={Clock}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
      </div>

      {/* My Purchased Packages */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4">
        <div>
          <h4 className="text-base font-bold text-[#162A28]">
            My Purchased Packages
          </h4>
          <p className="text-xs text-[#5E7471]">
            Track total sessions, used sessions, remaining credits &amp; expiry dates
          </p>
        </div>

        {purchased.length === 0 ? (
          <p className="text-xs text-[#5E7471] py-8 text-center border border-dashed border-[#D8E7E4] rounded-xl">
            You have not purchased any consultation package yet. Choose a plan below!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {purchased.map((pkg) => {
              const rem = Math.max(0, pkg.totalSessions - pkg.usedSessions);
              const pct = Math.round((pkg.usedSessions / pkg.totalSessions) * 100);
              const daysLeft = daysUntil(pkg.expiryDate);
              return (
                <div
                  key={pkg.id}
                  className="p-4 rounded-2xl border border-[#E2ECE9] bg-[#FAFDFC] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#162A28]">
                        {pkg.packageName}
                      </p>
                      <p className="text-[11px] text-[#5E7471] mt-0.5">
                        Purchased: {pkg.purchaseDate} • Paid: {formatINR(pkg.amountPaid)}
                      </p>
                    </div>
                    <StatusBadge status={pkg.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-white p-2.5 rounded-xl border border-[#E9F1EF]">
                    <div>
                      <p className="text-[#5E7471] text-[10px]">Total</p>
                      <p className="font-bold text-[#162A28]">{pkg.totalSessions}</p>
                    </div>
                    <div>
                      <p className="text-[#5E7471] text-[10px]">Used</p>
                      <p className="font-bold text-[#5B5F97]">{pkg.usedSessions}</p>
                    </div>
                    <div>
                      <p className="text-[#5E7471] text-[10px]">Remaining</p>
                      <p className="font-bold text-[#0F766E]">{rem}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-[#5E7471]">Usage Progress</span>
                      <span className="font-semibold text-[#162A28]">
                        Expires {pkg.expiryDate}
                        {daysLeft != null && daysLeft > 0 ? ` (${daysLeft}d left)` : ''}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6EFEA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0F766E]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Consultation Packages to Purchase */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-[#162A28]">
              Available Consultation Packages
            </h4>
            <p className="text-xs text-[#5E7471]">
              Select your psychologist experience tier &amp; bundle (3, 5, or 8 sessions)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'All', label: 'All Tiers' },
              { id: 'T1', label: 'Tier 1 • ₹699' },
              { id: 'T2', label: 'Tier 2 • ₹999' },
              { id: 'T3', label: 'Tier 3 • ₹1,599' },
              { id: 'T4', label: 'Tier 4 • ₹1,999' },
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTierFilter(tf.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  tierFilter === tf.id
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-[#4B6360] border-[#DCE6E0] hover:bg-[#F3F8F7]'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeCatalog.map((pkg) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between ${
                pkg.popular
                  ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20'
                  : 'border-[#E2ECE9]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F766E]">
                    {pkg.sessionsCount} Sessions
                  </span>
                  {pkg.popular && (
                    <span className="px-2 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                      POPULAR
                    </span>
                  )}
                </div>
                <h5 className="text-lg font-bold text-[#162A28] mt-2">
                  {pkg.name}
                </h5>
                <p className="text-xs text-[#5E7471] mt-1">{pkg.tagline}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#162A28]">
                    {formatINR(pkg.price)}
                  </span>
                  <span className="text-xs text-[#89A19D] line-through">
                    {formatINR(pkg.originalPrice)}
                  </span>
                </div>
                <p className="text-[11px] text-[#0F766E] mt-1 font-medium">
                  Valid {pkg.validityDays} days • {pkg.modes.join(', ')}
                </p>
              </div>
              <button
                onClick={() => setCheckoutPkg(pkg)}
                className="mt-5 w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
              >
                Purchase Package
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Package Purchase Checkout Modal */}
      <Modal
        open={Boolean(checkoutPkg)}
        onClose={() => {
          setCheckoutPkg(null);
          onClearInitialPackage?.();
        }}
        title={`Purchase ${checkoutPkg?.name || ''}`}
        subtitle="Instant credit activation via Razorpay Checkout"
        maxWidth="max-w-md"
      >
        {checkoutPkg && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F5F9F8] border border-[#D8E7E4] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#5E7471]">Package</span>
                <span className="font-bold text-[#162A28]">{checkoutPkg.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E7471]">Sessions Included</span>
                <span className="font-semibold">
                  {checkoutPkg.sessionsCount} sessions
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E7471]">Validity</span>
                <span className="font-semibold">
                  {checkoutPkg.validityDays} days
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#D8E7E4] text-sm font-bold">
                <span>Total Payable</span>
                <span className="text-[#0F766E]">{formatINR(checkoutPkg.price)}</span>
              </div>
            </div>

            <div className="space-y-2">
              {['Razorpay UPI', 'Razorpay Card', 'Razorpay NetBanking'].map(
                (gw) => (
                  <label
                    key={gw}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                      gateway === gw
                        ? 'border-[#0F766E] bg-[#F2F9F7]'
                        : 'border-[#D8E7E4]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pkgGw"
                      checked={gateway === gw}
                      onChange={() => setGateway(gw)}
                      className="accent-[#0F766E]"
                    />
                    <CreditCard className="w-4 h-4 text-[#0F766E]" />
                    <span className="font-semibold">{gw}</span>
                  </label>
                )
              )}
            </div>

            <button
              onClick={handleConfirmPurchase}
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer"
            >
              Pay {formatINR(checkoutPkg.price)} &amp; Activate Credits
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   4. D. APPOINTMENT BOOKING (INTERACTIVE CALENDAR + CONFIRMATION)
   ========================================================= */
export function CustomerBooking({
  customer,
  therapists,
  appointments,
  initialTherapistId,
  initialDate = '',
  initialSlot = '',
  onConfirmBooking,
  onNavigate,
}) {
  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );

  const activePackages = useMemo(
    () =>
      (customer.purchasedPackages || []).filter(
        (p) => p.status === 'Active' && p.totalSessions > p.usedSessions
      ),
    [customer]
  );

  const [therapistId, setTherapistId] = useState(
    initialTherapistId ||
      customer.assignedTherapistId ||
      approvedTherapists[0]?.id ||
      'TH-101'
  );
  const [selectedPackageId, setSelectedPackageId] = useState(
    activePackages[0]?.id || 'SINGLE'
  );
  const [calendarMonth] = useState({ year: 2026, monthIndex: 11 }); // December 2026
  const [selectedDate, setSelectedDate] = useState(initialDate || '2026-12-12');
  const [selectedSlot, setSelectedSlot] = useState(initialSlot || '');
  const [mode, setMode] = useState('Video');
  const [topic, setTopic] = useState(customer.primaryConcern || 'Follow-up Session');
  const [confirmation, setConfirmation] = useState(null);

  const selectedTherapist =
    approvedTherapists.find((t) => t.id === therapistId) || approvedTherapists[0];

  const scheduleInfo = useMemo(
    () => getTherapistSlotsForDate(selectedTherapist, selectedDate, appointments),
    [selectedTherapist, selectedDate, appointments]
  );

  // Build Dec 2026 interactive calendar days
  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(
      calendarMonth.year,
      calendarMonth.monthIndex,
      1
    ).getDay();
    const daysInMonth = new Date(
      calendarMonth.year,
      calendarMonth.monthIndex + 1,
      0
    ).getDate();
    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calendarMonth.year}-${String(
        calendarMonth.monthIndex + 1
      ).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const info = getTherapistSlotsForDate(
        selectedTherapist,
        dateStr,
        appointments
      );
      const freeCount = info.slots.filter((s) => !s.occupied).length;
      cells.push({ day: d, dateStr, freeCount, past: d < 11 });
    }
    return cells;
  }, [calendarMonth, selectedTherapist, appointments]);

  const activeTime = useMemo(() => {
    if (
      selectedSlot &&
      scheduleInfo.slots.some((s) => s.slot === selectedSlot && !s.occupied)
    ) {
      return selectedSlot;
    }
    return scheduleInfo.slots.find((s) => !s.occupied)?.slot || '';
  }, [selectedSlot, scheduleInfo]);

  const selectedPurchasedPkg = activePackages.find(
    (p) => p.id === selectedPackageId
  );

  const handleBook = (e) => {
    e.preventDefault();
    if (!activeTime) return;
    const result = onConfirmBooking({
      therapistId: selectedTherapist.id,
      therapistName: selectedTherapist.name,
      purchasedPackageId: selectedPurchasedPkg ? selectedPurchasedPkg.id : null,
      packageUsed: selectedPurchasedPkg
        ? `${selectedPurchasedPkg.packageName} (Credit ${
            selectedPurchasedPkg.usedSessions + 1
          }/${selectedPurchasedPkg.totalSessions})`
        : 'Single Session (Pay-As-You-Go)',
      amount: selectedPurchasedPkg ? 0 : selectedTherapist.sessionFee,
      date: selectedDate,
      time: activeTime,
      mode,
      topic,
    });
    setConfirmation(result);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Calendar + Available Time Slots */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Interactive Availability Calendar
              </h4>
              <p className="text-xs text-[#5E7471]">
                Green dots indicate dates with open consultation slots
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F2F8F7] text-xs font-bold text-[#0F766E]">
              <ChevronLeft className="w-3.5 h-3.5 opacity-40" />
              December 2026
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1.5 font-bold text-[#7A9490] text-[11px]">
                {d}
              </div>
            ))}
            {calendarDays.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const isSelected = selectedDate === cell.dateStr;
              const disabled = cell.past || cell.freeCount === 0;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setSelectedDate(cell.dateStr);
                    setSelectedSlot('');
                  }}
                  className={`py-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-all ${
                    isSelected
                      ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs cursor-pointer'
                      : disabled
                      ? 'bg-[#F8FAF9] text-[#B8C7C4] border-transparent cursor-not-allowed'
                      : 'bg-white hover:bg-[#E6F4F1] text-[#162A28] border-[#E2ECE9] cursor-pointer'
                  }`}
                >
                  <span>{cell.day}</span>
                  {!cell.past && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? 'bg-white'
                          : cell.freeCount > 0
                          ? 'bg-emerald-500'
                          : 'bg-stone-300'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Available Time Slots for Selected Date */}
          <div className="pt-4 border-t border-[#ECF3F1] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#162A28]">
                Slots on {selectedDate} ({scheduleInfo.dayKey})
              </span>
              <span className="text-[#0F766E] font-medium">
                {scheduleInfo.slots.filter((s) => !s.occupied).length} available
              </span>
            </div>

            {scheduleInfo.slots.length === 0 ? (
              <p className="text-xs text-[#5E7471] py-4 text-center bg-[#F8FCFB] rounded-xl border border-dashed border-[#D8E7E4]">
                {selectedTherapist?.name} has no shifts on {scheduleInfo.dayKey}. Select another date.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {scheduleInfo.slots.map((s) => {
                  const chosen = activeTime === s.slot;
                  return (
                    <button
                      key={s.slot}
                      type="button"
                      disabled={s.occupied}
                      onClick={() => setSelectedSlot(s.slot)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        s.occupied
                          ? 'bg-stone-100 text-stone-400 border-stone-200 line-through cursor-not-allowed'
                          : chosen
                          ? 'bg-[#0F766E] text-white border-[#0F766E] cursor-pointer'
                          : 'bg-[#F5F9F8] text-[#162A28] border-[#D8E7E4] hover:border-[#0F766E] cursor-pointer'
                      }`}
                    >
                      {s.slot}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Details Form */}
        <form
          onSubmit={handleBook}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <h4 className="text-base font-bold text-[#162A28]">
              Consultation Details
            </h4>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                1. Select Therapist
              </label>
              <select
                value={therapistId}
                onChange={(e) => {
                  setTherapistId(e.target.value);
                  setSelectedSlot('');
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm bg-white"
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
                2. Use Purchased Package / Payment
              </label>
              <select
                value={selectedPackageId}
                onChange={(e) => setSelectedPackageId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm bg-white"
              >
                {activePackages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.packageName} ({p.totalSessions - p.usedSessions} credits left)
                  </option>
                ))}
                <option value="SINGLE">
                  Pay Single Session ({formatINR(selectedTherapist?.sessionFee || 1599)})
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
                3. Session Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Video', 'Audio', 'Chat'].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setMode(m)}
                    className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                      mode === m
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#4B6360] border-[#D8E7E4]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                4. Discussion Topic / Note
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#F2F9F7] border border-[#D8E7E4] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[#5E7471]">Selected Slot</span>
                <span className="font-bold text-[#162A28]">
                  {selectedDate} • {activeTime || 'None selected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E7471]">Billing</span>
                <span className="font-bold text-[#0F766E]">
                  {selectedPurchasedPkg
                    ? '1 Package Credit'
                    : formatINR(selectedTherapist?.sessionFee || 1599)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!activeTime}
            className="w-full py-3 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            Confirm Appointment Booking
          </button>
        </form>
      </div>

      {/* Instant Booking Confirmation Modal */}
      <Modal
        open={Boolean(confirmation)}
        onClose={() => setConfirmation(null)}
        title="Appointment Confirmed!"
        subtitle="Automatic notification & calendar invite sent"
        maxWidth="max-w-md"
      >
        {confirmation && (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-base font-bold text-[#162A28]">
                Booking ID: {confirmation.id}
              </p>
              <p className="text-xs text-[#5E7471] mt-1">
                {confirmation.therapistName} • {confirmation.date} at{' '}
                {confirmation.time} ({confirmation.mode})
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <button
                onClick={() => {
                  setConfirmation(null);
                  onNavigate('appointments');
                }}
                className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                View My Consultations
              </button>
              <button
                onClick={() => setConfirmation(null)}
                className="px-4 py-2 rounded-xl bg-[#F2F6F4] text-[#4A5D55] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   5. E. APPOINTMENT MANAGEMENT (UPCOMING, COMPLETED, POLICY CANCEL & HISTORY)
   ========================================================= */
export function CustomerAppointments({
  customer,
  appointments,
  onJoinConsultation,
  onReschedule,
  onCancelWithPolicy,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [policyWindow, setPolicyWindow] = useState('over_24h'); // 'over_24h' | 'under_12h'
  const [cancelReason, setCancelReason] = useState('Personal schedule conflict');

  const myApts = appointments.filter((a) => a.customerId === customer.id);
  const filtered = myApts.filter((a) =>
    statusFilter === 'All' ? true : a.status === statusFilter
  );

  const handleConfirmCancel = (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const isPackageBooking =
      cancelTarget.packageUsed &&
      !cancelTarget.packageUsed.toLowerCase().includes('single');
    const restoreCredit = isPackageBooking && policyWindow === 'over_24h';
    onCancelWithPolicy(cancelTarget.id, {
      reason: cancelReason,
      restoreCredit,
      policyWindow,
    });
    setCancelTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Status Filter Strip */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Upcoming', 'Completed', 'Rescheduled', 'Cancelled'].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F8F7] text-[#4B6360] hover:bg-[#E6F4F1]'
                }`}
              >
                {st} (
                {st === 'All'
                  ? myApts.length
                  : myApts.filter((a) => a.status === st).length}
                )
              </button>
            )
          )}
        </div>
        <span className="text-xs text-[#5E7471]">
          Package credits are auto-restored on &gt;24h policy cancellations
        </span>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
        <div className="divide-y divide-[#ECF3F1]">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#5E7471]">
              No appointments in {statusFilter} status.
            </p>
          ) : (
            filtered.map((apt) => {
              const canChange =
                apt.status === 'Upcoming' ||
                apt.status === 'Rescheduled' ||
                apt.status === 'Live Now';
              return (
                <div
                  key={apt.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFDFC]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F766E]">
                        {apt.id}
                      </span>
                      <StatusBadge status={apt.status} />
                      {apt.creditRestored && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          +1 Credit Restored
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#162A28] mt-1">
                      {apt.therapistName} • {apt.mode} Session
                    </p>
                    <p className="text-xs text-[#5E7471] mt-0.5">
                      {apt.date} at {apt.time} • {apt.packageUsed} • {apt.topic}
                    </p>
                    {apt.startedAt && (
                      <p className="text-[11px] text-[#0F766E] mt-0.5">
                        Room: {apt.roomId || `SC-ROOM-${apt.id}`} • Started{' '}
                        {apt.startedAt}
                        {apt.endedAt ? ` • Ended ${apt.endedAt}` : ''}
                        {apt.actualDurationMins
                          ? ` (${apt.actualDurationMins}m)`
                          : ''}
                      </p>
                    )}
                    {apt.rescheduledFrom && (
                      <p className="text-[11px] text-indigo-600 mt-0.5">
                        Rescheduled from {apt.rescheduledFrom}
                      </p>
                    )}
                    {apt.cancellationReason && (
                      <p className="text-[11px] text-rose-600 mt-0.5">
                        Reason: {apt.cancellationReason}
                      </p>
                    )}
                  </div>

                  {canChange && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {apt.mode !== 'Chat' && (
                        <button
                          onClick={() => onJoinConsultation?.(apt)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            apt.status === 'Live Now'
                              ? 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                              : 'bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E]'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          {apt.status === 'Live Now'
                            ? 'Join Live Call'
                            : 'Join Waiting Room'}
                        </button>
                      )}
                      <button
                        onClick={() => onReschedule(apt)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Reschedule
                      </button>
                      <button
                        onClick={() => {
                          setCancelTarget(apt);
                          setPolicyWindow('over_24h');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Policy-Based Cancellation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Cancel Appointment — ${cancelTarget?.id || ''}`}
        subtitle="Review cancellation policy & package credit restoration"
        maxWidth="max-w-md"
      >
        {cancelTarget && (
          <form onSubmit={handleConfirmCancel} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F5F9F8] border border-[#D8E7E4] text-xs space-y-1">
              <p className="font-bold text-[#162A28]">
                {cancelTarget.therapistName} • {cancelTarget.date}{' '}
                {cancelTarget.time}
              </p>
              <p className="text-[#5E7471]">Plan: {cancelTarget.packageUsed}</p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#3C5048]">
                Cancellation Notice Window (Policy)
              </label>
              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                  policyWindow === 'over_24h'
                    ? 'border-[#0F766E] bg-[#F2F9F7]'
                    : 'border-[#D8E7E4]'
                }`}
              >
                <input
                  type="radio"
                  name="policyWin"
                  checked={policyWindow === 'over_24h'}
                  onChange={() => setPolicyWindow('over_24h')}
                  className="mt-0.5 accent-[#0F766E]"
                />
                <div>
                  <p className="font-semibold text-[#162A28]">
                    More than 24 hours before session
                  </p>
                  <p className="text-[#0F766E] mt-0.5">
                    1 session credit is credited back to your package automatically.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                  policyWindow === 'under_12h'
                    ? 'border-amber-500 bg-amber-50/50'
                    : 'border-[#D8E7E4]'
                }`}
              >
                <input
                  type="radio"
                  name="policyWin"
                  checked={policyWindow === 'under_12h'}
                  onChange={() => setPolicyWindow('under_12h')}
                  className="mt-0.5 accent-amber-600"
                />
                <div>
                  <p className="font-semibold text-[#162A28]">
                    Less than 12 hours notice (Last-minute)
                  </p>
                  <p className="text-amber-800 mt-0.5">
                    Per clinic policy, last-minute cancellations do not restore full credit.
                  </p>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Reason
              </label>
              <input
                required
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#ECF3F1]">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#F2F6F4] text-xs font-semibold text-[#4A5D55] cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   6. F. CONSULTATION HISTORY, REPORTS & UPLOADED DOCUMENTS
   ========================================================= */
export function CustomerReports({ customer, appointments, onNotify }) {
  const [previewDoc, setPreviewDoc] = useState(null);
  const reports = customer.consultationReports || [];
  const completedSessions = appointments.filter(
    (a) => a.customerId === customer.id && a.status === 'Completed'
  );

  const handleDownloadReport = (rep) => {
    if (!rep.downloadPermitted) {
      onNotify('Download restricted by clinician for this report', 'warning');
      return;
    }
    const text = [
      `SERENECARE MENTAL HEALTH CLINIC — CONSULTATION REPORT`,
      `Report ID: ${rep.id}`,
      `Client: ${customer.name} (${customer.id})`,
      `Therapist: ${rep.therapistName}`,
      `Date: ${rep.date} | Mode: ${rep.mode} (${rep.durationMins} mins)`,
      `Wellness Score: ${rep.wellnessScore}`,
      `Focus Area: ${rep.focusArea}`,
      `\nSession Summary:\n${rep.summary}`,
      rep.therapistFeedback ? `\nTherapist Feedback:\n${rep.therapistFeedback}` : '',
      `\nFollow-up Plan:\n${rep.followUpPlan}`,
    ].join('\n');
    downloadTextFile(`${rep.id}-Consultation-Report.txt`, text);
    onNotify(`Downloaded ${rep.id} Consultation Report`);
  };

  const handleDownloadDocument = (doc) => {
    downloadTextFile(
      `${doc.id}-${doc.title.replace(/\s+/g, '-')}.txt`,
      `${doc.title}\nType: ${doc.type}\nUploaded: ${doc.uploadedDate}\n\n${doc.content}`
    );
    onNotify(`Downloaded "${doc.title}"`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Completed Sessions"
          value={Math.max(customer.totalSessions, completedSessions.length)}
          subtitle="maintained in clinical history"
          icon={CheckCircle2}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Session Reports"
          value={reports.length}
          subtitle={`${reports.filter((r) => r.downloadPermitted).length} downloadable`}
          icon={FileText}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Prescriptions & Guides"
          value={reports.reduce((s, r) => s + (r.documents?.length || 0), 0)}
          subtitle="uploaded by therapists"
          icon={Award}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2ECE9] py-12 text-center text-sm text-[#5E7471]">
          No consultation reports or therapist documents available yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-2xl border border-[#E2ECE9] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F766E] bg-[#E6F4F1] px-2 py-0.5 rounded">
                      {rep.id}
                    </span>
                    <h4 className="text-base font-bold text-[#162A28]">
                      {rep.focusArea}
                    </h4>
                  </div>
                  <p className="text-xs text-[#5E7471] mt-1">
                    {rep.date} • {rep.therapistName} • {rep.mode} Consultation (
                    {rep.durationMins} mins)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#EEF0FA] text-[#454880]">
                    Wellness: {rep.wellnessScore}
                  </span>
                  {rep.downloadPermitted ? (
                    <button
                      onClick={() => handleDownloadReport(rep)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Report
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-stone-100 text-stone-600 text-xs font-medium">
                      <AlertCircle className="w-3.5 h-3.5" /> View Only
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#FAFDFC] border border-[#ECF3F1] space-y-1">
                  <p className="font-bold text-[#162A28]">Session Summary</p>
                  <p className="text-[#4B6360] leading-relaxed">{rep.summary}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F2F9F7] border border-[#D8E7E4] space-y-1">
                  <p className="font-bold text-[#0F766E]">
                    Therapist Feedback &amp; Follow-Up
                  </p>
                  <p className="text-[#2D4744] leading-relaxed">
                    {rep.therapistFeedback || rep.followUpPlan}
                  </p>
                  <p className="text-[#0F766E] font-medium pt-1">
                    Next Step: {rep.followUpPlan}
                  </p>
                </div>
              </div>

              {/* Therapist Uploaded Prescriptions & Documents */}
              {(rep.documents || []).length > 0 && (
                <div className="pt-3 border-t border-[#ECF3F1]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E7471] mb-2.5">
                    Prescriptions &amp; Documents Uploaded by Therapist
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {rep.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl border border-[#D8E7E4] bg-white flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#162A28] truncate">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-[#5E7471]">
                            {doc.type} • {doc.size} • {doc.uploadedDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            title="View Document"
                            onClick={() => setPreviewDoc(doc)}
                            className="p-1.5 rounded-lg bg-[#F2F8F7] hover:bg-[#E6F4F1] text-[#0F766E] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            title="Download Document"
                            onClick={() => handleDownloadDocument(doc)}
                            className="p-1.5 rounded-lg bg-[#F2F8F7] hover:bg-[#E6F4F1] text-[#0F766E] cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || ''}
        subtitle={
          previewDoc
            ? `${previewDoc.type} • Uploaded ${previewDoc.uploadedDate}`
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
            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleDownloadDocument(previewDoc)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download File
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* =========================================================
   7. H. CUSTOMER PAYMENTS & TRANSACTIONS
   ========================================================= */
export function CustomerPayments({ customer, transactions, onNotify }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [receiptTxn, setReceiptTxn] = useState(null);

  const myTxns = transactions.filter(
    (t) =>
      t.customerId === customer.id ||
      t.customerName.toLowerCase() === customer.name.toLowerCase()
  );

  const filtered = myTxns.filter((t) =>
    statusFilter === 'All' ? true : t.status === statusFilter
  );

  const paidSum = myTxns
    .filter((t) => t.status === 'Paid')
    .reduce((s, t) => s + t.amount, 0);
  const pendingCount = myTxns.filter(
    (t) => t.status === 'Pending Settlement'
  ).length;

  const handleDownloadInvoice = (txn) => {
    const content = [
      `SERENECARE MENTAL HEALTH CLINIC — PAYMENT RECEIPT`,
      `Invoice No: ${txn.invoiceNo}`,
      `Transaction ID: ${txn.id}`,
      `Date: ${txn.date}`,
      `Customer: ${txn.customerName} (${customer.id})`,
      `Clinician: ${txn.therapistName}`,
      `Item / Package: ${txn.item}`,
      `Payment Method: ${txn.gateway}`,
      `Gateway Reference: ${txn.paymentRef}`,
      `Status: ${txn.status}`,
      `Amount Paid: ${formatINR(txn.amount)}`,
    ].join('\n');
    downloadTextFile(`${txn.invoiceNo}-Receipt.txt`, content);
    onNotify(`Downloaded receipt ${txn.invoiceNo}`);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Payments Completed"
          value={formatINR(Math.max(paidSum, customer.totalSpent))}
          subtitle={`${myTxns.filter((t) => t.status === 'Paid').length} completed txns`}
          icon={CreditCard}
          accentClass="bg-[#E6F4F1] text-[#0F766E]"
        />
        <StatCard
          title="Purchased Packages"
          value={(customer.purchasedPackages || []).length}
          subtitle={`${customer.creditsRemaining} credits remaining`}
          icon={Package}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Pending Payments"
          value={pendingCount}
          subtitle="awaiting gateway settlement"
          icon={Clock}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-[#E2ECE9] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECF3F1] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-[#162A28]">
              Payment History &amp; Invoices
            </h4>
            <p className="text-xs text-[#5E7471]">
              View package purchase details, payment status &amp; download receipts
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', 'Paid', 'Pending Settlement', 'Refunded'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F8F7] text-[#4B6360]'
                }`}
              >
                {st === 'Paid' ? 'Completed' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#E2ECE9] text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
                <th className="py-3.5 px-5">Invoice &amp; TXN ID</th>
                <th className="py-3.5 px-4">Package / Consultation</th>
                <th className="py-3.5 px-4">Method &amp; Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECF3F1] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#5E7471]">
                    No payment transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((txn) => (
                  <tr key={txn.id} className="hover:bg-[#FAFDFC]">
                    <td className="py-4 px-5">
                      <p className="font-mono text-xs font-bold text-[#162A28]">
                        {txn.invoiceNo}
                      </p>
                      <p className="text-[11px] text-[#5E7471]">{txn.id}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-xs font-semibold text-[#162A28]">
                        {txn.item}
                      </p>
                      <p className="text-[11px] text-[#5E7471]">
                        {txn.therapistName}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-xs font-medium text-[#162A28]">
                        {txn.gateway}
                      </p>
                      <p className="text-[11px] text-[#5E7471]">{txn.date}</p>
                    </td>
                    <td className="py-4 px-4 font-bold text-[#162A28]">
                      {formatINR(txn.amount)}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={txn.status} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          title="View Invoice"
                          onClick={() => setReceiptTxn(txn)}
                          className="p-2 rounded-lg bg-[#F2F8F7] hover:bg-[#E6F4F1] text-[#0F766E] cursor-pointer"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        <button
                          title="Download Receipt"
                          onClick={() => handleDownloadInvoice(txn)}
                          className="p-2 rounded-lg bg-[#F2F8F7] hover:bg-[#E6F4F1] text-[#0F766E] cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(receiptTxn)}
        onClose={() => setReceiptTxn(null)}
        title={`Invoice ${receiptTxn?.invoiceNo || ''}`}
        subtitle={`Transaction ${receiptTxn?.id || ''} • ${receiptTxn?.date || ''}`}
        maxWidth="max-w-md"
      >
        {receiptTxn && (
          <div className="space-y-4">
            <div className="border border-[#E2ECE9] rounded-xl divide-y divide-[#ECF3F1] text-xs">
              <div className="p-3 flex justify-between">
                <span className="text-[#5E7471]">Customer</span>
                <span className="font-semibold text-[#162A28]">
                  {receiptTxn.customerName}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-[#5E7471]">Item / Package</span>
                <span className="font-semibold text-[#162A28]">
                  {receiptTxn.item}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-[#5E7471]">Payment Method</span>
                <span>{receiptTxn.gateway}</span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-[#5E7471]">Gateway Ref</span>
                <span className="font-mono">{receiptTxn.paymentRef}</span>
              </div>
              <div className="p-3 flex justify-between bg-[#F5F9F8] font-bold text-sm">
                <span>Total Amount</span>
                <span className="text-[#0F766E]">
                  {formatINR(receiptTxn.amount)}
                </span>
              </div>
            </div>
            <button
              onClick={() => handleDownloadInvoice(receiptTxn)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Invoice Receipt
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}


/* =========================================================
   6. A. REGISTRATION & PROFILE + PASSWORD MANAGEMENT
   ========================================================= */
export function CustomerProfile({ customer, onUpdateProfile, onNotify }) {
  const [profileForm, setProfileForm] = useState({
    name: customer.name || '',
    email: customer.email || '',
    phone: customer.phone || '',
    avatarUrl: customer.avatarUrl || '',
    age: customer.age || 28,
    gender: customer.gender || 'Prefer not to say',
    city: customer.city || '',
    primaryConcern: customer.primaryConcern || '',
    emergencyContact: customer.emergencyContact || '',
  });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    onUpdateProfile({
      ...profileForm,
      age: Number(profileForm.age) || 25,
    });
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (!pwdForm.newPassword || pwdForm.newPassword.length < 6) {
      onNotify('New password must be at least 6 characters', 'warning');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      onNotify('New password and confirm password do not match', 'warning');
      return;
    }
    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    onNotify('Password updated securely');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Personal & Contact Info */}
      <form
        onSubmit={handleProfileSave}
        className="lg:col-span-7 bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#ECF3F1] pb-3">
          <div className="flex items-center gap-3">
            <Avatar
              name={customer.name}
              src={profileForm.avatarUrl || customer.avatarUrl}
              color="#0F766E"
              size="lg"
            />
            <div>
              <h4 className="text-base font-bold text-[#162A28]">
                Personal &amp; Contact Information
              </h4>
              <p className="text-xs text-[#5E7471]">
                {customer.id} • Joined {customer.joinedDate}
              </p>
            </div>
          </div>
          <StatusBadge status={customer.status} />
        </div>

        <PhotoUploadField
          label="My Profile Photo"
          value={profileForm.avatarUrl}
          name={profileForm.name}
          color="#0F766E"
          onChange={(url) => {
            setProfileForm({ ...profileForm, avatarUrl: url });
            onUpdateProfile({ avatarUrl: url });
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Full Name
            </label>
            <input
              required
              type="text"
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm({ ...profileForm, name: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Email Address
            </label>
            <input
              required
              type="email"
              value={profileForm.email}
              onChange={(e) =>
                setProfileForm({ ...profileForm, email: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) =>
                setProfileForm({ ...profileForm, phone: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Age
              </label>
              <input
                type="number"
                value={profileForm.age}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, age: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D8E7E4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Gender
              </label>
              <select
                value={profileForm.gender}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, gender: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D8E7E4] text-sm bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              City
            </label>
            <input
              type="text"
              value={profileForm.city}
              onChange={(e) =>
                setProfileForm({ ...profileForm, city: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Primary Concern
            </label>
            <input
              type="text"
              value={profileForm.primaryConcern}
              onChange={(e) =>
                setProfileForm({ ...profileForm, primaryConcern: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Emergency Contact
          </label>
          <input
            type="text"
            value={profileForm.emergencyContact}
            onChange={(e) =>
              setProfileForm({ ...profileForm, emergencyContact: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer"
        >
          <UserCheck className="w-4 h-4" /> Save Profile Changes
        </button>
      </form>

      {/* Password Management */}
      <form
        onSubmit={handlePasswordSave}
        className="lg:col-span-5 bg-white rounded-2xl border border-[#E2ECE9] p-6 space-y-4 h-fit"
      >
        <div className="flex items-center gap-2.5 border-b border-[#ECF3F1] pb-3">
          <div className="w-9 h-9 rounded-xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#162A28]">
              Password &amp; Security
            </h4>
            <p className="text-xs text-[#5E7471]">Update your account password</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Current Password
          </label>
          <PasswordInput
            required
            value={pwdForm.currentPassword}
            onChange={(e) =>
              setPwdForm({ ...pwdForm, currentPassword: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            New Password
          </label>
          <PasswordInput
            required
            value={pwdForm.newPassword}
            onChange={(e) =>
              setPwdForm({ ...pwdForm, newPassword: e.target.value })
            }
            placeholder="Minimum 6 characters"
            className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Confirm New Password
          </label>
          <PasswordInput
            required
            value={pwdForm.confirmPassword}
            onChange={(e) =>
              setPwdForm({ ...pwdForm, confirmPassword: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#D8E7E4] text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
