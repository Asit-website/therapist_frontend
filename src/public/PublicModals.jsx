import React, { useMemo, useState } from 'react';
import {
  Lock,
  UserCheck,
  CreditCard,
  CheckCircle2,
  MessageCircle,
  Send,
  X,
  Star,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  Avatar,
  Modal,
  PasswordInput,
  PhotoUploadField,
  StatusBadge,
} from '../components/common/UI';
import { formatINR } from '../utils/format';
import { getTherapistSlotsForDate } from '../utils/schedule';
import { getTherapistPricingTier } from '../data/mockData';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function AuthModal({
  open,
  onClose,
  initialMode = 'login',
  bookingPrompt = false,
  customers,
  therapists = [],
  crmUsers = [],
  onCustomerLogin,
  onCustomerSignup,
  onAdminLogin,
  onTherapistLogin,
  onCrmLogin,
}) {
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login');

  // Unified Login
  const [email, setEmail] = useState(
    initialMode === 'admin'
      ? 'admin@serenecare.in'
      : initialMode === 'crm'
      ? 'crm@becalmio.in'
      : 'aarav.mehta@gmail.com'
  );
  const [password, setPassword] = useState(
    initialMode === 'admin'
      ? 'Admin@2026'
      : initialMode === 'crm'
      ? 'Crm@2026'
      : 'Client@2026'
  );

  // Customer Sign Up
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    phone: '',
    avatarUrl: '',
    city: 'Mumbai',
    primaryConcern: 'Anxiety & Stress',
    password: '',
  });

  const [errorMsg, setErrorMsg] = useState('');

  const handleUnifiedLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setErrorMsg('Please enter your email address and password.');
      return;
    }

    // 1. Admin Account
    if (cleanEmail === 'admin@serenecare.in' || cleanEmail.startsWith('admin@')) {
      onAdminLogin({
        name: 'Asit Mandal',
        email: cleanEmail,
        role: 'Super Admin',
      });
      return;
    }

    // 2. CRM Staff Account (Matches Admin-created CRM users with password verification)
    const matchedCrmUser = crmUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail
    );
    if (matchedCrmUser) {
      if (password !== matchedCrmUser.password) {
        setErrorMsg(
          'Incorrect password for this CRM staff account. Check Admin Panel → CRM Staff.'
        );
        return;
      }
      if (matchedCrmUser.status !== 'Active') {
        setErrorMsg(
          'This CRM staff account is suspended. Please contact Super Admin.'
        );
        return;
      }
      onCrmLogin?.(matchedCrmUser);
      return;
    }

    if (
      cleanEmail === 'crm@becalmio.in' ||
      cleanEmail === 'crm@serenecare.in' ||
      cleanEmail.startsWith('crm@')
    ) {
      onCrmLogin?.({
        id: 'CRM-101',
        name: 'Riya Kapoor',
        email: cleanEmail,
        role: 'CRM Care Desk',
      });
      return;
    }

    // 2. Therapist Account
    const matchedTherapist = therapists.find(
      (t) => t.email.toLowerCase() === cleanEmail
    );
    if (matchedTherapist) {
      const expectedPassword = matchedTherapist.password || 'Therapist@2026';
      if (password !== expectedPassword) {
        setErrorMsg('Incorrect password for this therapist account.');
        return;
      }
      if (matchedTherapist.status === 'rejected') {
        setErrorMsg(
          'This therapist account is deactivated. Please contact Super Admin.'
        );
        return;
      }
      if (onTherapistLogin) {
        onTherapistLogin(matchedTherapist);
      }
      return;
    }

    // 3. Customer Account
    const matchedCustomer = customers.find(
      (c) => c.email.toLowerCase() === cleanEmail
    );
    if (matchedCustomer) {
      const expectedPassword = matchedCustomer.password || 'Client@2026';
      if (password !== expectedPassword) {
        setErrorMsg('Incorrect password for this client account.');
        return;
      }
      if (matchedCustomer.status === 'Suspended') {
        setErrorMsg(
          'This client account is suspended. Please contact support.'
        );
        return;
      }
      onCustomerLogin(matchedCustomer);
      return;
    }

    setErrorMsg(
      'Account not found. Try a demo account below or create a new client account via Sign Up.'
    );
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!signupForm.name.trim() || !signupForm.email.trim()) return;
    onCustomerSignup(signupForm);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Welcome to BeCalmio"
      subtitle="Unified sign-in for Clients, CRM Portal, Therapists & Admin"
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        {bookingPrompt && (
          <div className="p-3 rounded-xl bg-[#E6F4F1] border border-[#BDE0D9] text-xs text-[#0F766E] font-medium flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Login required to book:</strong> Sign in or create a free client account first — you&apos;ll complete your booking right inside your Client Panel.
            </span>
          </div>
        )}

        {/* Login vs Sign Up Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F6F4] border border-[#E2EAE5]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              mode === 'login'
                ? 'bg-white text-[#162A28] shadow-xs'
                : 'text-[#62756D]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              mode === 'signup'
                ? 'bg-[#0F766E] text-white shadow-xs'
                : 'text-[#62756D]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" /> Client Sign Up
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleUnifiedLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Password
              </label>
              <PasswordInput
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              Sign In
            </button>

            {/* Quick Role Demo Fillers */}
            <div className="pt-3 border-t border-[#EEF3F0] space-y-2">
              <p className="text-[11px] font-medium text-[#62756D] text-center">
                Quick Demo Accounts (Auto-routes to panel):
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('aarav.mehta@gmail.com');
                    setPassword('Client@2026');
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#EFF6F2] hover:bg-[#E0EDE6] text-[11px] font-semibold text-[#0F766E] cursor-pointer"
                >
                  Client Demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@serenecare.in');
                    setPassword('Admin@2026');
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#E8F1F8] hover:bg-[#D7E7F4] text-[11px] font-semibold text-[#1E547A] cursor-pointer"
                >
                  Admin Demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('ananya.sharma@serenecare.in');
                    setPassword('Therapist@2026');
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F0EEFA] hover:bg-[#E2DEF5] text-[11px] font-semibold text-[#4F428C] cursor-pointer"
                >
                  Therapist Demo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('crm@becalmio.in');
                    setPassword('Crm@2026');
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#E6F4F1] hover:bg-[#D0EAE4] text-[11px] font-semibold text-[#0D5F59] border border-[#BDE0D9] cursor-pointer"
                >
                  CRM Demo
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-3">
            <PhotoUploadField
              label="Profile Photo (Optional)"
              value={signupForm.avatarUrl}
              name={signupForm.name}
              color="#0F766E"
              onChange={(url) => setSignupForm({ ...signupForm, avatarUrl: url })}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={signupForm.name}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, name: e.target.value })
                  }
                  placeholder="Your name"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={signupForm.phone}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, phone: e.target.value })
                  }
                  placeholder="+91 98..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={signupForm.email}
                onChange={(e) =>
                  setSignupForm({ ...signupForm, email: e.target.value })
                }
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={signupForm.city}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, city: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                  Primary Concern
                </label>
                <input
                  type="text"
                  value={signupForm.primaryConcern}
                  onChange={(e) =>
                    setSignupForm({
                      ...signupForm,
                      primaryConcern: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Create Password *
              </label>
              <PasswordInput
                required
                value={signupForm.password}
                onChange={(e) =>
                  setSignupForm({ ...signupForm, password: e.target.value })
                }
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer"
            >
              Create Free Account
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}

export function TherapistPublicProfileModal({
  therapist,
  appointments,
  onClose,
  onBookSlot,
}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-11');

  const slotInfo = useMemo(() => {
    if (!therapist) return { dayKey: '', ranges: [], slots: [] };
    return getTherapistSlotsForDate(therapist, selectedDate, appointments);
  }, [therapist, selectedDate, appointments]);

  if (!therapist) return null;

  return (
    <Modal
      open={Boolean(therapist)}
      onClose={onClose}
      title={therapist.name}
      subtitle={`${therapist.qualifications.join(' • ')} • ${therapist.experienceYears} yrs experience`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={therapist.name}
              src={therapist.avatarUrl}
              color={therapist.avatarColor}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={therapist.availabilityStatus} />
                <span className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {therapist.rating} ({therapist.reviewsCount} reviews)
                </span>
              </div>
              <p className="text-xs text-[#62756D] mt-1">
                License: {therapist.licenseNumber} • Speaks:{' '}
                {therapist.languages.join(', ')}
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-lg font-bold text-[#172721]">
              {formatINR(therapist.sessionFee)}
            </p>
            <p className="text-[11px] text-[#62756D]">per 50-min session</p>
          </div>
        </div>

        <div>
          <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-1.5">
            About Clinician
          </h5>
          <p className="text-sm text-[#32463E] leading-relaxed">{therapist.bio}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
              Qualifications
            </h5>
            <div className="flex flex-wrap gap-1.5">
              {therapist.qualifications.map((q) => (
                <span
                  key={q}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF4EE] text-[#1F5442] text-xs font-medium"
                >
                  <Award className="w-3 h-3" /> {q}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
              Specializations
            </h5>
            <div className="flex flex-wrap gap-1.5">
              {therapist.specializations.map((sp) => (
                <span
                  key={sp}
                  className="px-2.5 py-1 rounded-lg bg-[#EEEDF8] text-[#454880] text-xs font-medium"
                >
                  {sp}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly Hours Summary */}
        <div>
          <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
            Weekly Availability Schedule
          </h5>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {DAYS.map((d) => {
              const shifts = therapist.weeklyAvailability?.[d] || [];
              return (
                <div
                  key={d}
                  className="p-2.5 rounded-xl border border-[#E5ECE8] bg-[#FAFDFB]"
                >
                  <p className="font-bold text-[#0F766E]">{d}</p>
                  <p className="text-[11px] text-[#4A5D55] mt-0.5">
                    {shifts.length ? shifts.join(', ') : 'Off'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Slot Picker */}
        <div className="p-4 rounded-2xl border border-[#DCE8E1] bg-[#FAFDFB] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h5 className="text-xs font-bold text-[#172721]">
                Check Live Slots & Book ({slotInfo.dayKey})
              </h5>
              <p className="text-[11px] text-[#62756D]">
                Select a date and click an available time slot
              </p>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white text-xs"
            />
          </div>

          {slotInfo.slots.length === 0 ? (
            <p className="text-xs text-[#62756D] py-3">
              No shifts scheduled on {slotInfo.dayKey}. Try another date.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {slotInfo.slots.map((s) => (
                <button
                  key={s.slot}
                  disabled={s.occupied}
                  onClick={() => onBookSlot(therapist.id, selectedDate, s.slot)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    s.occupied
                      ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed line-through'
                      : 'bg-white text-[#0F766E] border-[#B8D5C7] hover:bg-[#0F766E] hover:text-white cursor-pointer'
                  }`}
                >
                  {s.slot}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function BookingCheckoutModal({
  open,
  onClose,
  therapists,
  packages,
  appointments,
  loggedInCustomer,
  prefill,
  onCompleteBooking,
}) {
  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );
  const prefilledPackage = packages.find((p) => p.id === prefill?.packageId);
  const preferredTherapist = approvedTherapists.find(
    (t) =>
      getTherapistPricingTier(t.experienceYears).id === prefilledPackage?.tierId
  );

  const [step, setStep] = useState(1); // 1: Schedule, 2: Online Payment, 3: Confirmed
  const [therapistId, setTherapistId] = useState(
    prefill?.therapistId || preferredTherapist?.id || approvedTherapists[0]?.id || 'TH-101'
  );
  const [selectedPkgId, setSelectedPkgId] = useState(prefill?.packageId || 'SINGLE');
  const [date, setDate] = useState(prefill?.date || '2026-12-11');
  const [time, setTime] = useState(prefill?.time || '');
  const [mode, setMode] = useState('Video');
  const [topic, setTopic] = useState('Initial Mental Health Consultation');
  const [clientName, setClientName] = useState(loggedInCustomer?.name || '');
  const [clientEmail, setClientEmail] = useState(loggedInCustomer?.email || '');
  const [clientPhone, setClientPhone] = useState(loggedInCustomer?.phone || '');
  const [gateway, setGateway] = useState('Razorpay UPI');
  const [confirmedRef, setConfirmedRef] = useState('');

  const selectedTherapist =
    approvedTherapists.find((t) => t.id === therapistId) || approvedTherapists[0];
  const activePackages = packages.filter((p) => p.status === 'Active');
  const selectedPkg = activePackages.find((p) => p.id === selectedPkgId) || null;

  const scheduleInfo = useMemo(
    () => getTherapistSlotsForDate(selectedTherapist, date, appointments),
    [selectedTherapist, date, appointments]
  );

  const effectiveTime = useMemo(() => {
    if (time && scheduleInfo.slots.some((s) => s.slot === time && !s.occupied)) {
      return time;
    }
    return scheduleInfo.slots.find((s) => !s.occupied)?.slot || '';
  }, [time, scheduleInfo]);

  const payableAmount = selectedPkg
    ? selectedPkg.price
    : selectedTherapist?.sessionFee || 1599;

  const handleProceedPayment = (e) => {
    e.preventDefault();
    if (!effectiveTime || !clientName.trim() || !clientEmail.trim()) return;
    setStep(2);
  };

  const handlePayNow = () => {
    const txnId = onCompleteBooking({
      customerName: clientName.trim(),
      customerEmail: clientEmail.trim(),
      customerPhone: clientPhone.trim() || '+91 98000 00000',
      therapistId: selectedTherapist.id,
      therapistName: selectedTherapist.name,
      date,
      time: effectiveTime,
      mode,
      packageId: selectedPkg ? selectedPkg.id : null,
      packageUsed: selectedPkg ? selectedPkg.name : 'Single Session',
      amount: payableAmount,
      gateway,
      topic: topic || 'Online Consultation',
    });
    setConfirmedRef(txnId || 'CONFIRMED');
    setStep(3);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        step === 1
          ? 'Book Online Consultation'
          : step === 2
          ? 'Secure Online Payment'
          : 'Booking Confirmed!'
      }
      subtitle={
        step === 1
          ? 'Choose specialist, package or single session & available slot'
          : step === 2
          ? 'Encrypted Razorpay Gateway Checkout'
          : 'Your session & payment receipt have been generated'
      }
      maxWidth="max-w-xl"
    >
      {step === 1 && (
        <form onSubmit={handleProceedPayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Therapist
              </label>
              <select
                value={therapistId}
                onChange={(e) => {
                  setTherapistId(e.target.value);
                  setTime('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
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
                Consultation Plan / Package
              </label>
              <select
                value={selectedPkg?.id || 'SINGLE'}
                onChange={(e) => setSelectedPkgId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="SINGLE">
                  Single Session ({formatINR(selectedTherapist?.sessionFee || 1599)})
                </option>
                {activePackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sessionsCount} sess • {formatINR(p.price)})
                    </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Date
              </label>
              <input
                required
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Time Slot ({scheduleInfo.dayKey})
              </label>
              <select
                required
                value={effectiveTime}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                {scheduleInfo.slots.length === 0 ? (
                  <option value="">Off day ({scheduleInfo.dayKey})</option>
                ) : (
                  scheduleInfo.slots.map((s) => (
                    <option key={s.slot} value={s.slot} disabled={s.occupied}>
                      {s.slot} {s.occupied ? '(Occupied)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Session Mode
              </label>
              <div className="grid grid-cols-3 gap-1">
                {['Video', 'Audio', 'Chat'].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setMode(m)}
                    className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                      mode === m
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#4A5D55] border-[#DCE6E0]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Your Name *
              </label>
              <input
                required
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Email *
              </label>
              <input
                required
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Phone
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Consultation Focus / Concern
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1] flex items-center justify-between">
            <span className="text-xs font-medium text-[#4A5D55]">
              Payable Amount ({selectedPkg ? selectedPkg.name : 'Single Session'})
            </span>
            <span className="text-lg font-bold text-[#0F766E]">
              {formatINR(payableAmount)}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!effectiveTime}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white cursor-pointer"
            >
              Continue to Payment
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#62756D]">Clinician</span>
              <span className="font-semibold text-[#172721]">
                {selectedTherapist?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#62756D]">Slot</span>
              <span className="font-semibold text-[#172721]">
                {date} • {effectiveTime} ({mode})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#62756D]">Plan</span>
              <span className="font-semibold text-[#172721]">
                {selectedPkg ? selectedPkg.name : 'Single Consultation'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#DCE8E1] text-sm font-bold">
              <span>Total Payable</span>
              <span className="text-[#0F766E]">{formatINR(payableAmount)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-2">
              Select Payment Method
            </label>
            <div className="space-y-2">
              {[
                { id: 'Razorpay UPI', label: 'UPI (GPay, PhonePe, Paytm, BHIM)' },
                { id: 'Razorpay Card', label: 'Credit / Debit Card (Visa, Mastercard, RuPay)' },
                { id: 'Razorpay NetBanking', label: 'NetBanking (HDFC, ICICI, SBI, Axis)' },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer ${
                    gateway === opt.id
                      ? 'border-[#0F766E] bg-[#F3F8F5]'
                      : 'border-[#DCE6E0]'
                  }`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    checked={gateway === opt.id}
                    onChange={() => setGateway(opt.id)}
                    className="accent-[#0F766E]"
                  />
                  <CreditCard className="w-4 h-4 text-[#0F766E]" />
                  <span className="font-medium text-[#172721]">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handlePayNow}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#134E4A] hover:bg-[#1F4438] text-white cursor-pointer"
            >
              Pay {formatINR(payableAmount)} & Confirm Booking
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="py-4 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-[#172721]">
              Appointment & Payment Confirmed
            </h4>
            <p className="text-xs text-[#62756D] mt-1">
              Booking & transaction logged ({confirmedRef}). Your session link has been
              sent to {clientEmail}.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] text-left text-xs space-y-1.5">
            <p>
              <strong>Therapist:</strong> {selectedTherapist?.name}
            </p>
            <p>
              <strong>Schedule:</strong> {date} at {effectiveTime} ({mode})
            </p>
            <p>
              <strong>Paid:</strong> {formatINR(payableAmount)} via {gateway}
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      )}
    </Modal>
  );
}

export function LiveChatWidget({ onOpenBooking }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hi there! Welcome to SereneCare. Looking for the right therapist or help with a package?',
    },
  ]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    let reply =
      'Our Care Coordinators are available daily 8 AM – 10 PM. You can browse verified therapists by tier or start a consultation from ₹699.';
    if (lower.includes('anxiety') || lower.includes('stress') || lower.includes('therapist')) {
      reply =
        'For anxiety & burnout, Dr. Ananya Sharma (CBT) and Meera Nair (Mindfulness & Trauma) have open slots today. Would you like to book a slot?';
    } else if (lower.includes('package') || lower.includes('price')) {
      reply =
        'Packages include 3, 5, or 8 sessions, with prices from ₹1,899 to ₹13,999 depending on therapist tier. Single sessions start at ₹699.';
    } else if (lower.includes('refund') || lower.includes('cancel')) {
      reply =
        'Cancellations >24 hours before your session get a 100% full refund or free reschedule!';
    }
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: clean },
      { from: 'bot', text: reply },
    ]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="w-80 sm:w-90 bg-white rounded-2xl border border-[#D4E6E2] shadow-2xl overflow-hidden flex flex-col animate-modal-pop">
          <div className="bg-gradient-to-r from-[#0F766E] to-[#115E59] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#CCFBF1]" />
              </div>
              <div>
                <p className="text-xs font-bold">SereneCare Live Concierge</p>
                <p className="text-[10px] text-[#CCFBF1]">
                  ● Online • Replies instantly
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 h-64 overflow-y-auto space-y-2.5 bg-[#F8FAF9]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.from === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[82%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    m.from === 'user'
                      ? 'bg-[#0F766E] text-white rounded-br-xs'
                      : 'bg-white border border-[#E5ECE8] text-[#172721] rounded-bl-xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-white border-t border-[#EEF3F0] flex flex-wrap gap-1.5">
            {[
              'Find anxiety therapist',
              'Package pricing',
              'Refund policy',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-[#EFF5F1] hover:bg-[#E1EDE6] text-[11px] font-medium text-[#0F766E] cursor-pointer"
              >
                {chip}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenBooking();
              }}
              className="px-2.5 py-1 rounded-full bg-[#134E4A] text-[11px] font-semibold text-white cursor-pointer"
            >
              Book Now →
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-[#E5ECE8] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything confidentially..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#0F766E] text-white cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold shadow-xl border border-[#14B8A6]/40 cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.98]"
        >
          <MessageCircle className="w-4 h-4 text-[#CCFBF1]" />
          <span>Live Care Chat</span>
        </button>
      )}
    </div>
  );
}
