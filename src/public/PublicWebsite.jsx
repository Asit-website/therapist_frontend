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
} from 'lucide-react';
import { Avatar, BrandLogo, StatusBadge } from '../components/common/UI';
import { formatINR } from '../utils/format';
import {
  SPECIALIZATIONS_CATALOG,
  THERAPIST_PRICING_TIERS,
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
  loggedInCustomer,
  loggedInTherapist,
  onCustomerLogin,
  onCustomerSignup,
  onCustomerLogout,
  onTherapistLogin,
  onTherapistLogout,
  onAdminLogin,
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
  const isAuthRoute = rawSlug === 'login' || rawSlug === 'signup';
  const page = validPages.has(rawSlug) ? rawSlug : 'home';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Auth modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [authBookingPrompt, setAuthBookingPrompt] = useState(false);

  // Quick hero concern selector
  const [heroConcern, setHeroConcern] = useState('All');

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
            {/* Warm Editorial Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#EDF4F0] via-[#F5F8F6] to-[#F7F9F7] border-b border-[#E3ECE7]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-18 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Content */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D4E4DB] text-[#235A47] text-xs font-semibold shadow-2xs">
                    <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                    RCI-Verified Psychologists • 100% Private Care
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#14261F] leading-[1.12]">
                    Compassionate mental health care,{' '}
                    <span className="text-[#0F766E]">tailored to your life.</span>
                  </h1>

                  <p className="text-base sm:text-lg text-[#4B5F57] leading-relaxed max-w-xl">
                    Explore qualified clinical psychologists, compare transparent
                    therapy packages, and attend private video, audio, or live chat
                    sessions from the comfort of home.
                  </p>

                  {/* Interactive Concern Matcher Bar */}
                  <div className="p-2 rounded-2xl bg-white border border-[#D7E4DC] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
                    <select
                      value={heroConcern}
                      onChange={(e) => setHeroConcern(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl text-sm text-[#172721] bg-transparent focus:outline-none font-medium"
                    >
                      <option value="All">What would you like support with?</option>
                      {SPECIALIZATIONS_CATALOG.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => openTherapistsForConcern(heroConcern)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer shrink-0"
                    >
                      Find Therapist <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => openBooking()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#134E4A] hover:bg-[#224A3D] text-white text-sm font-semibold cursor-pointer"
                    >
                      Book 1-on-1 Consultation
                    </button>
                    <button
                      onClick={() => navigate('packages')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-[#D2E0D8] hover:bg-[#EFF5F1] text-[#172721] text-sm font-semibold cursor-pointer"
                    >
                      Compare Care Packages
                    </button>
                  </div>

                  {/* Trust Metrics */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DCE7E0] max-w-lg">
                    <div>
                      <p className="text-2xl font-bold text-[#172721]">
                        {approvedTherapists.length * 15}+
                      </p>
                      <p className="text-xs text-[#62756D]">Verified Specialists</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[#172721]">4.86 ★</p>
                      <p className="text-xs text-[#62756D]">Client Satisfaction</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[#172721]">3,400+</p>
                      <p className="text-xs text-[#62756D]">Sessions Completed</p>
                    </div>
                  </div>
                </div>

                {/* Right Editorial Photo + Floating Live Slot Card */}
                <div className="lg:col-span-6 relative">
                  <div className="rounded-3xl overflow-hidden border border-[#D4E2DA] shadow-xl bg-white">
                    <img
                      src="/images/hero-wellness.jpg"
                      alt="Serene therapy and mindfulness space"
                      className="w-full h-[360px] sm:h-[440px] object-cover"
                    />
                  </div>

                  {/* Floating Live Availability Card */}
                  <div className="sm:absolute sm:-bottom-5 sm:left-6 sm:right-6 mt-4 sm:mt-0 bg-white/95 backdrop-blur-md rounded-2xl border border-[#DCE6E0] p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={approvedTherapists[0]?.name || 'Dr. Ananya Sharma'}
                        src={approvedTherapists[0]?.avatarUrl}
                        color={approvedTherapists[0]?.avatarColor || '#0F766E'}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[#172721]">
                            {approvedTherapists[0]?.name}
                          </p>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                            Available Today
                          </span>
                        </div>
                        <p className="text-xs text-[#62756D]">
                          {approvedTherapists[0]?.qualifications[0]} • Next slot 05:30 PM
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        openBooking({
                          therapistId: approvedTherapists[0]?.id,
                          date: '2026-12-11',
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Book Today
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Areas of Care / Specializations */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                    Areas We Support
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                    Personalized clinical care for what you are facing
                  </h2>
                </div>
                <button
                  onClick={() => navigate('therapists')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  Browse all specialists <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {CARE_CONCERNS.map((item) => {
                  const Icon = CONCERN_ICONS[item.id] || Brain;
                  return (
                    <div
                      key={item.id}
                      onClick={() => openTherapistsForConcern(item.specialization)}
                      className="bg-white rounded-2xl border border-[#E5ECE8] hover:border-[#0F766E] p-5 cursor-pointer transition-all hover:shadow-md flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-medium text-[#62756D] bg-[#F4F7F5] px-2.5 py-0.5 rounded-full">
                            Avg. {item.sessionsAvg}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#172721]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#586B63] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                        Explore specialists <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Featured Verified Therapists */}
            <section className="bg-white border-y border-[#E5ECE8] py-14">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                      Meet Our Clinicians
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {approvedTherapists.slice(0, 3).map((th) => (
                    <div
                      key={th.id}
                      className="rounded-2xl border border-[#E5ECE8] bg-[#FAFDFB] p-5 flex flex-col justify-between space-y-4 hover:border-[#B9D3C7] transition-all"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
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
                              <div className="flex items-center gap-1 mt-1 text-xs">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span className="font-bold">{th.rating}</span>
                                <span className="text-[#62756D]">
                                  ({th.reviewsCount})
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
                              className="px-2 py-0.5 rounded-md bg-white border border-[#DCE6E0] text-[#454880] text-[11px] font-medium"
                            >
                              {sp}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[#586B63] leading-relaxed line-clamp-2">
                          {th.bio}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E6EFEA] space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#62756D]">
                            {th.modes.join(' • ')}
                          </span>
                          <span className="font-bold text-sm text-[#172721]">
                            {formatINR(th.sessionFee)} / session
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setProfileTherapist(th)}
                            className="flex-1 py-2 rounded-xl bg-white border border-[#DCE6E0] hover:bg-[#F3F7F5] text-xs font-semibold text-[#172721] cursor-pointer"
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
                            className="flex-1 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                          >
                            Book Slot
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Online Consultation Experience + Clinical Pillars */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-3xl overflow-hidden border border-[#DCE6E0] shadow-lg bg-white">
                  <img
                    src="/images/online-session.jpg"
                    alt="Private online mental health consultation from home"
                    className="w-full h-[360px] object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                    Why Choose SereneCare
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                    Clinical rigor meets warm, accessible online sessions
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {CLINICAL_PILLARS.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="p-4 rounded-2xl bg-white border border-[#E5ECE8] space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                        <h3 className="text-sm font-bold text-[#172721]">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#586B63] leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Consultation Packages & Quick Comparison */}
            <section className="bg-white border-y border-[#E5ECE8] py-14">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                      Consultation Packages by Experience Tier
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-1">
                      Transparent plans designed for consistent healing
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
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  {THERAPIST_PRICING_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedPkgTier(tier.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        selectedPkgTier === tier.id
                          ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                          : 'bg-[#F6FAF9] text-[#4B6360] border-[#DCE6E0] hover:bg-[#E6F4F1]'
                      }`}
                    >
                      {tier.id.replace('T', 'Tier ')} • {formatINR(tier.sessionFee)}/sess ({tier.experience})
                    </button>
                  ))}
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
                          className={`rounded-2xl border p-6 flex flex-col justify-between ${
                            pkg.popular
                              ? 'border-[#0F766E] bg-[#F7FBF9] ring-1 ring-[#0F766E]/20 shadow-sm'
                              : 'border-[#E5ECE8] bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#62756D]">
                                {pkg.sessionsCount} Sessions Pack
                              </span>
                              {pkg.popular ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                                  MOST POPULAR
                                </span>
                              ) : (
                                savings > 0 && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                    Save {formatINR(savings)}
                                  </span>
                                )
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-[#172721] mt-2">
                              {pkg.name}
                            </h3>
                            <p className="text-xs text-[#62756D] mt-1 min-h-[32px]">
                              {pkg.tagline}
                            </p>
                            <div className="mt-4 flex items-baseline gap-2">
                              <span className="text-2xl font-bold text-[#172721]">
                                {formatINR(pkg.price)}
                              </span>
                              <span className="text-xs text-[#899B93] line-through">
                                {formatINR(pkg.originalPrice)}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#0F766E] font-semibold mt-1">
                              {formatINR(perSess)} / session • {pkg.validityDays}d validity
                            </p>
                            <ul className="mt-3 pt-3 border-t border-[#EDF2EF] space-y-1.5 text-xs text-[#4A5D55]">
                              <li className="flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                                Modes: {pkg.modes.join(', ')}
                              </li>
                              <li className="flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                                Free reschedule &gt;24h
                              </li>
                            </ul>
                          </div>

                          <button
                            onClick={() => openBooking({ packageId: pkg.id })}
                            className={`mt-5 w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                              pkg.popular
                                ? 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                                : 'bg-[#EEF5F1] hover:bg-[#DFEBE4] text-[#1E5441]'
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

            {/* Testimonials & Reviews */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  Client Stories &amp; Reviews
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172721] mt-2">
                  Real progress from verified consultations
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {TESTIMONIALS.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white rounded-2xl border border-[#E5ECE8] p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: t.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F2F6F4] text-[#0F766E]">
                          {t.concern}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#32463E] leading-relaxed">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#EFF3F0] text-xs">
                      <p className="font-bold text-[#172721]">
                        {t.name}{' '}
                        <span className="font-normal text-[#62756D]">
                          ({t.city})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#0F766E] mt-0.5">
                        {t.therapist} • {t.packageName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Bottom Call-to-Action Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
              <div className="rounded-3xl bg-gradient-to-r from-[#0F766E] via-[#128278] to-[#115E59] text-white p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-md">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-2xl sm:text-3xl font-bold">
                    Ready to take the first step toward calmer days?
                  </h2>
                  <p className="text-sm text-[#D7F2EC]">
                    Create your client account in 30 seconds or book your first
                    confidential consultation directly online.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => openAuth('signup')}
                    className="px-5 py-3 rounded-xl bg-white text-[#0F766E] text-sm font-bold hover:bg-[#EDF7F5] transition-colors cursor-pointer"
                  >
                    Create Free Account
                  </button>
                  <button
                    onClick={() => openBooking()}
                    className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold border border-white/25 transition-colors cursor-pointer"
                  >
                    Book Online Now
                  </button>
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
              onClick={() => openAuth('admin')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#244D40] text-white font-semibold hover:bg-[#0F766E] cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Admin &amp; CRM Portal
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
        initialMode={isAuthRoute && rawSlug === 'signup' ? 'signup' : authInitialMode}
        bookingPrompt={authBookingPrompt}
        customers={customers}
        therapists={therapists}
        onCustomerLogin={onCustomerLogin}
        onCustomerSignup={onCustomerSignup}
        onAdminLogin={onAdminLogin}
        onTherapistLogin={onTherapistLogin}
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
