import React, { useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Toast } from './components/common/UI';
import { DashboardView } from './pages/DashboardView';
import { TherapistsView } from './pages/TherapistsView';
import { CustomersView } from './pages/CustomersView';
import { AppointmentsView } from './pages/AppointmentsView';
import { PackagesView } from './pages/PackagesView';
import { PaymentsView } from './pages/PaymentsView';
import { ReportsView } from './pages/ReportsView';
import { CrmStaffView } from './pages/CrmStaffView';
import { PublicWebsite } from './public/PublicWebsite';
import { CustomerPanel } from './customer/CustomerPanel';
import { TherapistPanel } from './therapist/TherapistPanel';
import { CrmPanel } from './crm/CrmPanel';
import { getCustomerSessionSummary } from './utils/customerStats';
import { generateMeetLink, getAppointmentMeetLink } from './utils/meet';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CRM_USERS,
  INITIAL_CUSTOMERS,
  INITIAL_PACKAGES,
  INITIAL_PAYOUTS,
  INITIAL_THERAPISTS,
  INITIAL_TRANSACTIONS,
} from './data/mockData';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdminAuth, setIsAdminAuth] = useState(
    () => window.sessionStorage.getItem('serenecare_admin') === '1'
  );
  const [loggedInCustomerId, setLoggedInCustomerId] = useState(
    () => window.sessionStorage.getItem('serenecare_customer_id') || null
  );
  const [loggedInTherapistId, setLoggedInTherapistId] = useState(
    () => window.sessionStorage.getItem('serenecare_therapist_id') || null
  );
  const [isCrmAuth, setIsCrmAuth] = useState(
    () => window.sessionStorage.getItem('serenecare_crm') === '1'
  );
  const [loggedInCrmUserId, setLoggedInCrmUserId] = useState(
    () => window.sessionStorage.getItem('serenecare_crm_id') || null
  );
  const [crmUser, setCrmUser] = useState({
    id: 'CRM-101',
    name: 'Riya Kapoor',
    email: 'crm@becalmio.in',
    role: 'CRM Care Lead',
  });
  const [crmUsers, setCrmUsers] = useState(INITIAL_CRM_USERS);
  const [pendingBookingRedirect, setPendingBookingRedirect] = useState(null);
  const [customerBookingPrefill, setCustomerBookingPrefill] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => window.localStorage.getItem('serenecare_sidebar_collapsed') === '1'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const [therapists, setTherapists] = useState(INITIAL_THERAPISTS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS);
  const [customerNotifications, setCustomerNotifications] = useState([
    {
      id: 'CN-01',
      title: 'Upcoming Session Reminder',
      time: 'Today',
      message: 'Your next consultation is confirmed. Join 5 mins early via Video/Audio.',
    },
    {
      id: 'CN-02',
      title: 'Package Credits Active',
      time: 'Dec 08',
      message: 'Session credits are available in your wallet for instant booking.',
    },
  ]);
  const [therapistNotifications, setTherapistNotifications] = useState([
    {
      id: 'TN-01',
      title: 'Upcoming Session Alert',
      time: 'Today',
      message: 'Review your December consultation calendar and blocked time slots.',
    },
    {
      id: 'TN-02',
      title: 'Credentials Verified',
      time: 'Dec 09',
      message: 'Your RCI registration & specialty certificates are active on your public profile.',
    },
  ]);
  const [toast, setToast] = useState(null);

  const loggedInCustomer =
    customers.find((c) => c.id === loggedInCustomerId) || null;
  const loggedInTherapist =
    therapists.find((t) => t.id === loggedInTherapistId) || null;

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(window.__sereneToastTimer);
    window.__sereneToastTimer = window.setTimeout(() => setToast(null), 3200);
  };

  // Therapist CRUD & Approval handlers
  const handleAddTherapist = (newTherapist) => {
    const id = `TH-${101 + therapists.length}`;
    const record = {
      ...newTherapist,
      id,
      password: newTherapist.password || 'Therapist@2026',
      status: 'approved',
      rating: 5.0,
      reviewsCount: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
      slotIntervalMins: newTherapist.slotIntervalMins || 60,
      blockedDates: newTherapist.blockedDates || [],
      blockedSlots: newTherapist.blockedSlots || {},
      customSlots: newTherapist.customSlots || {},
      weeklyCustomSlots: newTherapist.weeklyCustomSlots || {},
      certificates: newTherapist.certificates || [],
      stats: {
        totalSessions: 0,
        upcomingSessions: 0,
        completedSessions: 0,
        cancelledSessions: 0,
        revenueGenerated: 0,
        completionRate: 100,
        avgDurationMins: 50,
      },
      weeklyAvailability: newTherapist.weeklyAvailability || {
        Mon: ['10:00 AM - 02:00 PM', '04:00 PM - 07:00 PM'],
        Tue: ['10:00 AM - 02:00 PM'],
        Wed: ['04:00 PM - 08:00 PM'],
        Thu: ['10:00 AM - 02:00 PM'],
        Fri: ['10:00 AM - 03:00 PM'],
        Sat: [],
        Sun: [],
      },
    };
    setTherapists((prev) => [record, ...prev]);
    showToast(`${record.name} added to verified therapists`);
  };

  const handleUpdateTherapist = (id, updates) => {
    setTherapists((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
    showToast('Therapist profile updated');
  };

  const handleDeleteTherapist = (id) => {
    const target = therapists.find((t) => t.id === id);
    setTherapists((prev) => prev.filter((t) => t.id !== id));
    showToast(`${target?.name || 'Therapist'} removed`, 'warning');
  };

  const handleApproveTherapist = (id) => {
    const target = therapists.find((t) => t.id === id);
    setTherapists((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'approved', availabilityStatus: 'Available' }
          : t
      )
    );
    showToast(`${target?.name} approved and activated`);
  };

  const handleRejectTherapist = (id) => {
    const target = therapists.find((t) => t.id === id);
    setTherapists((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: 'rejected', availabilityStatus: 'Inactive' }
          : t
      )
    );
    showToast(`${target?.name} registration rejected`, 'warning');
  };

  // Customer CRM handlers
  const handleAddCustomer = (newCustomer) => {
    const id = `CU-${2041 + customers.length}`;
    const record = {
      ...newCustomer,
      id,
      password: newCustomer.password || 'Client@2026',
      registrationVerified: newCustomer.status === 'Active',
      joinedDate: new Date().toISOString().slice(0, 10),
      activePackage: 'No Active Package',
      creditsRemaining: 0,
      totalSessions: 0,
      totalSpent: 0,
      lastSessionDate: 'Not yet',
      nextSessionDate: 'Not scheduled',
      purchasedPackages: [],
      consultationReports: [],
    };
    setCustomers((prev) => [record, ...prev]);
    showToast(`${record.name} registered in customer directory`);
  };

  const handleUpdateCustomer = (id, updates) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    showToast('Customer CRM record updated');
  };

  const handleAssignPackageToCustomer = (customerId, packageId) => {
    const pkg = packages.find((p) => p.id === packageId);
    const customer = customers.find((c) => c.id === customerId);
    if (!pkg || !customer) return;

    const today = new Date().toISOString().slice(0, 10);
    const expiry = new Date(Date.now() + pkg.validityDays * 86400000)
      .toISOString()
      .slice(0, 10);
    const newPurchase = {
      id: `CP-${522 + (customer.purchasedPackages?.length || 0)}`,
      packageName: `${pkg.name} (${pkg.sessionsCount} Sessions)`,
      purchaseDate: today,
      expiryDate: expiry,
      totalSessions: pkg.sessionsCount,
      usedSessions: 0,
      amountPaid: pkg.price,
      status: 'Active',
    };

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              activePackage: newPurchase.packageName,
              creditsRemaining: c.creditsRemaining + pkg.sessionsCount,
              totalSpent: c.totalSpent + pkg.price,
              purchasedPackages: [newPurchase, ...(c.purchasedPackages || [])],
            }
          : c
      )
    );

    const therapist = therapists.find((t) => t.id === customer.assignedTherapistId);
    const newTxn = {
      id: `TXN-${77413 + transactions.length}`,
      invoiceNo: `INV-2026-${1211 + transactions.length}`,
      customerId: customer.id,
      customerName: customer.name,
      therapistId: therapist?.id || 'TH-101',
      therapistName: therapist?.name || 'Dr. Ananya Sharma',
      item: newPurchase.packageName,
      amount: pkg.price,
      platformFee: Math.round(pkg.price * 0.15),
      gateway: 'Admin Package Assign',
      paymentRef: `pay_ADM${Date.now().toString().slice(-6)}`,
      status: 'Paid',
      date: `${today} Just now`,
      notes: 'Package assigned via Customer CRM',
    };
    setTransactions((prev) => [newTxn, ...prev]);
    setPackages((prev) =>
      prev.map((p) =>
        p.id === packageId
          ? {
              ...p,
              salesCount: p.salesCount + 1,
              activeSubscribers: p.activeSubscribers + 1,
            }
          : p
      )
    );
    showToast(`${pkg.name} assigned to ${customer.name} & payment logged`);
  };

  const handleAdjustCustomerCredits = (
    customerId,
    { type, sessions, reason }
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    const amount = Math.max(0, Math.floor(Number(sessions) || 0));
    if (!customer || amount <= 0) return;

    const { remainingCredits: previousRemaining } = getCustomerSessionSummary(
      customer,
      appointments
    );
    const isCredit = type === 'credit';
    const actualChange = isCredit ? amount : Math.min(amount, previousRemaining);

    if (!isCredit && actualChange <= 0) {
      showToast(
        `${customer.name} has 0 remaining credits to debit`,
        'warning'
      );
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const expiry90 = new Date(Date.now() + 90 * 86400000)
      .toISOString()
      .slice(0, 10);
    const nextRemaining = isCredit
      ? previousRemaining + actualChange
      : Math.max(0, previousRemaining - actualChange);

    let updatedPackages = [...(customer.purchasedPackages || [])];
    let updatedActivePackageName = customer.activePackage;

    if (isCredit) {
      let appliedToActive = false;
      updatedPackages = updatedPackages.map((pkg) => {
        if (!appliedToActive && pkg.status === 'Active') {
          appliedToActive = true;
          return {
            ...pkg,
            totalSessions: pkg.totalSessions + actualChange,
          };
        }
        return pkg;
      });
      if (!appliedToActive) {
        const creditPkg = {
          id: `CRD-${Date.now().toString().slice(-4)}`,
          packageName: `Admin Extra Credit (${actualChange} ${
            actualChange === 1 ? 'Session' : 'Sessions'
          })`,
          purchaseDate: today,
          expiryDate: expiry90,
          totalSessions: actualChange,
          usedSessions: 0,
          amountPaid: 0,
          status: 'Active',
        };
        updatedPackages = [creditPkg, ...updatedPackages];
        if (
          !updatedActivePackageName ||
          updatedActivePackageName === 'No Active Package' ||
          updatedActivePackageName === 'Pay-As-You-Go'
        ) {
          updatedActivePackageName = creditPkg.packageName;
        }
      }
    } else {
      let toDeduct = actualChange;
      updatedPackages = updatedPackages.map((pkg) => {
        if (toDeduct <= 0 || pkg.status !== 'Active') return pkg;
        const pkgRemaining = Math.max(0, pkg.totalSessions - pkg.usedSessions);
        if (pkgRemaining <= 0) return pkg;
        const take = Math.min(toDeduct, pkgRemaining);
        toDeduct -= take;
        const nextTotal = Math.max(pkg.usedSessions, pkg.totalSessions - take);
        return {
          ...pkg,
          totalSessions: nextTotal,
          status: nextTotal <= pkg.usedSessions ? 'Completed' : 'Active',
        };
      });
    }

    const adjRecord = {
      id: `ADJ-${Date.now().toString().slice(-5)}`,
      type: isCredit ? 'Credit' : 'Debit',
      sessions: actualChange,
      reason:
        reason?.trim() ||
        (isCredit
          ? 'Admin extra session credit'
          : 'Admin manual session debit'),
      date: today,
      previousBalance: previousRemaining,
      newBalance: nextRemaining,
    };

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              activePackage: updatedActivePackageName,
              creditsRemaining: nextRemaining,
              purchasedPackages: updatedPackages,
              creditAdjustments: [adjRecord, ...(c.creditAdjustments || [])],
            }
          : c
      )
    );

    showToast(
      isCredit
        ? `+${actualChange} session(s) credited to ${customer.name} (Balance: ${nextRemaining})`
        : `-${actualChange} session(s) debited from ${customer.name} (Balance: ${nextRemaining})`,
      isCredit ? 'success' : 'warning'
    );
  };

  // Payment & Payout handlers
  const handleAddTransaction = (txnData) => {
    const today = new Date().toISOString().slice(0, 10);
    const record = {
      ...txnData,
      id: `TXN-${77413 + transactions.length}`,
      invoiceNo: `INV-2026-${1211 + transactions.length}`,
      paymentRef: `pay_MAN${Date.now().toString().slice(-6)}`,
      status: 'Paid',
      date: `${today} Just now`,
    };
    setTransactions((prev) => [record, ...prev]);
    showToast(`Payment ${record.id} recorded (${record.customerName})`);
  };

  const handleUpdateTransactionStatus = (id, status, extra = {}) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, ...extra } : t))
    );
    showToast(`Transaction ${id} marked as ${status}`);
  };

  const handleProcessPayout = (payoutId, status) => {
    const today = new Date().toISOString().slice(0, 10);
    setPayouts((prev) =>
      prev.map((p) =>
        p.id === payoutId ? { ...p, status, settledDate: today } : p
      )
    );
    showToast(`Payout ${payoutId} settled`);
  };

  // Appointment & Calendar handlers
  const handleCreateAppointment = (aptData) => {
    const id = `APT-${9089 + appointments.length}`;
    const meetLink = aptData.meetLink || generateMeetLink(id);
    const record = {
      ...aptData,
      id,
      meetLink,
      status: 'Upcoming',
    };
    setAppointments((prev) => [record, ...prev]);
    setCustomerNotifications((prev) => [
      {
        id: `CN-${Date.now()}`,
        title: 'Appointment Booked • Google Meet Link Sent',
        time: 'Just now',
        message: `${id} with ${record.therapistName} on ${record.date} at ${record.time}. Google Meet: ${meetLink}`,
      },
      ...prev,
    ]);
    setTherapistNotifications((prev) => [
      {
        id: `TN-${Date.now()}`,
        title: 'New Appointment • Google Meet Link Ready',
        time: 'Just now',
        message: `${record.customerName} (${id}) scheduled on ${record.date} at ${record.time}. Google Meet: ${meetLink}`,
      },
      ...prev,
    ]);
    showToast(`Appointment ${id} booked & Google Meet link sent to Client and Therapist`);
  };

  const handleRescheduleAppointment = (id, updates) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, ...updates, status: 'Rescheduled' } : a
      )
    );
    showToast(`Appointment ${id} rescheduled to ${updates.date} ${updates.time}`);
  };

  const handleUpdateAppointmentStatus = (id, status, extra = {}) => {
    const existing = appointments.find((a) => a.id === id);
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, ...extra } : a))
    );

    if (existing && existing.status !== 'Completed' && status === 'Completed') {
      const today = new Date().toISOString().slice(0, 10);
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== existing.customerId) return c;
          let creditDeducted = false;
          const updatedPackages = (c.purchasedPackages || []).map((pkg) => {
            if (
              !creditDeducted &&
              pkg.status === 'Active' &&
              pkg.usedSessions < pkg.totalSessions
            ) {
              creditDeducted = true;
              const nextUsed = pkg.usedSessions + 1;
              return {
                ...pkg,
                usedSessions: nextUsed,
                status: nextUsed >= pkg.totalSessions ? 'Completed' : 'Active',
              };
            }
            return pkg;
          });
          return {
            ...c,
            totalSessions: (c.totalSessions || 0) + 1,
            creditsRemaining: Math.max(0, (c.creditsRemaining || 0) - 1),
            lastSessionDate: today,
            purchasedPackages: updatedPackages,
          };
        })
      );
    }

    showToast(`Appointment ${id} marked as ${status}`);
  };

  // Package handlers
  const handleAddPackage = (pkgData) => {
    const id = `PKG-0${packages.length + 1}`;
    setPackages((prev) => [
      ...prev,
      {
        ...pkgData,
        id,
        salesCount: 0,
        activeSubscribers: 0,
        status: 'Active',
      },
    ]);
    showToast(`Package "${pkgData.name}" created`);
  };

  const handleUpdatePackage = (id, updates) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    showToast('Consultation package updated');
  };

  const handleDeletePackage = (id) => {
    const target = packages.find((p) => p.id === id);
    setPackages((prev) => prev.filter((p) => p.id !== id));
    showToast(`Package "${target?.name || id}" deleted`, 'warning');
  };

  const pendingApprovalsCount = therapists.filter(
    (t) => t.status === 'pending'
  ).length;
  const liveSessionsCount = appointments.filter(
    (a) => a.status === 'Live Now'
  ).length;

  const handleQuickAddTherapist = () => {
    navigate('/admin/therapists');
    setQuickAddOpen(true);
  };

  const navigateAdminTab = (tabId) => {
    navigate(`/admin/${tabId}`);
  };

  const buildBookingIntent = (prefill = null) =>
    prefill?.packageId
      ? { targetTab: 'packages', packageId: prefill.packageId }
      : {
          targetTab: 'book',
          therapistId: prefill?.therapistId || '',
          date: prefill?.date || '',
          time: prefill?.time || '',
        };

  // Public Website & Customer Panel Auth Handlers
  const handleCustomerLogin = (customer) => {
    window.sessionStorage.setItem('serenecare_customer_id', customer.id);
    setLoggedInCustomerId(customer.id);
    if (pendingBookingRedirect) {
      const intent = pendingBookingRedirect;
      setPendingBookingRedirect(null);
      setCustomerBookingPrefill(intent);
      navigate(`/customer/${intent.targetTab}`);
      showToast(
        `Welcome back, ${customer.name}! Continue your ${
          intent.targetTab === 'packages'
            ? 'package purchase'
            : 'appointment booking'
        } below`
      );
      return;
    }
    setCustomerBookingPrefill(null);
    navigate('/customer/dashboard');
    showToast(`Welcome back, ${customer.name}`);
  };

  const handleCustomerSignup = (signupData) => {
    const id = `CU-${2041 + customers.length}`;
    const today = new Date().toISOString().slice(0, 10);
    const newCustomer = {
      id,
      name: signupData.name.trim(),
      email: signupData.email.trim(),
      password: signupData.password || 'Client@2026',
      phone: signupData.phone || '+91 98000 00000',
      avatarUrl: signupData.avatarUrl || '',
      age: 28,
      gender: 'Prefer not to say',
      city: signupData.city || 'Mumbai',
      status: 'Active',
      registrationVerified: true,
      registrationSource: 'Web Signup',
      emergencyContact: 'Not provided',
      joinedDate: today,
      assignedTherapistId: 'TH-101',
      activePackage: 'No Active Package',
      creditsRemaining: 0,
      totalSessions: 0,
      totalSpent: 0,
      lastSessionDate: 'Not yet',
      nextSessionDate: 'Not scheduled',
      primaryConcern: signupData.primaryConcern || 'Mental Wellness',
      adminNotes: 'Self-registered via Public Website.',
      purchasedPackages: [],
      consultationReports: [],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    window.sessionStorage.setItem('serenecare_customer_id', newCustomer.id);
    setLoggedInCustomerId(newCustomer.id);
    if (pendingBookingRedirect) {
      const intent = pendingBookingRedirect;
      setPendingBookingRedirect(null);
      setCustomerBookingPrefill(intent);
      navigate(`/customer/${intent.targetTab}`);
      showToast(
        `Account created! Welcome, ${newCustomer.name} — complete your ${
          intent.targetTab === 'packages' ? 'package purchase' : 'booking'
        } below`
      );
      return;
    }
    setCustomerBookingPrefill(null);
    navigate('/customer/dashboard');
    showToast(`Account created! Welcome, ${newCustomer.name}`);
  };

  const pushCustomerNotification = (title, message) => {
    setCustomerNotifications((prev) => [
      { id: `CN-${Date.now()}`, title, time: 'Just now', message },
      ...prev,
    ]);
  };

  const handleCustomerPurchasePackage = (packageId, gateway) => {
    if (!loggedInCustomer) return;
    const pkg = packages.find((p) => p.id === packageId);
    if (!pkg) return;

    const today = new Date().toISOString().slice(0, 10);
    const expiry = new Date(Date.now() + pkg.validityDays * 86400000)
      .toISOString()
      .slice(0, 10);
    const purchaseRecord = {
      id: `CP-${530 + (loggedInCustomer.purchasedPackages?.length || 0)}`,
      packageName: `${pkg.name} (${pkg.sessionsCount} Sessions)`,
      purchaseDate: today,
      expiryDate: expiry,
      totalSessions: pkg.sessionsCount,
      usedSessions: 0,
      amountPaid: pkg.price,
      status: 'Active',
    };

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === loggedInCustomer.id
          ? {
              ...c,
              activePackage: purchaseRecord.packageName,
              creditsRemaining: c.creditsRemaining + pkg.sessionsCount,
              totalSpent: c.totalSpent + pkg.price,
              purchasedPackages: [purchaseRecord, ...(c.purchasedPackages || [])],
            }
          : c
      )
    );

    const therapist = therapists.find(
      (t) => t.id === loggedInCustomer.assignedTherapistId
    );
    setTransactions((prev) => [
      {
        id: `TXN-${77413 + prev.length}`,
        invoiceNo: `INV-2026-${1211 + prev.length}`,
        customerId: loggedInCustomer.id,
        customerName: loggedInCustomer.name,
        therapistId: therapist?.id || 'TH-101',
        therapistName: therapist?.name || 'Dr. Ananya Sharma',
        item: purchaseRecord.packageName,
        amount: pkg.price,
        platformFee: Math.round(pkg.price * 0.15),
        gateway,
        paymentRef: `pay_CUST${Date.now().toString().slice(-6)}`,
        status: 'Paid',
        date: `${today} Just now`,
        notes: 'Purchased from Customer Panel',
      },
      ...prev,
    ]);

    setPackages((prev) =>
      prev.map((p) =>
        p.id === pkg.id
          ? {
              ...p,
              salesCount: p.salesCount + 1,
              activeSubscribers: p.activeSubscribers + 1,
            }
          : p
      )
    );

    pushCustomerNotification(
      'Package Activated',
      `${pkg.name} (${pkg.sessionsCount} sessions) added. Valid until ${expiry}.`
    );
    showToast(`${pkg.name} purchased & ${pkg.sessionsCount} credits added!`);
  };

  const handleCustomerConfirmBooking = (booking) => {
    if (!loggedInCustomer) return null;
    const conflict = appointments.some(
      (a) =>
        a.therapistId === booking.therapistId &&
        a.date === booking.date &&
        a.time === booking.time &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      showToast(
        `${booking.time} on ${booking.date} is already booked. Please pick another slot.`,
        'warning'
      );
      return null;
    }
    const today = new Date().toISOString().slice(0, 10);
    const aptId = `APT-${9089 + appointments.length}`;
    const meetLink = generateMeetLink(aptId);
    const newApt = {
      id: aptId,
      customerId: loggedInCustomer.id,
      customerName: loggedInCustomer.name,
      therapistId: booking.therapistId,
      therapistName: booking.therapistName,
      date: booking.date,
      time: booking.time,
      mode: booking.mode,
      status: 'Upcoming',
      meetLink,
      packageUsed: booking.packageUsed,
      amount: booking.amount || 1599,
      topic: booking.topic,
    };

    setAppointments((prev) => [newApt, ...prev]);

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== loggedInCustomer.id) return c;
        let updatedPackages = c.purchasedPackages || [];
        let nextCredits = c.creditsRemaining;
        if (booking.purchasedPackageId) {
          updatedPackages = updatedPackages.map((pp) => {
            if (pp.id !== booking.purchasedPackageId) return pp;
            const nextUsed = pp.usedSessions + 1;
            return {
              ...pp,
              usedSessions: nextUsed,
              status: nextUsed >= pp.totalSessions ? 'Completed' : 'Active',
            };
          });
          nextCredits = Math.max(0, c.creditsRemaining - 1);
        }
        return {
          ...c,
          creditsRemaining: nextCredits,
          nextSessionDate: `${booking.date} ${booking.time}`,
          totalSpent: c.totalSpent + (booking.amount || 0),
          purchasedPackages: updatedPackages,
        };
      })
    );

    if (!booking.purchasedPackageId && booking.amount > 0) {
      setTransactions((prev) => [
        {
          id: `TXN-${77413 + prev.length}`,
          invoiceNo: `INV-2026-${1211 + prev.length}`,
          customerId: loggedInCustomer.id,
          customerName: loggedInCustomer.name,
          therapistId: booking.therapistId,
          therapistName: booking.therapistName,
          item: `Single ${booking.mode} Consultation`,
          amount: booking.amount,
          platformFee: Math.round(booking.amount * 0.15),
          gateway: 'Razorpay UPI',
          paymentRef: `pay_APT${Date.now().toString().slice(-6)}`,
          status: 'Paid',
          date: `${today} Just now`,
          notes: `Booked from Customer Panel (${aptId})`,
        },
        ...prev,
      ]);
    }

    pushCustomerNotification(
      'Booking Confirmed • Google Meet Link Sent',
      `${aptId} with ${booking.therapistName} on ${booking.date} at ${booking.time}. Join via Google Meet: ${meetLink}`
    );
    pushTherapistNotification(
      'New Client Session • Google Meet Link Sent',
      `${loggedInCustomer.name} booked ${aptId} on ${booking.date} at ${booking.time}. Google Meet: ${meetLink}`
    );
    showToast(`Booking ${aptId} confirmed & Google Meet link shared with Client & Therapist!`);
    return newApt;
  };

  const handleAdminLogin = (adminUser) => {
    setPendingBookingRedirect(null);
    window.sessionStorage.setItem('serenecare_admin', '1');
    setIsAdminAuth(true);
    navigate('/admin/dashboard');
    showToast(`Signed in as ${adminUser.name} (${adminUser.role})`);
  };

  const handleAddCrmUser = (staffData) => {
    const today = new Date().toISOString().slice(0, 10);
    const id = `CRM-${101 + crmUsers.length + Math.floor(Math.random() * 10)}`;
    const record = {
      ...staffData,
      id,
      createdAt: today,
      lastLogin: 'Not logged in yet',
    };
    setCrmUsers((prev) => [record, ...prev]);
    showToast(`CRM Staff "${record.name}" created (${record.email})`);
  };

  const handleUpdateCrmUser = (id, updates) => {
    setCrmUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    showToast('CRM staff account updated');
  };

  const handleDeleteCrmUser = (id) => {
    const target = crmUsers.find((u) => u.id === id);
    setCrmUsers((prev) => prev.filter((u) => u.id !== id));
    if (loggedInCrmUserId === id) {
      window.sessionStorage.removeItem('serenecare_crm');
      window.sessionStorage.removeItem('serenecare_crm_id');
      setIsCrmAuth(false);
      setLoggedInCrmUserId(null);
    }
    showToast(`CRM staff "${target?.name || id}" removed`, 'warning');
  };

  const handleCrmLogin = (user) => {
    setPendingBookingRedirect(null);
    window.sessionStorage.setItem('serenecare_crm', '1');
    setIsCrmAuth(true);
    if (user?.id) {
      window.sessionStorage.setItem('serenecare_crm_id', user.id);
      setLoggedInCrmUserId(user.id);
      setCrmUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, lastLogin: 'Just now' } : u
        )
      );
      setCrmUser(user);
    } else if (user) {
      setCrmUser(user);
    }
    navigate('/crm/clients');
    showToast(`Signed in to BeCalmio CRM Portal (${user?.name || 'Care Desk'})`);
  };

  const handleCrmBookAppointment = (booking) => {
    const conflict = appointments.some(
      (a) =>
        a.therapistId === booking.therapistId &&
        a.date === booking.date &&
        a.time === booking.time &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      showToast(
        `${booking.time} on ${booking.date} is already booked. Please choose another slot.`,
        'warning'
      );
      return null;
    }

    const today = new Date().toISOString().slice(0, 10);
    const aptId = `APT-${9089 + appointments.length}`;
    const meetLink = generateMeetLink(aptId);
    const newApt = {
      id: aptId,
      customerId: booking.customerId,
      customerName: booking.customerName,
      therapistId: booking.therapistId,
      therapistName: booking.therapistName,
      date: booking.date,
      time: booking.time,
      mode: booking.mode,
      status: 'Upcoming',
      meetLink,
      packageUsed: booking.packageUsed,
      amount: booking.amount || 0,
      topic: booking.topic,
    };

    setAppointments((prev) => [newApt, ...prev]);

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== booking.customerId) return c;
        let updatedPackages = c.purchasedPackages || [];
        let nextCredits = c.creditsRemaining;
        if (booking.deductCredit && booking.purchasedPackageId) {
          updatedPackages = updatedPackages.map((pp) => {
            if (pp.id !== booking.purchasedPackageId) return pp;
            const nextUsed = pp.usedSessions + 1;
            return {
              ...pp,
              usedSessions: nextUsed,
              status: nextUsed >= pp.totalSessions ? 'Completed' : 'Active',
            };
          });
          nextCredits = Math.max(0, c.creditsRemaining - 1);
        }
        return {
          ...c,
          creditsRemaining: nextCredits,
          nextSessionDate: `${booking.date} ${booking.time}`,
          totalSpent: c.totalSpent + (booking.amount || 0),
          purchasedPackages: updatedPackages,
        };
      })
    );

    if (!booking.deductCredit && booking.amount > 0) {
      setTransactions((prev) => [
        {
          id: `TXN-${77413 + prev.length}`,
          invoiceNo: `INV-2026-${1211 + prev.length}`,
          customerId: booking.customerId,
          customerName: booking.customerName,
          therapistId: booking.therapistId,
          therapistName: booking.therapistName,
          item: `CRM Desk ${booking.mode} Session`,
          amount: booking.amount,
          platformFee: Math.round(booking.amount * 0.15),
          gateway: 'CRM Assisted Payment',
          paymentRef: `pay_CRM${Date.now().toString().slice(-6)}`,
          status: 'Paid',
          date: `${today} Just now`,
          notes: `Booked via CRM Portal (${aptId})`,
        },
        ...prev,
      ]);
    }

    pushCustomerNotification(
      'Appointment Booked via CRM • Google Meet Link',
      `${aptId} with ${booking.therapistName} on ${booking.date} at ${booking.time}. Join Google Meet: ${meetLink}`
    );
    pushTherapistNotification(
      'New CRM Appointment • Google Meet Link',
      `${booking.customerName} (${aptId}) booked on ${booking.date} at ${booking.time}. Join Google Meet: ${meetLink}`
    );
    showToast(
      `Appointment ${aptId} scheduled & Google Meet link sent to Client & Therapist`
    );
    return newApt;
  };

  const handleCrmCancelAppointment = (
    customerId,
    aptId,
    { reason, restoreCredit }
  ) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === aptId
          ? {
              ...a,
              status: 'Cancelled',
              cancellationReason: reason,
              creditRestored: Boolean(restoreCredit),
            }
          : a
      )
    );

    if (restoreCredit) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== customerId) return c;
          let restored = false;
          const updatedPkgs = (c.purchasedPackages || []).map((pp) => {
            if (!restored && pp.usedSessions > 0) {
              restored = true;
              return {
                ...pp,
                usedSessions: pp.usedSessions - 1,
                status: 'Active',
              };
            }
            return pp;
          });
          return {
            ...c,
            creditsRemaining: (c.creditsRemaining || 0) + 1,
            purchasedPackages: updatedPkgs,
          };
        })
      );
      showToast(`Appointment ${aptId} cancelled — +1 session credit restored`);
    } else {
      showToast(`Appointment ${aptId} cancelled via CRM`, 'warning');
    }
  };

  const pushTherapistNotification = (title, message) => {
    setTherapistNotifications((prev) => [
      { id: `TN-${Date.now()}`, title, time: 'Just now', message },
      ...prev,
    ]);
  };

  const handleTherapistLogin = (therapist) => {
    setPendingBookingRedirect(null);
    window.sessionStorage.setItem('serenecare_therapist_id', therapist.id);
    setLoggedInTherapistId(therapist.id);
    navigate('/therapist/dashboard');
    showToast(`Welcome back, ${therapist.name}`);
  };

  const handleAddConsultationRecord = (customerId, reportData) => {
    const repId = `REP-${3105 + customers.reduce((s, c) => s + (c.consultationReports?.length || 0), 0)}`;
    const newReport = { id: repId, ...reportData };
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              lastSessionDate: reportData.date || c.lastSessionDate,
              consultationReports: [newReport, ...(c.consultationReports || [])],
            }
          : c
      )
    );
    pushCustomerNotification(
      'New Consultation Report & Feedback',
      `${reportData.therapistName} added session feedback & report (${repId}) for "${reportData.focusArea}".`
    );
    pushTherapistNotification(
      'Session Record Saved',
      `${repId} logged for client ${customerId}.`
    );
    showToast(`Consultation record ${repId} saved & shared with client`);
  };

  const handleUploadCustomerDocument = (customerId, reportId, docObj) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        const existingReports = c.consultationReports || [];
        if (reportId && existingReports.some((r) => r.id === reportId)) {
          return {
            ...c,
            consultationReports: existingReports.map((r) =>
              r.id === reportId
                ? { ...r, documents: [docObj, ...(r.documents || [])] }
                : r
            ),
          };
        }
        const repId = `REP-${3105 + existingReports.length + Math.floor(Math.random() * 50)}`;
        return {
          ...c,
          consultationReports: [
            {
              id: repId,
              date: docObj.uploadedDate || '2026-12-11',
              therapistName: docObj.therapistName || loggedInTherapist?.name || 'Therapist',
              mode: 'Video',
              durationMins: 50,
              wellnessScore: 'Clinical Upload',
              focusArea: `${docObj.type}: ${docObj.title}`,
              summary: docObj.content || 'Clinical recommendation & care document uploaded.',
              therapistFeedback: 'Please review the attached document in your Reports & Documents section.',
              followUpPlan: 'Follow shared guidance before your next check-in.',
              downloadPermitted: true,
              authorizedRoles: ['Super Admin', 'Clinical Auditor', 'Assigned Therapist'],
              documents: [docObj],
            },
            ...existingReports,
          ],
        };
      })
    );
    pushCustomerNotification(
      'New Prescription / Document',
      `${docObj.type} "${docObj.title}" uploaded by your therapist.`
    );
    showToast(`${docObj.type} "${docObj.title}" uploaded to client profile`);
  };

  const handleRemoveCustomerDocument = (customerId, reportId, docId) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              consultationReports: (c.consultationReports || []).map((r) =>
                r.id === reportId
                  ? {
                      ...r,
                      documents: (r.documents || []).filter((d) => d.id !== docId),
                    }
                  : r
              ),
            }
          : c
      )
    );
    showToast('Document removed from client record', 'warning');
  };

  // Google Meet Consultation Launch Handler
  const formatNowTimeLabel = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleJoinGoogleMeet = (apt, viewerRole) => {
    if (!apt) return;
    const meetLink = getAppointmentMeetLink(apt);
    if (
      viewerRole === 'therapist' &&
      (apt.status === 'Upcoming' || apt.status === 'Rescheduled')
    ) {
      const startedAt = apt.startedAt || formatNowTimeLabel();
      handleUpdateAppointmentStatus(apt.id, 'Live Now', {
        meetLink,
        startedAt,
      });
      pushCustomerNotification(
        'Therapist Joined Google Meet',
        `${apt.therapistName} is live on Google Meet for ${apt.id}: ${meetLink}`
      );
    }
    showToast(`Launching Google Meet for ${apt.id}`);
  };

  const publicPageElement = (
    <PublicWebsite
      therapists={therapists}
      packages={packages}
      appointments={appointments}
      customers={customers}
      crmUsers={crmUsers}
      loggedInCustomer={loggedInCustomer}
      loggedInTherapist={loggedInTherapist}
      onCustomerLogin={handleCustomerLogin}
      onCustomerSignup={handleCustomerSignup}
      onCustomerLogout={() => {
        window.sessionStorage.removeItem('serenecare_customer_id');
        setLoggedInCustomerId(null);
        setCustomerBookingPrefill(null);
        setPendingBookingRedirect(null);
        showToast('Logged out of client account');
      }}
      onTherapistLogin={handleTherapistLogin}
      onTherapistLogout={() => {
        window.sessionStorage.removeItem('serenecare_therapist_id');
        setLoggedInTherapistId(null);
        showToast('Logged out of therapist account');
      }}
      onAdminLogin={handleAdminLogin}
      onCrmLogin={handleCrmLogin}
      onRequireLoginForBooking={(prefill) => {
        setPendingBookingRedirect(buildBookingIntent(prefill));
        showToast('Please sign in first to book from your Client Panel', 'info');
      }}
      onCancelPendingBooking={() => setPendingBookingRedirect(null)}
      onRedirectCustomerBooking={(prefill) => {
        const intent = buildBookingIntent(prefill);
        setCustomerBookingPrefill(intent);
        navigate(`/customer/${intent.targetTab}`);
        showToast(
          intent.targetTab === 'packages'
            ? 'Complete your package purchase inside your Client Panel'
            : 'Complete your appointment booking inside your Client Panel'
        );
      }}
      onNotify={(msg) => showToast(msg)}
    />
  );

  const adminSlug = location.pathname.replace(/^\/admin\/?/, '').toLowerCase();
  const validAdminTabs = [
    'dashboard',
    'therapists',
    'customers',
    'crm-staff',
    'appointments',
    'packages',
    'payments',
    'reports',
  ];
  const activeTab = validAdminTabs.includes(adminSlug) ? adminSlug : 'dashboard';

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem('serenecare_sidebar_collapsed', next ? '1' : '0');
      return next;
    });
  };

  const adminShellElement = !isAdminAuth ? (
    <Navigate to="/home" replace />
  ) : (
    <div className="min-h-screen flex bg-[#F5F9F8] text-[#162A28]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={navigateAdminTab}
        pendingApprovalsCount={pendingApprovalsCount}
        liveSessionsCount={liveSessionsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          activeTab={activeTab}
          globalSearch={globalSearch}
          onGlobalSearch={setGlobalSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickAddTherapist={handleQuickAddTherapist}
          pendingApprovalsCount={pendingApprovalsCount}
          onNavigate={navigateAdminTab}
          onSwitchToPublic={() => navigate('/home')}
          onLogoutAdmin={() => {
            window.sessionStorage.removeItem('serenecare_admin');
            setIsAdminAuth(false);
            navigate('/home');
            showToast('Logged out of Admin Panel');
          }}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <div key={activeTab} className="animate-page-enter">
            {activeTab === 'dashboard' && (
              <DashboardView
                therapists={therapists}
                customers={customers}
                appointments={appointments}
                packages={packages}
                transactions={transactions}
                onNavigate={navigateAdminTab}
                onApproveTherapist={handleApproveTherapist}
                onRejectTherapist={handleRejectTherapist}
              />
            )}

            {activeTab === 'therapists' && (
              <TherapistsView
                therapists={therapists}
                appointments={appointments}
                globalSearch={globalSearch}
                onAddTherapist={handleAddTherapist}
                onUpdateTherapist={handleUpdateTherapist}
                onDeleteTherapist={handleDeleteTherapist}
                onApproveTherapist={handleApproveTherapist}
                onRejectTherapist={handleRejectTherapist}
                externalAddOpen={quickAddOpen}
                onCloseExternalAdd={() => setQuickAddOpen(false)}
              />
            )}

            {activeTab === 'customers' && (
              <CustomersView
                customers={customers}
                therapists={therapists}
                appointments={appointments}
                packages={packages}
                globalSearch={globalSearch}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomer={handleUpdateCustomer}
                onAssignPackageToCustomer={handleAssignPackageToCustomer}
                onAdjustCustomerCredits={handleAdjustCustomerCredits}
                onNotify={showToast}
              />
            )}

            {activeTab === 'crm-staff' && (
              <CrmStaffView
                crmUsers={crmUsers}
                globalSearch={globalSearch}
                onAddCrmUser={handleAddCrmUser}
                onUpdateCrmUser={handleUpdateCrmUser}
                onDeleteCrmUser={handleDeleteCrmUser}
                onNotify={showToast}
              />
            )}

            {activeTab === 'appointments' && (
              <AppointmentsView
                appointments={appointments}
                therapists={therapists}
                customers={customers}
                packages={packages}
                globalSearch={globalSearch}
                onCreateAppointment={handleCreateAppointment}
                onRescheduleAppointment={handleRescheduleAppointment}
                onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                onNotify={showToast}
              />
            )}

            {activeTab === 'packages' && (
              <PackagesView
                packages={packages}
                appointments={appointments}
                customers={customers}
                globalSearch={globalSearch}
                onAddPackage={handleAddPackage}
                onUpdatePackage={handleUpdatePackage}
                onDeletePackage={handleDeletePackage}
              />
            )}

            {activeTab === 'payments' && (
              <PaymentsView
                transactions={transactions}
                payouts={payouts}
                therapists={therapists}
                customers={customers}
                packages={packages}
                globalSearch={globalSearch}
                onAddTransaction={handleAddTransaction}
                onUpdateTransactionStatus={handleUpdateTransactionStatus}
                onProcessPayout={handleProcessPayout}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                customers={customers}
                therapists={therapists}
                packages={packages}
                appointments={appointments}
                transactions={transactions}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );

  const customerSlug = location.pathname
    .replace(/^\/customer\/?/, '')
    .toLowerCase();
  const validCustomerTabs = [
    'dashboard',
    'therapists',
    'packages',
    'book',
    'appointments',
    'reports',
    'payments',
    'profile',
  ];
  const activeCustomerTab = validCustomerTabs.includes(customerSlug)
    ? customerSlug
    : 'dashboard';

  const handleCustomerCancelWithPolicy = (aptId, { reason, restoreCredit }) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === aptId
          ? {
              ...a,
              status: 'Cancelled',
              cancellationReason: reason,
              creditRestored: Boolean(restoreCredit),
            }
          : a
      )
    );

    if (restoreCredit && loggedInCustomer) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== loggedInCustomer.id) return c;
          const updatedPkgs = (c.purchasedPackages || []).map((pp, idx) => {
            if (idx === 0 && pp.usedSessions > 0) {
              return {
                ...pp,
                usedSessions: pp.usedSessions - 1,
                status: 'Active',
              };
            }
            return pp;
          });
          return {
            ...c,
            creditsRemaining: c.creditsRemaining + 1,
            purchasedPackages: updatedPkgs,
          };
        })
      );
      pushCustomerNotification(
        'Booking Cancelled • Credit Restored',
        `${aptId} cancelled per >24h policy. +1 session credit restored to your package.`
      );
      showToast(`Booking ${aptId} cancelled — +1 session credit restored!`);
    } else {
      pushCustomerNotification(
        'Booking Cancelled',
        `${aptId} cancelled (${reason}).`
      );
      showToast(`Booking ${aptId} cancelled`, 'warning');
    }
  };

  const customerShellElement = !loggedInCustomer ? (
    <Navigate to="/home" replace />
  ) : (
    <CustomerPanel
      activeTab={activeCustomerTab}
      onNavigateTab={(tab) => {
        setCustomerBookingPrefill(null);
        navigate(`/customer/${tab}`);
      }}
      customer={loggedInCustomer}
      therapists={therapists}
      packages={packages}
      appointments={appointments}
      transactions={transactions}
      notifications={customerNotifications}
      bookingPrefill={customerBookingPrefill}
      onClearBookingPrefill={() => setCustomerBookingPrefill(null)}
      onSelectPreferredTherapist={(therapistId) => {
        const th = therapists.find((t) => t.id === therapistId);
        handleUpdateCustomer(loggedInCustomer.id, {
          assignedTherapistId: therapistId,
        });
        showToast(`${th?.name || 'Therapist'} set as your preferred therapist`);
      }}
      onPurchasePackage={handleCustomerPurchasePackage}
      onConfirmBooking={handleCustomerConfirmBooking}
      onRescheduleAppointment={(id, updates) => {
        handleRescheduleAppointment(id, updates);
        pushCustomerNotification(
          'Appointment Rescheduled',
          `${id} moved to ${updates.date} at ${updates.time}.`
        );
      }}
      onCancelAppointment={handleCustomerCancelWithPolicy}
      onJoinConsultation={(apt) =>
        handleJoinGoogleMeet(apt, 'customer')
      }
      onUpdateProfile={(updates) => {
        handleUpdateCustomer(loggedInCustomer.id, updates);
      }}
      onSwitchToPublic={() => navigate('/home')}
      onLogout={() => {
        window.sessionStorage.removeItem('serenecare_customer_id');
        setLoggedInCustomerId(null);
        setCustomerBookingPrefill(null);
        setPendingBookingRedirect(null);
        navigate('/home');
        showToast('Logged out of Customer Panel');
      }}
      onNotify={showToast}
    />
  );

  const therapistSlug = location.pathname
    .replace(/^\/therapist\/?/, '')
    .toLowerCase();
  const validTherapistTabs = [
    'dashboard',
    'availability',
    'appointments',
    'clients',
    'reports',
    'profile',
  ];
  const activeTherapistTab = validTherapistTabs.includes(therapistSlug)
    ? therapistSlug
    : 'dashboard';

  const therapistShellElement = !loggedInTherapist ? (
    <Navigate to="/home" replace />
  ) : (
    <TherapistPanel
      activeTab={activeTherapistTab}
      onNavigateTab={(tab) => navigate(`/therapist/${tab}`)}
      therapist={loggedInTherapist}
      appointments={appointments}
      customers={customers}
      transactions={transactions}
      payouts={payouts}
      notifications={therapistNotifications}
      onUpdateProfile={(updates) => {
        handleUpdateTherapist(loggedInTherapist.id, updates);
        pushTherapistNotification(
          'Profile Updated',
          'Your therapist profile details have been saved and synced.'
        );
      }}
      onUpdateAvailability={(updates) => {
        handleUpdateTherapist(loggedInTherapist.id, updates);
        pushTherapistNotification(
          'Availability Updated',
          'Calendar slots and working hours synced across booking channels.'
        );
      }}
      onUpdateAppointmentStatus={(id, status, extra = {}) => {
        handleUpdateAppointmentStatus(id, status, extra);
        const targetApt = appointments.find((a) => a.id === id);
        if (status === 'Upcoming') {
          const gmeet = targetApt ? getAppointmentMeetLink(targetApt) : '';
          pushCustomerNotification(
            'Appointment Accepted • Google Meet Link Ready',
            `${loggedInTherapist.name} accepted ${id}. Join via Google Meet: ${gmeet}`
          );
        } else if (status === 'Completed') {
          pushCustomerNotification(
            'Session Completed',
            `Your session ${id} with ${loggedInTherapist.name} is completed.`
          );
        } else if (status === 'Cancelled') {
          pushCustomerNotification(
            'Appointment Cancelled by Therapist',
            `Session ${id} was cancelled (${extra.cancellationReason || 'Schedule conflict'}).`
          );
        }
      }}
      onRescheduleAppointment={(id, updates) => {
        handleRescheduleAppointment(id, updates);
        pushCustomerNotification(
          'Appointment Rescheduled',
          `${loggedInTherapist.name} moved ${id} to ${updates.date} at ${updates.time}.`
        );
      }}
      onJoinConsultation={(apt) =>
        handleJoinGoogleMeet(apt, 'therapist')
      }
      onAddConsultationRecord={handleAddConsultationRecord}
      onUploadCustomerDocument={handleUploadCustomerDocument}
      onRemoveCustomerDocument={handleRemoveCustomerDocument}
      onSwitchToPublic={() => navigate('/home')}
      onLogout={() => {
        window.sessionStorage.removeItem('serenecare_therapist_id');
        setLoggedInTherapistId(null);
        navigate('/home');
        showToast('Logged out of Therapist Panel');
      }}
      onNotify={showToast}
    />
  );

  const crmSlug = location.pathname.replace(/^\/crm\/?/, '');
  const activeCrmTab = crmSlug.toLowerCase().startsWith('roster')
    ? 'roster'
    : 'clients';
  const crmClientId = crmSlug.toLowerCase().startsWith('clients/')
    ? crmSlug.slice('clients/'.length).split('/')[0] || null
    : null;

  const activeCrmUser =
    crmUsers.find((u) => u.id === loggedInCrmUserId) || crmUser;

  const crmShellElement =
    !isCrmAuth || activeCrmUser?.status === 'Suspended' ? (
      <Navigate to="/crm-login" replace />
    ) : (
      <CrmPanel
        activeTab={activeCrmTab}
        selectedClientId={crmClientId}
        onSelectClient={(clientId) =>
          navigate(clientId ? `/crm/clients/${clientId}` : '/crm/clients')
        }
        onNavigateTab={(tab) => navigate(`/crm/${tab}`)}
        crmUser={activeCrmUser}
        customers={customers}
        therapists={therapists}
        appointments={appointments}
        transactions={transactions}
        onBookAppointment={handleCrmBookAppointment}
        onRescheduleAppointment={handleRescheduleAppointment}
        onCancelAppointment={handleCrmCancelAppointment}
        onUpdateCustomer={handleUpdateCustomer}
        onAdjustCustomerCredits={handleAdjustCustomerCredits}
        onJoinConsultation={(apt) =>
          handleJoinGoogleMeet(apt, 'therapist')
        }
        onNotify={showToast}
        onSwitchToPublic={() => navigate('/home')}
        onLogout={() => {
          window.sessionStorage.removeItem('serenecare_crm');
          window.sessionStorage.removeItem('serenecare_crm_id');
          setIsCrmAuth(false);
          setLoggedInCrmUserId(null);
          navigate('/home');
          showToast('Logged out of BeCalmio CRM Portal');
        }}
      />
    );

  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={publicPageElement} />
        <Route path="/therapists" element={publicPageElement} />
        <Route path="/packages" element={publicPageElement} />
        <Route path="/about" element={publicPageElement} />
        <Route path="/faqs" element={publicPageElement} />
        <Route path="/contact" element={publicPageElement} />
        <Route path="/privacy" element={publicPageElement} />
        <Route path="/terms" element={publicPageElement} />
        <Route path="/cancellation" element={publicPageElement} />
        <Route path="/login" element={publicPageElement} />
        <Route path="/signup" element={publicPageElement} />
        <Route path="/crm-login" element={publicPageElement} />

        <Route
          path="/crm"
          element={<Navigate to="/crm/clients" replace />}
        />
        <Route path="/crm/clients/:clientId" element={crmShellElement} />
        <Route path="/crm/:tab" element={crmShellElement} />

        <Route
          path="/customer"
          element={<Navigate to="/customer/dashboard" replace />}
        />
        <Route path="/customer/:tab" element={customerShellElement} />

        <Route
          path="/therapist"
          element={<Navigate to="/therapist/dashboard" replace />}
        />
        <Route path="/therapist/:tab" element={therapistShellElement} />

        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />
        <Route path="/admin/:tab" element={adminShellElement} />

        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
