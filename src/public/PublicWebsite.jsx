import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Star,
  Check,
  Search,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Mail,
  MapPin,
  Clock,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  CheckCircle2,
  Award,
  Brain,
  Heart,
  Flame,
  Users,
  Moon,
  Shield,
  Calendar,
  Sparkles,
  Video,
} from 'lucide-react';
import { Avatar, BrandLogo, StatusBadge } from '../components/common/UI';
import { formatINR } from '../utils/format';
import { getTherapistSlotsForDate } from '../utils/schedule';
import {
  SPECIALIZATIONS_CATALOG,
  THERAPIST_PRICING_TIERS,
  getTherapistPricingTier,
} from '../data/mockData';
import {
  CARE_CONCERNS,
  CLINICAL_PILLARS,
  FAQS_LIST,
  POLICY_CONTENT,
  TESTIMONIALS,
} from './publicData';
import {
  AuthModal,
  LiveChatWidget,
  TherapistPublicProfileModal,
} from './PublicModals';

const CONCERN_ICONS = {
  anxiety: Brain,
  depression: Heart,
  burnout: Flame,
  couples: Users,
  trauma: Shield,
  sleep: Moon,
};

export function PublicWebsite({
  therapists,
  packages,
  appointments,
  customers,
  crmUsers = [],
  loggedInCustomer,
  loggedInTherapist,
  onCustomerLogin,
  onCustomerSignup,
  onCustomerLogout,
  onTherapistLogin,
  onTherapistLogout,
  onAdminLogin,
  onCrmLogin,
  onRequireLoginForBooking,
  onCancelPendingBooking,
  onRedirectCustomerBooking,
  onNotify,
}) {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const validPages = new Set([
    'home',
    'therapists',
    'packages',
    'about',
    'faqs',
    'contact',
    'privacy',
    'terms',
    'cancellation',
  ]);
  const rawSlug = location.pathname.replace(/^\//, '').toLowerCase();
  const isAuthRoute =
    rawSlug === 'login' || rawSlug === 'signup' || rawSlug === 'crm-login';
  const page = validPages.has(rawSlug) ? rawSlug : 'home';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Auth modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [authBookingPrompt, setAuthBookingPrompt] = useState(false);

  // Quick hero concern selector
  const [heroConcern, setHeroConcern] = useState('All');
  const [activeConcernId, setActiveConcernId] = useState(
    CARE_CONCERNS[0]?.id || 'anxiety'
  );

  // Active package tier tab
  const [selectedPkgTier, setSelectedPkgTier] = useState('T1');

  // Therapist directory filters
  const [therapistQuery, setTherapistQuery] = useState('');
  const [specFilter, setSpecFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [profileTherapist, setProfileTherapist] = useState(null);

  // FAQs accordion
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Contact form
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Therapist Matching Help',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);

  const approvedTherapists = useMemo(
    () => therapists.filter((t) => t.status === 'approved'),
    [therapists]
  );

  const activePackages = useMemo(
    () => packages.filter((p) => p.status === 'Active'),
    [packages]
  );

  const filteredTherapists = useMemo(() => {
    const q = therapistQuery.trim().toLowerCase();
    return approvedTherapists.filter((t) => {
      if (specFilter !== 'All' && !t.specializations.includes(specFilter))
        return false;
      if (modeFilter !== 'All' && !t.modes.includes(modeFilter)) return false;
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
  }, [approvedTherapists, specFilter, modeFilter, therapistQuery]);

  const navigate = (nextPage) => {
    routerNavigate(`/${nextPage}`);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTherapistsForConcern = (specialization) => {
    setSpecFilter(specialization || 'All');
    navigate('therapists');
  };

  const openAuth = (mode = 'login', fromBooking = false) => {
    if (!fromBooking) {
      setAuthBookingPrompt(false);
      onCancelPendingBooking?.();
    }
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const openBooking = (prefill = null) => {
    if (loggedInCustomer) {
      onRedirectCustomerBooking?.(prefill);
      return;
    }
    onRequireLoginForBooking?.(prefill);
    setAuthBookingPrompt(true);
    openAuth('login', true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthBookingPrompt(false);
    onCancelPendingBooking?.();
    if (isAuthRoute) {
      routerNavigate('/home');
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    onNotify('Thank you! Our Care Coordinator will reach out within 2 hours.');
    setContactForm({
      name: '',
      email: '',
      phone: '',
      subject: 'Therapist Matching Help',
      message: '',
    });
  };

  const NAV_LINKS = [
    { id: 'home', label: 'Home' },
    { id: 'therapists', label: 'Therapists' },
    { id: 'packages', label: 'Packages' },
    { id: 'about', label: 'About Us' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'contact', label: 'Contact' },
  ];

  const activePolicy = POLICY_CONTENT[page];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9F8] text-[#162A28]">
      {/* Top Clinical Assurance Strip */}
      <div className="bg-[#0F766E] text-[#E6F7F4] text-[11px] px-4 py-2 text-center tracking-wide font-medium">
        100% Confidential • RCI-Verified Psychologists • Online Video, Audio &amp; Live Chat Consultations • Helpline: 14416
      </div>

      {/* Public Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2ECE9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center cursor-pointer text-left shrink-0"
          >
            <BrandLogo size="lg" />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  page === item.id
                    ? 'bg-[#E6F4F1] text-[#0F766E] font-semibold'
                    : 'text-[#4B6360] hover:text-[#162A28] hover:bg-[#F2F8F7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Auth & Booking Controls */}
          <div className="flex items-center gap-2">
            {loggedInCustomer ? (
              <div className="hidden sm:flex items-center gap-2 pr-1">
                <button
                  onClick={() => routerNavigate('/customer/dashboard')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-[#E6F4F1] hover:bg-[#D5EDE8] text-[#0F766E] text-xs font-semibold cursor-pointer"
                >
                  <Avatar
                    name={loggedInCustomer.name}
                    src={loggedInCustomer.avatarUrl}
                    color="#0F766E"
                    size="sm"
                  />
                  {loggedInCustomer.name.split(' ')[0]} ({loggedInCustomer.creditsRemaining}{' '}
                  credits)
                </button>
                <button
                  onClick={onCustomerLogout}
                  title="Logout"
                  className="p-2 rounded-xl border border-[#DCE6E0] text-[#4A5D55] hover:bg-[#F3F7F5] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : loggedInTherapist ? (
              <div className="hidden sm:flex items-center gap-2 pr-1">
                <button
                  onClick={() => routerNavigate('/therapist/dashboard')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-[#EEF0FA] hover:bg-[#E1E4F6] text-[#454880] text-xs font-semibold cursor-pointer"
                >
                  <Avatar
                    name={loggedInTherapist.name}
                    src={loggedInTherapist.avatarUrl}
                    color={loggedInTherapist.avatarColor}
                    size="sm"
                  />
                  {loggedInTherapist.name.split(' ').slice(0, 2).join(' ')} (Therapist Panel)
                </button>
                <button
                  onClick={onTherapistLogout}
                  title="Logout"
                  className="p-2 rounded-xl border border-[#DCE6E0] text-[#4A5D55] hover:bg-[#F3F7F5] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#F3F7F5] text-xs font-semibold text-[#172721] cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" /> Login
                </button>
                <button
                  onClick={() => openAuth('signup')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF6F2] hover:bg-[#E1EEE7] text-xs font-semibold text-[#1E5441] cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Sign Up
                </button>
              </div>
            )}

            <button
              onClick={() => openBooking()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
            >
              Book Session
            </button>

            <button
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-[#DCE6E0] text-[#172721]"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-[#E5ECE8] bg-white px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`px-3 py-2 rounded-xl text-left text-xs font-semibold ${
                    page === item.id
                      ? 'bg-[#EAF4EE] text-[#1E5441]'
                      : 'text-[#4A5D55] bg-[#F6F8F6]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EEF3F0]">
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  openAuth('login');
                }}
                className="flex-1 py-2 rounded-xl border border-[#DCE6E0] text-xs font-semibold"
              >
                Login
              </button>
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  openAuth('signup');
                }}
                className="flex-1 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN PUBLIC CONTENT */}
      <main className="flex-1">
        <div key={page} className="animate-page-enter">
        {/* ================= HOME PAGE ================= */}
        {page === 'home' && (
          <div>
            {/* Editorial Warm-Pearl Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#FBF9F4] via-[#F1F8F5] to-[#E6F4EF] border-b border-[#DCEAE4]">
              {/* Soft Organic Ambient Glows */}
              <div className="pointer-events-none absolute -top-32 -left-28 w-[420px] h-[420px] rounded-full bg-[#99F6E4]/25 blur-3xl" />
              <div className="pointer-events-none absolute top-1/4 right-1/3 w-72 h-72 rounded-full bg-[#FDE68A]/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 -right-20 w-[480px] h-[480px] rounded-full bg-[#0F766E]/12 blur-3xl" />

              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-18 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                {/* Left Editorial Story */}
                <div className="lg:col-span-6 space-y-6">
                  {/* Live Clinicians Overlapping Stack Pill */}
                  <div className="inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-[#D4E6DF] shadow-xs">
                    <div className="flex -space-x-2">
                      {approvedTherapists.slice(0, 3).map((th) => (
                        <Avatar
                          key={th.id}
                          name={th.name}
                          src={th.avatarUrl}
                          color={th.avatarColor}
                          size="sm"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#163530] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      {approvedTherapists.length * 15}+ RCI Psychologists Online Today
                    </span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.03em] text-[#0D2623] leading-[1.06]">
                    A quieter mind begins with the{' '}
                    <span className="inline-block bg-[#D4EFE7] text-[#0B3531] px-3 py-0.5 rounded-2xl mt-1">
                      right conversation.
                    </span>
                  </h1>

                  <p className="text-base sm:text-[17px] text-[#445D58] leading-relaxed max-w-xl">
                    BeCalmio connects you with verified clinical psychologists across
                    4 transparent experience tiers starting at{' '}
                    <strong className="text-[#0F766E]">₹699/session</strong> — via
                    private encrypted video, audio, or live chat.
                  </p>

                  {/* Interactive Matcher Search Bar */}
                  <div className="space-y-3 max-w-xl">
                    <div className="p-2 rounded-2xl bg-white border border-[#C6DFD7] shadow-lg shadow-[#0F766E]/8 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <select
                        value={heroConcern}
                        onChange={(e) => setHeroConcern(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 rounded-xl text-sm text-[#172721] bg-transparent focus:outline-none font-medium"
                      >
                        <option value="All">What is weighing on you today?</option>
                        {SPECIALIZATIONS_CATALOG.map((sp) => (
                          <option key={sp} value={sp}>
                            {sp}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => openTherapistsForConcern(heroConcern)}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0B3531] hover:bg-[#0F4C46] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0 transition-all"
                      >
                        Find Therapist <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#5E7471] font-semibold mr-1">
                        Quick match:
                      </span>
                      {[
                        'Anxiety & Panic',
                        'Workplace Burnout',
                        'Couples & Relationship',
                        'Sleep & Mindfulness',
                      ].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => openTherapistsForConcern(tag)}
                          className="px-3 py-1 rounded-full bg-white/90 hover:bg-[#0F766E] hover:text-white text-[#2F4E48] border border-[#D4E4DF] font-medium transition-colors cursor-pointer"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => openBooking()}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:from-[#115E59] hover:to-[#0F766E] text-white text-sm font-bold shadow-md shadow-[#0F766E]/20 cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <Calendar className="w-4 h-4" /> Book Confidential Session
                    </button>
                    <button
                      onClick={() => navigate('packages')}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-[#C6DFD7] hover:border-[#0F766E] hover:bg-[#F2FAF8] text-[#172721] text-sm font-semibold cursor-pointer transition-all"
                    >
                      View Care Packages
                    </button>
                  </div>

                  {/* Trust Assurance Badges */}
                  <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#48605B]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                      100% Confidential
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      4.86/5 Client Rating (3,400+ sessions)
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Clock className="w-4 h-4 text-[#0F766E]" />
                      Free Reschedule &gt;24h
                    </span>
                  </div>
                </div>

                {/* Right Layered Visual Stage + Live Clickable Slots */}
                <div className="lg:col-span-6 relative">
                  {/* Top-Right Floating Outcome Metric Pill */}
                  <div className="hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#DCE8E4] shadow-xl text-xs absolute -top-4 right-4 z-20 animate-float-slow">
                    <span className="w-8 h-8 rounded-xl bg-[#0B3531] text-[#5EEAD4] flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-bold text-[#162A28] leading-none">
                        Avg. +38% Calm Score
                      </p>
                      <p className="text-[10px] text-[#5E7471] mt-1">
                        Reported within 4 structured sessions
                      </p>
                    </div>
                  </div>

                  {/* Editorial Curved Sanctuary Frame */}
                  <div className="p-3 rounded-[36px] bg-white/80 backdrop-blur-md border border-white shadow-2xl shadow-[#0B3531]/12 relative">
                    <div className="rounded-[28px] overflow-hidden relative bg-[#0B3531]">
                      <img
                        src="/images/hero-wellness.jpg"
                        alt="Calm and warm therapy consultation room"
                        className="w-full h-[380px] sm:h-[470px] object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B3531]/55 to-transparent" />
                    </div>
                  </div>

                  {/* Bottom Interactive Quick-Book Slot Card */}
                  {(() => {
                    const heroTh = approvedTherapists[0];
                    const heroOpenSlots = heroTh
                      ? getTherapistSlotsForDate(heroTh, '2026-12-11', appointments)
                          .slots.filter((s) => !s.occupied)
                          .slice(0, 3)
                      : [];
                    return (
                      <div className="sm:absolute sm:-bottom-6 sm:left-5 sm:right-5 mt-4 sm:mt-0 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#D4E6E0] p-4 shadow-xl space-y-3 z-20">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              name={heroTh?.name || 'Dr. Ananya Sharma'}
                              src={heroTh?.avatarUrl}
                              color={heroTh?.avatarColor || '#0F766E'}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-[#172721] truncate">
                                  {heroTh?.name}
                                </p>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold shrink-0">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Open Today
                                </span>
                              </div>
                              <p className="text-[11px] text-[#5E7471] truncate">
                                {heroTh?.qualifications[0]} • {formatINR(heroTh?.sessionFee || 1999)}/sess
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              openBooking({
                                therapistId: heroTh?.id,
                                date: '2026-12-11',
                              })
                            }
                            className="px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer shrink-0"
                          >
                            Book Today
                          </button>
                        </div>

                        {heroOpenSlots.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EDF3F1]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5E7471] mr-1">
                              Dec 11 Slots:
                            </span>
                            {heroOpenSlots.map((s) => (
                              <button
                                key={s.slot}
                                type="button"
                                onClick={() =>
                                  openBooking({
                                    therapistId: heroTh?.id,
                                    date: '2026-12-11',
                                    time: s.slot,
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg bg-[#E6F4F1] hover:bg-[#0F766E] text-[#0F766E] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                {s.slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </section>

            {/* Interactive Concern & Specialist Matcher Band */}
            <section className="bg-white py-16 border-b border-[#E5ECE8]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                      Guided Clinical Support
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#14261F] mt-1">
                      Select what you&apos;re navigating — see your ideal match
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate('therapists')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    Browse all specialists <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {(() => {
                  const selectedConcern =
                    CARE_CONCERNS.find((c) => c.id === activeConcernId) ||
                    CARE_CONCERNS[0];
                  const matchedSpecialist =
                    approvedTherapists.find((t) =>
                      t.specializations.includes(selectedConcern.specialization)
                    ) || approvedTherapists[0];
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {CARE_CONCERNS.map((item) => {
                          const Icon = CONCERN_ICONS[item.id] || Brain;
                          const isSelected = item.id === selectedConcern.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setActiveConcernId(item.id)}
                              className={`text-left rounded-2xl border p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                                isSelected
                                  ? 'bg-[#F0FAF7] border-[#0F766E] ring-2 ring-[#0F766E]/20 shadow-sm'
                                  : 'bg-[#FAFDFC] border-[#E2ECE9] hover:border-[#A9D3C8] hover:bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}
                                >
                                  <Icon className="w-5 h-5" />
                                </div>
                                <span className="text-[11px] font-semibold text-[#5E7471] bg-white px-2.5 py-0.5 rounded-full border border-[#E5ECE8]">
                                  {item.sessionsAvg}
                                </span>
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-[#172721]">
                                  {item.title}
                                </h3>
                                <p className="text-xs text-[#586B63] mt-1 line-clamp-2 leading-relaxed">
                                  {item.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Live Recommended Match Card */}
                      <div className="lg:col-span-5 rounded-3xl bg-[#0B3531] text-white p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden shadow-xl">
                        <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#14B8A6]/20 blur-2xl" />
                        <div className="relative space-y-5">
                          <div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[#5EEAD4] text-[11px] font-bold">
                              <Sparkles className="w-3.5 h-3.5" /> Recommended Care
                              Match
                            </span>
                            <h3 className="text-xl font-bold mt-3">
                              {selectedConcern.title}
                            </h3>
                            <p className="text-xs text-[#C4E3DD] leading-relaxed mt-1.5">
                              {selectedConcern.description}
                            </p>
                          </div>

                          {matchedSpecialist && (
                            <div className="p-4 rounded-2xl bg-white/8 border border-white/15 backdrop-blur-sm space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                                  Best Available Clinician
                                </span>
                                <span className="text-xs font-bold text-amber-300">
                                  ★ {matchedSpecialist.rating}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <Avatar
                                  name={matchedSpecialist.name}
                                  src={matchedSpecialist.avatarUrl}
                                  color={matchedSpecialist.avatarColor}
                                  size="md"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-white truncate">
                                    {matchedSpecialist.name}
                                  </p>
                                  <p className="text-[11px] text-[#C4E3DD] truncate">
                                    {matchedSpecialist.qualifications[0]} •{' '}
                                    {formatINR(matchedSpecialist.sessionFee)}/sess
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="relative pt-5 flex flex-wrap gap-2.5">
                          {matchedSpecialist && (
                            <button
                              type="button"
                              onClick={() =>
                                openBooking({
                                  therapistId: matchedSpecialist.id,
                                  date: '2026-12-11',
                                })
                              }
                              className="flex-1 py-2.5 px-4 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D] text-xs font-bold cursor-pointer transition-colors"
                            >
                              Book with {matchedSpecialist.name.split(' ').slice(0, 2).join(' ')}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              openTherapistsForConcern(selectedConcern.specialization)
                            }
                            className="py-2.5 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 cursor-pointer transition-colors"
                          >
                            All Specialists →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </section>

            {/* Dark Botanical Sanctuary: Online Session & Clinical Pillars */}
            <section className="bg-[#0B3531] text-white py-16 lg:py-20 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-[#14B8A6]/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[#5EEAD4]/10 blur-3xl" />

              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Sanctuary Photo + Live Consultation UI Overlay */}
                <div className="lg:col-span-5 relative">
                  <div className="p-2.5 rounded-[32px] bg-white/10 border border-white/15 backdrop-blur-md shadow-2xl">
                    <div className="rounded-[24px] overflow-hidden relative">
                      <img
                        src="/images/online-session.jpg"
                        alt="Private online mental health consultation from home"
                        className="w-full h-[380px] object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#082623]/80 to-transparent" />
                    </div>
                  </div>
                  <div className="sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 mt-4 sm:mt-0 bg-[#0F443E]/95 backdrop-blur-lg rounded-2xl border border-white/15 p-4 shadow-xl space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-2 font-bold text-white">
                        <span className="w-7 h-7 rounded-xl bg-[#14B8A6]/20 text-[#5EEAD4] flex items-center justify-center">
                          <Video className="w-3.5 h-3.5" />
                        </span>
                        Encrypted Tele-Therapy Studio
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[10px] font-semibold">
                        256-bit E2EE
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C4E3DD]">
                      Join Video, Audio &amp; Chat sessions directly from your Client
                      Portal • 8 AM – 10 PM Daily
                    </p>
                  </div>
                </div>

                {/* Right Clinical Pillars */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#5EEAD4]">
                      Why Choose BeCalmio
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1.5 leading-tight">
                      Clinical rigor meets warm, accessible care
                    </h2>
                    <p className="text-sm text-[#CBE7E2] mt-2 max-w-xl">
                      Built for consistency — every consultation, prescription,
                      and progress check-in stays organized in one calm, private portal.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {CLINICAL_PILLARS.map((pillar) => (
                      <div
                        key={pillar.title}
                        className="p-5 rounded-2xl bg-white/8 border border-white/12 hover:bg-white/12 backdrop-blur-sm transition-all duration-200 space-y-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-[#14B8A6]/20 text-[#5EEAD4] flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                          <h3 className="text-sm font-bold text-white">
                            {pillar.title}
                          </h3>
                        </div>
                        <p className="text-xs text-[#C4E3DD] leading-relaxed">
                          {pillar.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Verified Therapists on Warm Cream Canvas */}
            <section className="bg-[#FBF9F4] border-b border-[#E5ECE8] py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                      Meet Our Clinicians
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#14261F] mt-1">
                      RCI-verified psychologists &amp; relationship therapists
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate('therapists')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    View all therapists ({approvedTherapists.length}){' '}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {approvedTherapists.slice(0, 3).map((th) => {
                    const tier = getTherapistPricingTier(th.experienceYears);
                    return (
                      <div
                        key={th.id}
                        className="rounded-3xl border border-[#E2ECE9] bg-white p-6 flex flex-col justify-between space-y-4 hover:border-[#0F766E] hover:shadow-xl hover:shadow-[#0F766E]/8 transition-all duration-300 hover:-translate-y-1"
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <Avatar
                                name={th.name}
                                src={th.avatarUrl}
                                color={th.avatarColor}
                                size="lg"
                              />
                              <div>
                                <h3 className="text-base font-bold text-[#172721]">
                                  {th.name}
                                </h3>
                                <p className="text-xs text-[#62756D]">
                                  {th.experienceYears} yrs exp • {th.licenseNumber}
                                </p>
                                <div className="flex items-center gap-2 mt-1 text-xs">
                                  <span className="inline-flex items-center gap-1">
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                    <span className="font-bold">{th.rating}</span>
                                    <span className="text-[#62756D]">
                                      ({th.reviewsCount})
                                    </span>
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] text-[10px] font-bold">
                                    {tier.id.replace('T', 'Tier ')}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <StatusBadge status={th.availabilityStatus} />
                          </div>

                          <p className="text-xs font-semibold text-[#1F5442]">
                            {th.qualifications.join(' • ')}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {th.specializations.map((sp) => (
                              <span
                                key={sp}
                                className="px-2.5 py-0.5 rounded-lg bg-[#F5F9F8] border border-[#DCE6E0] text-[#454880] text-[11px] font-medium"
                              >
                                {sp}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-[#586B63] leading-relaxed line-clamp-2">
                            {th.bio}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#E6EFEA] space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#62756D]">
                              {th.modes.join(' • ')} •{' '}
                              {th.languages.slice(0, 2).join(', ')}
                            </span>
                            <span className="font-bold text-sm text-[#172721]">
                              {formatINR(th.sessionFee)} / session
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setProfileTherapist(th)}
                              className="flex-1 py-2.5 rounded-xl bg-[#F5F9F8] border border-[#DCE6E0] hover:bg-[#EBF4F2] text-xs font-semibold text-[#172721] cursor-pointer transition-colors"
                            >
                              View Availability
                            </button>
                            <button
                              onClick={() =>
                                openBooking({
                                  therapistId: th.id,
                                  date: '2026-12-11',
                                })
                              }
                              className="flex-1 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer transition-colors"
                            >
                              Book Slot
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Consultation Packages by Tier (Popular Bundle Elevated in Dark Botanical) */}
            <section className="bg-white border-b border-[#E5ECE8] py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                      Transparent Experience Tiers
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#14261F] mt-1">
                      Flexible bundles designed for consistent healing
                    </h2>
                  </div>
                  <button
                    onClick={() => navigate('packages')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    Compare all 4 tiers <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Tier Selector Pills */}
                <div className="flex flex-wrap items-center gap-2 mb-8">
                  {THERAPIST_PRICING_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedPkgTier(tier.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        selectedPkgTier === tier.id
                          ? 'bg-[#0B3531] text-white border-[#0B3531] shadow-sm'
                          : 'bg-[#F6FAF9] text-[#4B6360] border-[#DCE6E0] hover:bg-[#E6F4F1]'
                      }`}
                    >
                      {tier.id.replace('T', 'Tier ')} • {formatINR(tier.sessionFee)}/sess ({tier.experience})
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {activePackages
                    .filter((pkg) => pkg.tierId === selectedPkgTier)
                    .map((pkg) => {
                      const perSess = Math.round(pkg.price / pkg.sessionsCount);
                      const savings = Math.max(0, pkg.originalPrice - pkg.price);
                      const discountPct =
                        pkg.originalPrice > pkg.price
                          ? Math.round((savings / pkg.originalPrice) * 100)
                          : 0;
                      const isPop = pkg.popular;
                      return (
                        <div
                          key={pkg.id}
                          className={`rounded-3xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                            isPop
                              ? 'bg-[#0B3531] text-white border-[#0B3531] shadow-2xl shadow-[#0B3531]/20'
                              : 'border-[#E2ECE9] bg-[#FAFDFC] text-[#172721] hover:shadow-md'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-semibold ${
                                  isPop ? 'text-[#5EEAD4]' : 'text-[#5E7471]'
                                }`}
                              >
                                {pkg.sessionsCount} Sessions Pack
                              </span>
                              {isPop ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#14B8A6] text-[#05201D] text-[10px] font-bold">
                                  <Sparkles className="w-3 h-3" /> BEST VALUE
                                </span>
                              ) : (
                                savings > 0 && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                    Save {formatINR(savings)} ({discountPct}%)
                                  </span>
                                )
                              )}
                            </div>
                            <h3 className="text-lg font-bold mt-2.5">
                              {pkg.name}
                            </h3>
                            <p
                              className={`text-xs mt-1 min-h-[32px] ${
                                isPop ? 'text-[#C4E3DD]' : 'text-[#62756D]'
                              }`}
                            >
                              {pkg.tagline}
                            </p>
                            <div className="mt-4 flex items-baseline gap-2">
                              <span className="text-3xl font-extrabold">
                                {formatINR(pkg.price)}
                              </span>
                              <span
                                className={`text-xs line-through ${
                                  isPop ? 'text-[#84ABA3]' : 'text-[#899B93]'
                                }`}
                              >
                                {formatINR(pkg.originalPrice)}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] font-semibold mt-1 ${
                                isPop ? 'text-[#5EEAD4]' : 'text-[#0F766E]'
                              }`}
                            >
                              {formatINR(perSess)} / session • {pkg.validityDays}d
                              validity
                            </p>
                            <ul
                              className={`mt-4 pt-4 border-t space-y-2 text-xs ${
                                isPop
                                  ? 'border-white/15 text-[#DDF2EE]'
                                  : 'border-[#EDF2EF] text-[#4A5D55]'
                              }`}
                            >
                              <li className="flex items-center gap-1.5">
                                <Check
                                  className={`w-3.5 h-3.5 ${
                                    isPop ? 'text-[#5EEAD4]' : 'text-[#0F766E]'
                                  }`}
                                />
                                Modes: {pkg.modes.join(', ')}
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check
                                  className={`w-3.5 h-3.5 ${
                                    isPop ? 'text-[#5EEAD4]' : 'text-[#0F766E]'
                                  }`}
                                />
                                Free reschedule &gt;24h
                              </li>
                            </ul>
                          </div>

                          <button
                            onClick={() => openBooking({ packageId: pkg.id })}
                            className={`mt-6 w-full py-3 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                              isPop
                                ? 'bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D]'
                                : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                            }`}
                          >
                            Select &amp; Pay Online
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            </section>

            {/* Client Stories & Real Outcomes */}
            <section className="bg-[#F4F8F7] py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                    Client Stories &amp; Reviews
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#14261F] mt-2">
                    Real progress from verified consultations
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {TESTIMONIALS.map((t) => {
                    const firstName = t.name.split(' ')[0].toLowerCase();
                    const matchedCust = customers.find((c) =>
                      c.name.toLowerCase().startsWith(firstName)
                    );
                    return (
                      <div
                        key={t.id}
                        className="bg-white rounded-3xl border border-[#E2ECE9] hover:border-[#0F766E] hover:shadow-lg transition-all duration-200 p-6 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-0.5 text-amber-400">
                              {Array.from({ length: t.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3.5 h-3.5 fill-amber-400"
                                />
                              ))}
                            </div>
                            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E]">
                              {t.concern}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#32463E] leading-relaxed">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                        </div>
                        <div className="pt-3 border-t border-[#EFF3F0] flex items-center gap-2.5 text-xs">
                          <Avatar
                            name={t.name}
                            src={matchedCust?.avatarUrl}
                            color="#0F766E"
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#172721] truncate">
                              {t.name}{' '}
                              <span className="font-normal text-[#62756D]">
                                ({t.city})
                              </span>
                            </p>
                            <p className="text-[11px] text-[#0F766E] truncate">
                              {t.therapist}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Grounded Bottom Sanctuary CTA */}
            <section className="bg-[#F4F8F7] pb-14">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#0B3531] via-[#0F524C] to-[#0F766E] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-2xl shadow-[#0B3531]/20">
                  <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#5EEAD4]/15 blur-3xl" />
                  <div className="relative space-y-2.5 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[11px] font-semibold text-[#5EEAD4]">
                      <Sparkles className="w-3.5 h-3.5" /> Confidential • Safe •
                      Judgment-Free
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold">
                      Ready to take your first gentle step toward calmer days?
                    </h2>
                    <p className="text-sm text-[#D7F2EC]">
                      Create your free client account in 30 seconds or book your
                      confidential consultation directly inside your Care Portal.
                    </p>
                  </div>
                  <div className="relative flex flex-wrap gap-3">
                    <button
                      onClick={() => openAuth('signup')}
                      className="px-6 py-3 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D] text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      Create Free Account
                    </button>
                    <button
                      onClick={() => openBooking()}
                      className="px-6 py-3 rounded-xl bg-white/12 hover:bg-white/22 text-white text-sm font-semibold border border-white/25 transition-all cursor-pointer"
                    >
                      Book Online Now
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= THERAPISTS LISTING PAGE ================= */}
        {page === 'therapists' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  Verified Specialists Directory
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                  Find Your Mental Health Specialist
                </h2>
                <p className="text-sm text-[#62756D] mt-1">
                  Inspect RCI qualifications, specializations, experience, and live weekly availability
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#EAF4EE] text-[#1E5441]">
                Showing {filteredTherapists.length} Verified Clinicians
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={therapistQuery}
                  onChange={(e) => setTherapistQuery(e.target.value)}
                  placeholder="Search therapist name, qualification, language..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div className="flex flex-wrap gap-2.5">
                <select
                  value={specFilter}
                  onChange={(e) => setSpecFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm bg-white"
                >
                  <option value="All">All Specializations</option>
                  {SPECIALIZATIONS_CATALOG.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={modeFilter}
                  onChange={(e) => setModeFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm bg-white"
                >
                  <option value="All">All Modes</option>
                  <option value="Video">Video</option>
                  <option value="Audio">Audio</option>
                  <option value="Chat">Chat</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTherapists.map((th) => (
                <div
                  key={th.id}
                  className="bg-white rounded-2xl border border-[#E5ECE8] p-5 flex flex-col justify-between space-y-4 hover:border-[#B9D3C7] transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={th.avatarUrl}
                          name={th.name}
                          color={th.avatarColor}
                          size="lg"
                        />
                        <div>
                          <h3 className="text-base font-bold text-[#172721]">
                            {th.name}
                          </h3>
                          <p className="text-xs text-[#62756D]">
                            {th.experienceYears} yrs exp • {th.licenseNumber}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span className="text-xs font-bold text-[#172721]">
                              {th.rating}
                            </span>
                            <span className="text-[11px] text-[#62756D]">
                              ({th.reviewsCount} reviews)
                            </span>
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={th.availabilityStatus} />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {th.qualifications.map((q) => (
                        <span
                          key={q}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EAF4EE] text-[#1F5442] text-[11px] font-medium"
                        >
                          <Award className="w-3 h-3" /> {q}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {th.specializations.map((sp) => (
                        <span
                          key={sp}
                          className="px-2 py-0.5 rounded-md bg-[#EEEDF8] text-[#454880] text-[11px] font-medium"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[#586B63] leading-relaxed line-clamp-2">
                      {th.bio}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EFF3F0] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#62756D] inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
                        {th.languages.join(', ')}
                      </span>
                      <span className="text-sm font-bold text-[#172721]">
                        {formatINR(th.sessionFee)}/sess
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setProfileTherapist(th)}
                        className="flex-1 py-2 rounded-xl border border-[#DCE6E0] hover:bg-[#F3F7F5] text-xs font-semibold text-[#172721] cursor-pointer"
                      >
                        Profile &amp; Slots
                      </button>
                      <button
                        onClick={() =>
                          openBooking({
                            therapistId: th.id,
                            date: '2026-12-11',
                          })
                        }
                        className="flex-1 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= PACKAGES & COMPARISON PAGE ================= */}
        {page === 'packages' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                Structured Care Plans
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                Consultation Packages &amp; Experience Tiers
              </h2>
              <p className="text-sm text-[#62756D] mt-1.5">
                Choose a specialist experience tier and save on multi-session journeys (3, 5, or 8 sessions)
              </p>
            </div>

            {/* Tier Overview Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {THERAPIST_PRICING_TIERS.map((tier) => {
                const active = selectedPkgTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedPkgTier(tier.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-md'
                        : 'bg-white text-[#172721] border-[#E5ECE8] hover:border-[#0F766E]'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        active ? 'text-[#CCFBF1]' : 'text-[#0F766E]'
                      }`}
                    >
                      {tier.id.replace('T', 'Tier ')} • {tier.experience}
                    </span>
                    <p className="text-sm font-bold mt-1">
                      {tier.label.replace(/^Tier \d+ — /, '')}
                    </p>
                    <p
                      className={`text-xs mt-1 ${
                        active ? 'text-[#E6F7F4]' : 'text-[#62756D]'
                      }`}
                    >
                      Base {formatINR(tier.sessionFee)} / session
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {activePackages
                .filter((pkg) => pkg.tierId === selectedPkgTier)
                .map((pkg) => {
                  const perSess = Math.round(pkg.price / pkg.sessionsCount);
                  const savings = Math.max(0, pkg.originalPrice - pkg.price);
                  return (
                    <div
                      key={pkg.id}
                      className={`bg-white rounded-2xl border p-6 flex flex-col justify-between ${
                        pkg.popular
                          ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20 shadow-md'
                          : 'border-[#E5ECE8]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#0F766E]">
                            {pkg.sessionsCount} Sessions Bundle
                          </span>
                          {pkg.popular ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                              POPULAR
                            </span>
                          ) : (
                            savings > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                Save {formatINR(savings)}
                              </span>
                            )
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-[#172721] mt-2">
                          {pkg.name}
                        </h3>
                        <p className="text-xs text-[#62756D] mt-1">
                          {pkg.description || pkg.tagline}
                        </p>
                        <div className="mt-4 flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-[#172721]">
                            {formatINR(pkg.price)}
                          </span>
                          <span className="text-xs text-[#899B93] line-through">
                            {formatINR(pkg.originalPrice)}
                          </span>
                        </div>
                        <p className="text-xs text-[#0F766E] font-semibold mt-0.5">
                          {formatINR(perSess)} / session
                        </p>

                        <ul className="mt-4 pt-4 border-t border-[#EFF3F0] space-y-2 text-xs text-[#3D524A]">
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#0F766E]" />
                            {pkg.sessionsCount} Private Consultations
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#0F766E]" />
                            {pkg.validityDays} Days Package Validity
                          </li>
                          <li className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#0F766E]" />
                            Modes: {pkg.modes.join(', ')}
                          </li>
                        </ul>
                      </div>

                      <button
                        onClick={() => openBooking({ packageId: pkg.id })}
                        aria-label={`Select ${pkg.name}`}
                        className="mt-6 min-h-11 w-full px-3 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold leading-4 text-center cursor-pointer"
                      >
                        Choose {pkg.sessionsCount}-Session Plan
                      </button>
                    </div>
                  );
                })}
            </div>

            {/* Package Comparison Table */}
            <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E5ECE8]">
                <h3 className="text-base font-bold text-[#172721]">
                  Side-by-Side Comparison ({selectedPkgTier.replace('T', 'Tier ')})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[#62756D] text-xs">
                      <th className="py-3.5 px-5">Feature</th>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <th key={p.id} className="py-3.5 px-4 font-bold text-[#172721]">
                            {p.sessionsCount} Sessions ({formatINR(p.price)})
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF3F0]">
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Package Price
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td key={p.id} className="py-3.5 px-4 font-bold text-[#0F766E]">
                            {formatINR(p.price)}{' '}
                            <span className="text-xs font-normal text-[#899B93] line-through">
                              {formatINR(p.originalPrice)}
                            </span>
                          </td>
                        ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Sessions Included
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td key={p.id} className="py-3.5 px-4">
                            {p.sessionsCount} sessions
                          </td>
                        ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Effective Per-Session Cost
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td key={p.id} className="py-3.5 px-4">
                            {formatINR(Math.round(p.price / p.sessionsCount))}
                          </td>
                        ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Validity Period
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td key={p.id} className="py-3.5 px-4">
                            {p.validityDays} days
                          </td>
                        ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Video / Audio / Chat
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td key={p.id} className="py-3.5 px-4">
                            {p.modes.join(', ')}
                          </td>
                        ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 px-5 font-medium text-[#62756D]">
                        Free Reschedule (&gt;24h)
                      </td>
                      {activePackages
                        .filter((p) => p.tierId === selectedPkgTier)
                        .map((p) => (
                          <td
                            key={p.id}
                            className="py-3.5 px-4 text-emerald-700 font-semibold"
                          >
                            Included
                          </td>
                        ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ================= ABOUT US PAGE ================= */}
        {page === 'about' && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
            <div className="bg-white rounded-3xl border border-[#E5ECE8] p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  About SereneCare
                </span>
                <h2 className="text-3xl font-bold text-[#172721]">
                  Making compassionate, clinical-grade therapy accessible everywhere.
                </h2>
                <p className="text-sm sm:text-base text-[#4A5D55] leading-relaxed">
                  SereneCare bridges the gap between individuals seeking emotional
                  support and verified mental health professionals. Every therapist
                  on our platform undergoes strict RCI/clinical credential screening,
                  ensuring ethical, evidence-based care using CBT, DBT, EMDR, and
                  Gottman relational methods.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-3">
                  <div>
                    <p className="text-xl font-bold text-[#0F766E]">100%</p>
                    <p className="text-xs text-[#62756D]">RCI Screened</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-[#0F766E]">12+</p>
                    <p className="text-xs text-[#62756D]">Languages</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-[#0F766E]">94.8%</p>
                    <p className="text-xs text-[#62756D]">Completion Rate</p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5">
                <img
                  src="/images/online-session.jpg"
                  alt="Online therapy care"
                  className="w-full h-64 object-cover rounded-2xl border border-[#E5ECE8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {CLINICAL_PILLARS.map((card) => (
                <div
                  key={card.title}
                  className="bg-white rounded-2xl border border-[#E5ECE8] p-6 space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EAF4EE] text-[#0F766E] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#172721]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#586B63] leading-relaxed">
                    {card.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= FAQS PAGE ================= */}
        {page === 'faqs' && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                Help &amp; Guidance
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-[#62756D] mt-1">
                Everything you need to know about privacy, booking, packages &amp; refunds
              </p>
            </div>

            <div className="space-y-3">
              {FAQS_LIST.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-bold text-[#172721] cursor-pointer"
                    >
                      <span>
                        <span className="text-[11px] font-semibold text-[#0F766E] bg-[#EAF4EE] px-2 py-0.5 rounded-md mr-2.5">
                          {faq.category}
                        </span>
                        {faq.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#0F766E] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#62756D] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-[#4A5D55] leading-relaxed border-t border-[#F2F6F4] pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= CONTACT US PAGE ================= */}
        {page === 'contact' && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  Contact Us
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                  We are here to guide you
                </h2>
                <p className="text-sm text-[#586B63] mt-2">
                  Need help choosing a therapist, corporate EAP partnership, or package
                  assistance? Reach out anytime.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0F766E] mt-0.5" />
                  <div>
                    <p className="font-bold text-[#172721]">Care Support Email</p>
                    <p className="text-[#62756D]">care@serenecare.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0F766E] mt-0.5" />
                  <div>
                    <p className="font-bold text-[#172721]">Support Hours</p>
                    <p className="text-[#62756D]">Mon – Sun, 8:00 AM – 10:00 PM IST</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0F766E] mt-0.5" />
                  <div>
                    <p className="font-bold text-[#172721]">Head Office</p>
                    <p className="text-[#62756D]">
                      Indiranagar 100 Ft Road, Bengaluru 560038
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Crisis Helpline Notice:</strong> If you or someone you know is
                experiencing an immediate crisis, please call India&apos;s Tele-MANAS
                helpline at <strong>14416</strong> or <strong>1800-891-4416</strong>.
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5ECE8] p-6">
              {contactSent ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#0F766E] mx-auto" />
                  <h3 className="text-lg font-bold text-[#172721]">
                    Message Received
                  </h3>
                  <p className="text-xs text-[#62756D]">
                    Our Care Coordinator team will reply shortly.
                  </p>
                  <button
                    onClick={() => setContactSent(false)}
                    className="px-4 py-2 rounded-xl bg-[#EEF5F1] text-xs font-semibold text-[#1E5441] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-[#172721]">
                    Send an Enquiry
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      type="text"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                      placeholder="Your Name *"
                      className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
                    />
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, email: e.target.value })
                      }
                      placeholder="Email Address *"
                      className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={contactForm.phone}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, phone: e.target.value })
                      }
                      placeholder="Phone Number"
                      className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
                    />
                    <select
                      value={contactForm.subject}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, subject: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm bg-white"
                    >
                      <option value="Therapist Matching Help">
                        Therapist Matching Help
                      </option>
                      <option value="Package & Billing Query">
                        Package &amp; Billing Query
                      </option>
                      <option value="Corporate Wellness / EAP">
                        Corporate Wellness / EAP
                      </option>
                    </select>
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, message: e.target.value })
                    }
                    placeholder="How can we support you?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Enquiry
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* ================= POLICY PAGES ================= */}
        {activePolicy && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white rounded-3xl border border-[#E5ECE8] p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#0F766E]">
                  {activePolicy.updated}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                  {activePolicy.title}
                </h2>
              </div>
              <div className="space-y-5">
                {activePolicy.sections.map((sec) => (
                  <div key={sec.heading} className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#172721]">
                      {sec.heading}
                    </h3>
                    <p className="text-sm text-[#4A5D55] leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        </div>
      </main>

      {/* Public Footer */}
      <footer className="bg-[#0F2E2C] text-[#CBE4E1] mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <BrandLogo onDark />
            <p className="leading-relaxed text-[#9CC1B2]">
              Online mental health consultancy connecting clients with verified
              clinical psychologists and structured therapy packages.
            </p>
          </div>

          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3">
              Explore
            </p>
            <ul className="space-y-2">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => navigate(l.id)}
                    className="hover:text-white cursor-pointer"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-bold text-white uppercase tracking-wider mb-3">
              Legal &amp; Policies
            </p>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => navigate('privacy')}
                  className="hover:text-white cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('terms')}
                  className="hover:text-white cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('cancellation')}
                  className="hover:text-white cursor-pointer"
                >
                  Cancellation &amp; Refund Policy
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-white uppercase tracking-wider">
              Portals
            </p>
            <button
              onClick={() => openAuth('login')}
              className="block hover:text-white cursor-pointer"
            >
              Customer Login / Registration
            </button>
            <button
              onClick={() => openAuth('crm')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-semibold hover:bg-[#115E59] cursor-pointer mr-2"
            >
              <Users className="w-3.5 h-3.5" /> CRM Login
            </button>
            <button
              onClick={() => openAuth('admin')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#244D40] text-white font-semibold hover:bg-[#0F766E] cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Admin Portal
            </button>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-[#8DB3A4]">
          © 2026 SereneCare Mental Health Consultancy Platform. All rights reserved.
        </div>
      </footer>

      {/* Modals & Visitor Live Chat */}
      <AuthModal
        key={`auth-${isAuthRoute ? rawSlug : authInitialMode}-${authModalOpen || isAuthRoute}-${authBookingPrompt}`}
        open={authModalOpen || isAuthRoute}
        onClose={closeAuthModal}
        initialMode={
          isAuthRoute && rawSlug === 'signup'
            ? 'signup'
            : isAuthRoute && rawSlug === 'crm-login'
            ? 'crm'
            : authInitialMode
        }
        bookingPrompt={authBookingPrompt}
        customers={customers}
        therapists={therapists}
        crmUsers={crmUsers}
        onCustomerLogin={onCustomerLogin}
        onCustomerSignup={onCustomerSignup}
        onAdminLogin={onAdminLogin}
        onTherapistLogin={onTherapistLogin}
        onCrmLogin={onCrmLogin}
      />

      <TherapistPublicProfileModal
        therapist={profileTherapist}
        appointments={appointments}
        onClose={() => setProfileTherapist(null)}
        onBookSlot={(therapistId, date, slot) => {
          setProfileTherapist(null);
          openBooking({ therapistId, date, time: slot });
        }}
      />

      <LiveChatWidget onOpenBooking={() => openBooking()} />
    </div>
  );
}
