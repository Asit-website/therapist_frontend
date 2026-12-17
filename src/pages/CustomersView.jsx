import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  MapPin,
  Package,
  Calendar,
  FileText,
  UserCheck,
  PauseCircle,
  Plus,
  Pencil,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  CheckCircle2,
  Ban,
  Video,
  Phone,
  MessageSquare,
  PlusCircle,
  MinusCircle,
  ArrowUpDown,
} from 'lucide-react';
import {
  Avatar,
  Drawer,
  Modal,
  PasswordInput,
  PhotoUploadField,
  StatCard,
  StatusBadge,
} from '../components/common/UI';
import { formatINR } from '../utils/format';
import {
  getCustomerSessionSummary,
  matchesCustomerSearch,
} from '../utils/customerStats';
import { SessionCreditDebitModal } from '../components/common/SessionCreditDebitModal';
import { GoogleMeetActions } from '../components/common/GoogleMeetLink';

const EMPTY_CUSTOMER_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  avatarUrl: '',
  age: 28,
  gender: 'Female',
  city: 'Mumbai',
  primaryConcern: 'Anxiety & Stress',
  assignedTherapistId: 'TH-101',
  emergencyContact: '',
  status: 'Active',
  registrationSource: 'Admin Assisted',
  adminNotes: '',
};

function CustomerFormModal({ open, onClose, initialData, therapists, onSave }) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(() =>
    initialData
      ? {
          ...EMPTY_CUSTOMER_FORM,
          ...initialData,
          password: initialData.password || 'Client@2026',
        }
      : EMPTY_CUSTOMER_FORM
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    onSave({
      ...form,
      password: form.password.trim() || initialData?.password || 'Client@2026',
      age: Number(form.age) || 25,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit Customer — ${initialData.name}` : 'Register New Customer'}
      subtitle={
        isEdit
          ? 'Update client demographics, assigned therapist & account status'
          : 'Create a customer profile and assign initial care coordinator details'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <PhotoUploadField
          label="Customer Profile Photo"
          value={form.avatarUrl}
          name={form.name}
          color="#0F766E"
          onChange={(url) => setForm({ ...form, avatarUrl: url })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Full Name *
            </label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Riya Deshpande"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="riya.d@gmail.com"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Login Password *
            </label>
            <PasswordInput
              required={!isEdit}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Set customer login password"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98200 12345"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Age
              </label>
              <input
                type="number"
                min="13"
                max="100"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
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
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Primary Concern
            </label>
            <input
              type="text"
              value={form.primaryConcern}
              onChange={(e) => setForm({ ...form, primaryConcern: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Assigned Therapist
            </label>
            <select
              value={form.assignedTherapistId}
              onChange={(e) =>
                setForm({ ...form, assignedTherapistId: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              {therapists
                .filter((t) => t.status === 'approved')
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Account Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              <option value="Active">Active</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Paused">Paused</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Emergency Contact
          </label>
          <input
            type="text"
            value={form.emergencyContact}
            onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
            placeholder="Name & phone number"
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Admin CRM Notes
          </label>
          <textarea
            rows={2}
            value={form.adminNotes}
            onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#235444] text-white cursor-pointer"
          >
            {isEdit ? 'Save Profile' : 'Register Customer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

const MODE_ICON = {
  Video: Video,
  Audio: Phone,
  Chat: MessageSquare,
};

export function CustomersView({
  customers,
  therapists,
  appointments,
  packages,
  globalSearch,
  onAddCustomer,
  onUpdateCustomer,
  onAssignPackageToCustomer,
  onAdjustCustomerCredits,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [drawerTab, setDrawerTab] = useState('profile');
  const [noteDraft, setNoteDraft] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [clinicalUnlockedIds, setClinicalUnlockedIds] = useState({});
  const [assignPkgId, setAssignPkgId] = useState('');
  const [creditModalState, setCreditModalState] = useState({
    open: false,
    customerId: null,
    initialType: 'credit',
  });

  const openCreditDebitModal = (customer, initialType = 'credit') => {
    setCreditModalState({
      open: true,
      customerId: customer.id,
      initialType,
    });
  };

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const therapistMap = useMemo(() => {
    const map = {};
    therapists.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [therapists]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (query && !matchesCustomerSearch(c, query)) return false;
      return true;
    });
  }, [customers, statusFilter, query]);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || null;
  const customerAppointments = selectedCustomer
    ? appointments.filter((a) => a.customerId === selectedCustomer.id)
    : [];
  const selectedSessionSummary = selectedCustomer
    ? getCustomerSessionSummary(selectedCustomer, appointments)
    : null;

  const openCustomerDrawer = (customer, tab = 'profile') => {
    setSelectedCustomerId(customer.id);
    setDrawerTab(tab);
    setNoteDraft(customer.adminNotes || '');
    setAssignPkgId(packages?.[0]?.id || '');
  };

  const counts = {
    All: customers.length,
    Active: customers.filter((c) => c.status === 'Active').length,
    'Pending Verification': customers.filter(
      (c) => c.status === 'Pending Verification'
    ).length,
    Paused: customers.filter((c) => c.status === 'Paused').length,
    Suspended: customers.filter((c) => c.status === 'Suspended').length,
  };

  const verifiedCount = customers.filter((c) => c.registrationVerified).length;
  const totalPurchasedPackages = customers.reduce(
    (sum, c) => sum + (c.purchasedPackages?.length || 0),
    0
  );
  const { totalCompletedSessions, totalRemainingSessions } = useMemo(
    () =>
      customers.reduce(
        (acc, c) => {
          const stats = getCustomerSessionSummary(c, appointments);
          return {
            totalCompletedSessions:
              acc.totalCompletedSessions + stats.lifetimeCompleted,
            totalRemainingSessions:
              acc.totalRemainingSessions + stats.remainingCredits,
          };
        },
        { totalCompletedSessions: 0, totalRemainingSessions: 0 }
      ),
    [customers, appointments]
  );

  const handleSaveCustomer = (formData) => {
    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, formData);
    } else {
      onAddCustomer(formData);
    }
  };

  const isClinicalUnlocked = selectedCustomer
    ? Boolean(clinicalUnlockedIds[selectedCustomer.id])
    : false;

  return (
    <div className="space-y-5">
      {/* Customer Management KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Profiles"
          value={customers.length}
          trend={`${verifiedCount} verified`}
          subtitle="KYC / OTP verified"
          icon={UserCheck}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Active Accounts"
          value={counts.Active}
          subtitle={`${counts['Pending Verification']} pending verification`}
          icon={ShieldCheck}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
        <StatCard
          title="Client Sessions Balance"
          value={`${totalCompletedSessions} / ${totalRemainingSessions}`}
          trend={`${totalPurchasedPackages} pkgs`}
          subtitle="completed vs remaining credits"
          icon={Package}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Paused / Suspended"
          value={counts.Paused + counts.Suspended}
          trend={counts.Suspended > 0 ? `${counts.Suspended} suspended` : 'Healthy'}
          trendUp={counts.Suspended === 0}
          subtitle="requires follow-up"
          icon={PauseCircle}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Header Filter & Action Bar */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Active', 'Pending Verification', 'Paused', 'Suspended'].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                }`}
              >
                {st} ({counts[st] || 0})
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search client, package, city..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <button
            onClick={() => {
              setEditingCustomer(null);
              setShowFormModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Customer
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                <th className="py-3.5 px-5">Customer Profile</th>
                <th className="py-3.5 px-4">Registration & Care Focus</th>
                <th className="py-3.5 px-4">Assigned Therapist</th>
                <th className="py-3.5 px-4">Active Package & Quota</th>
                <th className="py-3.5 px-4">Sessions (Done / Left)</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-[#62756D]">
                    No customer profiles match the current filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const therapist = therapistMap[c.assignedTherapistId];
                  const stats = getCustomerSessionSummary(c, appointments);
                  return (
                    <tr key={c.id} className="hover:bg-[#FAFDFB] transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={c.name} src={c.avatarUrl} color="#3B6E5C" />
                          <div>
                            <button
                              onClick={() => openCustomerDrawer(c, 'profile')}
                              className="font-semibold text-[#172721] hover:text-[#0F766E] text-left cursor-pointer"
                            >
                              {c.name}
                            </button>
                            <p className="text-xs text-[#62756D]">
                              {c.id} • {c.city} • {c.age} yrs
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#EFF5F1] text-[#0F766E] text-xs font-medium">
                          {c.primaryConcern}
                        </span>
                        <p className="text-[11px] text-[#62756D] mt-1">
                          {c.registrationSource} •{' '}
                          {c.registrationVerified ? (
                            <span className="text-emerald-700 font-semibold">
                              Verified
                            </span>
                          ) : (
                            <span className="text-amber-700 font-semibold">
                              Unverified
                            </span>
                          )}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="text-xs font-semibold text-[#172721]">
                          {therapist?.name || 'Unassigned'}
                        </p>
                        <p className="text-[11px] text-[#62756D] mt-0.5">
                          Next: {c.nextSessionDate}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <button
                          onClick={() => openCustomerDrawer(c, 'packages')}
                          className="text-left group cursor-pointer w-full max-w-[230px]"
                        >
                          <p className="text-xs font-semibold text-[#172721] group-hover:text-[#0F766E] truncate">
                            {c.activePackage}
                          </p>
                          {stats.hasActivePackage ? (
                            <div className="mt-1.5 space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-medium">
                                <span className="text-[#0F766E]">
                                  {stats.activePackageCompleted}/{stats.activePackageTotal} used
                                </span>
                                <span className="text-[#62756D]">
                                  {stats.activePackageRemaining} left
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#EAF1ED] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#0F766E]"
                                  style={{ width: `${stats.activeCompletionPct}%` }}
                                />
                              </div>
                            </div>
                          ) : (
                            <p className="text-[11px] text-[#62756D] font-medium mt-0.5">
                              {stats.remainingCredits} credits left •{' '}
                              {c.purchasedPackages?.length || 0} total pkgs
                            </p>
                          )}
                        </button>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                            {stats.lifetimeCompleted} Done
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                              stats.remainingCredits > 0
                                ? 'bg-[#EFF6F3] text-[#0F766E] border-[#CBE3D8]'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {stats.remainingCredits} Remaining
                          </span>
                        </div>
                        <p className="text-[11px] text-[#62756D] mt-1">
                          {stats.upcomingScheduled > 0
                            ? `${stats.upcomingScheduled} upcoming • `
                            : ''}
                          {formatINR(c.totalSpent)} spent
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <StatusBadge status={c.status} />
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {!c.registrationVerified && (
                            <button
                              title="Verify Registration"
                              onClick={() =>
                                onUpdateCustomer(c.id, {
                                  registrationVerified: true,
                                  status: 'Active',
                                })
                              }
                              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            title="Credit or Debit Extra Sessions"
                            onClick={() => openCreditDebitModal(c, 'credit')}
                            className="p-2 rounded-lg bg-[#EFF6F3] hover:bg-[#DDEEE6] text-[#0F766E] cursor-pointer"
                          >
                            <ArrowUpDown className="w-4 h-4" />
                          </button>
                          <button
                            title="View Profile, Packages & Reports"
                            onClick={() => openCustomerDrawer(c, 'profile')}
                            className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#0F766E] cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            title="Edit Profile"
                            onClick={() => {
                              setEditingCustomer(c);
                              setShowFormModal(true);
                            }}
                            className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#4A5D55] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail, Packages, Appointments & Authorized Clinical Reports Drawer */}
      <Drawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomerId(null)}
        title={selectedCustomer?.name || ''}
        subtitle={
          selectedCustomer
            ? `${selectedCustomer.id} • Registered ${selectedCustomer.joinedDate} via ${selectedCustomer.registrationSource}`
            : ''
        }
      >
        {selectedCustomer && (
          <div className="space-y-6">
            {/* Customer Summary Banner */}
            <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={selectedCustomer.name} src={selectedCustomer.avatarUrl} color="#3B6E5C" size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={selectedCustomer.status} />
                    {selectedCustomer.registrationVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ShieldCheck className="w-3 h-3" /> Registration Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        <ShieldAlert className="w-3 h-3" /> OTP Pending
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#62756D] mt-1.5">
                    {selectedCustomer.email} • {selectedCustomer.phone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedCustomer.status}
                  onChange={(e) =>
                    onUpdateCustomer(selectedCustomer.id, {
                      status: e.target.value,
                    })
                  }
                  className="px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white text-xs font-semibold text-[#172721]"
                >
                  <option value="Active">Active</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Paused">Paused</option>
                  <option value="Suspended">Suspended</option>
                </select>
                <button
                  onClick={() => {
                    setEditingCustomer(selectedCustomer);
                    setShowFormModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#DCE6E0] text-xs font-semibold text-[#172721] hover:bg-[#EFF4F1] cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </div>

            {/* Session Completion & Balance Tracker */}
            {selectedSessionSummary && (
              <div className="p-4 rounded-2xl border border-[#DCE8E1] bg-white space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#62756D]">
                      Session Progress Summary
                    </p>
                    {selectedSessionSummary.hasActivePackage && (
                      <span className="text-xs font-semibold text-[#0F766E]">
                        Active Package: {selectedSessionSummary.activePackageCompleted} /{' '}
                        {selectedSessionSummary.activePackageTotal} Completed (
                        {selectedSessionSummary.activePackageRemaining} Remaining)
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => openCreditDebitModal(selectedCustomer, 'credit')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF6F3] hover:bg-[#DDEEE6] text-[#0F766E] text-xs font-semibold border border-[#CBE3D8] cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Credit / Debit Sessions
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E5ECE8]">
                    <p className="text-[11px] font-medium text-[#62756D]">
                      Total Sessions
                    </p>
                    <p className="text-lg font-bold text-[#172721] mt-0.5">
                      {selectedSessionSummary.totalWithRemaining}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                    <p className="text-[11px] font-medium text-emerald-800">
                      Completed
                    </p>
                    <p className="text-lg font-bold text-emerald-900 mt-0.5">
                      {selectedSessionSummary.lifetimeCompleted}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EFF6F3] border border-[#CBE3D8]">
                    <p className="text-[11px] font-medium text-[#0F766E]">
                      Remaining Credits
                    </p>
                    <p className="text-lg font-bold text-[#0F766E] mt-0.5">
                      {selectedSessionSummary.remainingCredits}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/80">
                    <p className="text-[11px] font-medium text-sky-800">
                      Upcoming / Scheduled
                    </p>
                    <p className="text-lg font-bold text-sky-900 mt-0.5">
                      {selectedSessionSummary.upcomingScheduled}
                    </p>
                  </div>
                </div>

                {selectedSessionSummary.hasActivePackage && (
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-[#EFF4F1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0F766E] transition-all"
                        style={{
                          width: `${selectedSessionSummary.activeCompletionPct}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#62756D]">
                      {selectedSessionSummary.activeCompletionPct}% of active package
                      sessions completed • {selectedCustomer.activePackage}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Sub-tabs matching SOW C bullets */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F2F6F4] border border-[#E3ECE7]">
              {[
                { id: 'profile', label: 'Profile & CRM', icon: UserCheck },
                {
                  id: 'packages',
                  label: `Packages (${selectedCustomer.purchasedPackages?.length || 0})`,
                  icon: Package,
                },
                {
                  id: 'appointments',
                  label: `Appointments (${customerAppointments.length})`,
                  icon: Calendar,
                },
                {
                  id: 'reports',
                  label: `Clinical Reports (${selectedCustomer.consultationReports?.length || 0})`,
                  icon: FileText,
                },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setDrawerTab(t.id)}
                    className={`flex-1 min-w-[125px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      drawerTab === t.id
                        ? 'bg-white text-[#172721] shadow-xs'
                        : 'text-[#62756D] hover:text-[#172721]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: Profile & CRM */}
            {drawerTab === 'profile' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[#62756D]">Demographics</p>
                    <p className="text-sm font-semibold text-[#172721] mt-1">
                      {selectedCustomer.age} yrs • {selectedCustomer.gender || 'N/A'}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[#62756D] mt-1">
                      <MapPin className="w-3.5 h-3.5" /> {selectedCustomer.city}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[#62756D]">Assigned Therapist</p>
                    <p className="text-sm font-semibold text-[#172721] mt-1">
                      {therapistMap[selectedCustomer.assignedTherapistId]?.name ||
                        'Unassigned'}
                    </p>
                    <p className="text-[#62756D] mt-1">
                      Next: {selectedCustomer.nextSessionDate}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[#62756D]">Emergency Contact</p>
                    <p className="text-sm font-semibold text-[#172721] mt-1">
                      {selectedCustomer.emergencyContact || 'Not provided'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[#62756D]">Lifetime Spend & Sessions</p>
                    <p className="text-sm font-bold text-[#0F766E] mt-1">
                      {formatINR(selectedCustomer.totalSpent)} •{' '}
                      {selectedSessionSummary?.lifetimeCompleted ?? selectedCustomer.totalSessions}{' '}
                      completed •{' '}
                      {selectedSessionSummary?.remainingCredits ?? selectedCustomer.creditsRemaining}{' '}
                      remaining
                    </p>
                  </div>
                </div>

                {/* Registration Verification Controls */}
                <div className="p-4 rounded-2xl border border-[#E5ECE8] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#172721]">
                      Registration & Account Verification
                    </p>
                    <p className="text-xs text-[#62756D] mt-0.5">
                      Source: {selectedCustomer.registrationSource} • Joined{' '}
                      {selectedCustomer.joinedDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!selectedCustomer.registrationVerified && (
                      <button
                        onClick={() =>
                          onUpdateCustomer(selectedCustomer.id, {
                            registrationVerified: true,
                            status: 'Active',
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve & Verify
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onUpdateCustomer(selectedCustomer.id, {
                          status:
                            selectedCustomer.status === 'Suspended'
                              ? 'Active'
                              : 'Suspended',
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {selectedCustomer.status === 'Suspended'
                        ? 'Unsuspend'
                        : 'Suspend Account'}
                    </button>
                  </div>
                </div>

                {/* Admin CRM Notes */}
                <div className="p-4 rounded-2xl border border-[#E5ECE8] bg-[#FAFDFB]">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
                    CRM Care Coordinator Notes
                  </label>
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm focus:outline-none focus:border-[#0F766E]"
                  />
                  <div className="mt-2.5 flex justify-end">
                    <button
                      onClick={() =>
                        onUpdateCustomer(selectedCustomer.id, {
                          adminNotes: noteDraft,
                        })
                      }
                      className="px-4 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save CRM Note
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Purchased Packages */}
            {drawerTab === 'packages' && (
              <div className="space-y-4">
                {/* Quick Assign Package */}
                <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#172721]">
                      Assign / Top-Up Consultation Package
                    </p>
                    <p className="text-[11px] text-[#62756D]">
                      Add a new package bundle directly to client wallet
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={assignPkgId}
                      onChange={(e) => setAssignPkgId(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-[#DCE6E0] bg-white text-xs font-medium"
                    >
                      {(packages || []).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sessionsCount} sess • {formatINR(p.price)})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        if (assignPkgId) {
                          onAssignPackageToCustomer(selectedCustomer.id, assignPkgId);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold cursor-pointer"
                    >
                      Assign
                    </button>
                  </div>
                </div>

                {/* Manual Extra Credit / Debit Controls */}
                <div className="p-4 rounded-2xl bg-white border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#172721]">
                      Manual Session Credit / Debit
                    </p>
                    <p className="text-[11px] text-[#62756D]">
                      Current remaining credits:{' '}
                      <strong className="text-[#0F766E]">
                        {selectedSessionSummary?.remainingCredits ??
                          selectedCustomer.creditsRemaining}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        openCreditDebitModal(selectedCustomer, 'credit')
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />+ Credit
                    </button>
                    <button
                      onClick={() =>
                        openCreditDebitModal(selectedCustomer, 'debit')
                      }
                      disabled={
                        (selectedSessionSummary?.remainingCredits ??
                          selectedCustomer.creditsRemaining) <= 0
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <MinusCircle className="w-3.5 h-3.5" />- Debit
                    </button>
                  </div>
                </div>

                {(selectedCustomer.creditAdjustments || []).length > 0 && (
                  <div className="p-4 rounded-2xl border border-[#E5ECE8] bg-[#FAFDFB] space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#62756D]">
                      Credit / Debit Adjustment History
                    </p>
                    <div className="space-y-2">
                      {selectedCustomer.creditAdjustments.map((adj) => (
                        <div
                          key={adj.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white border border-[#E5ECE8] text-xs"
                        >
                          <div className="min-w-0">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded font-bold mr-2 ${
                                adj.type === 'Credit'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {adj.type === 'Credit'
                                ? `+${adj.sessions}`
                                : `-${adj.sessions}`}{' '}
                              {adj.type}
                            </span>
                            <span className="text-[#172721] font-medium">
                              {adj.reason}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#62756D] shrink-0">
                            {adj.date} • Bal: {adj.previousBalance} →{' '}
                            <strong className="text-[#0F766E]">
                              {adj.newBalance}
                            </strong>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Package History Cards */}
                <div className="space-y-3">
                  {(selectedCustomer.purchasedPackages || []).length === 0 ? (
                    <p className="text-xs text-[#62756D] py-8 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                      No packages purchased yet.
                    </p>
                  ) : (
                    selectedCustomer.purchasedPackages.map((pkg) => {
                      const pct = Math.round(
                        (pkg.usedSessions / pkg.totalSessions) * 100
                      );
                      return (
                        <div
                          key={pkg.id}
                          className="p-4 rounded-2xl border border-[#E5ECE8] bg-white space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-[#172721]">
                                  {pkg.packageName}
                                </p>
                                <span className="text-[11px] font-mono text-[#62756D]">
                                  {pkg.id}
                                </span>
                              </div>
                              <p className="text-xs text-[#62756D] mt-0.5">
                                Purchased: {pkg.purchaseDate} • Valid till:{' '}
                                {pkg.expiryDate}
                              </p>
                            </div>
                            <div className="text-right">
                              <StatusBadge status={pkg.status} />
                              <p className="text-sm font-bold text-[#172721] mt-1">
                                {formatINR(pkg.amountPaid)}
                              </p>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-[#62756D]">
                                Sessions Progress ({pkg.totalSessions} total)
                              </span>
                              <span className="font-semibold text-[#172721]">
                                {pkg.usedSessions} completed •{' '}
                                <span className="text-[#0F766E]">
                                  {Math.max(0, pkg.totalSessions - pkg.usedSessions)}{' '}
                                  remaining
                                </span>
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-[#EFF4F1] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0F766E]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Customer-wise Appointment History */}
            {drawerTab === 'appointments' && (
              <div className="space-y-3">
                {customerAppointments.length === 0 ? (
                  <p className="text-xs text-[#62756D] py-8 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                    No appointments recorded for this customer yet.
                  </p>
                ) : (
                  customerAppointments.map((apt) => {
                    const ModeIcon = MODE_ICON[apt.mode] || Video;
                    return (
                      <div
                        key={apt.id}
                        className="p-4 rounded-xl border border-[#E5ECE8] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EFF6F2] text-[#0F766E] flex items-center justify-center shrink-0">
                            <ModeIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#172721] truncate">
                              {apt.therapistName} •{' '}
                              <span className="font-mono text-xs text-[#62756D]">
                                {apt.id}
                              </span>
                            </p>
                            <p className="text-xs text-[#62756D] mt-0.5 truncate">
                              {apt.date} • {apt.time} • {apt.packageUsed}
                            </p>
                            <p className="text-xs text-[#344A41] mt-0.5 truncate">
                              Topic: {apt.topic}
                            </p>
                            {['Upcoming', 'Rescheduled', 'Live Now'].includes(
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
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <StatusBadge status={apt.status} />
                          <p className="text-xs font-semibold text-[#172721] mt-1">
                            {formatINR(apt.amount)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 4: Consultation History & Reports (As Per Authorized Access) */}
            {drawerTab === 'reports' && (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isClinicalUnlocked
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-amber-50/70 border-amber-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {isClinicalUnlocked ? (
                      <Unlock className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    ) : (
                      <Lock className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#172721]">
                        {isClinicalUnlocked
                          ? 'Authorized Clinical Access Active (Audit Logged)'
                          : 'Restricted Clinical Consultation Reports'}
                      </p>
                      <p className="text-[11px] text-[#4A5D55] mt-0.5">
                        {isClinicalUnlocked
                          ? 'Viewing encrypted session summaries as Super Admin (Asit Mandal). Access is logged for compliance.'
                          : 'Session clinical summaries are privacy-protected. Unlock authorized view to inspect progress notes.'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setClinicalUnlockedIds((prev) => ({
                        ...prev,
                        [selectedCustomer.id]: !isClinicalUnlocked,
                      }))
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                      isClinicalUnlocked
                        ? 'bg-white border border-emerald-300 text-emerald-800'
                        : 'bg-[#0F766E] text-white'
                    }`}
                  >
                    {isClinicalUnlocked ? 'Lock Clinical View' : 'Authorize & View'}
                  </button>
                </div>

                {!isClinicalUnlocked ? (
                  <div className="py-10 px-6 text-center rounded-2xl border border-dashed border-[#D6E1DB] bg-[#FAFCFB]">
                    <Lock className="w-8 h-8 text-[#7B9188] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#172721]">
                      {(selectedCustomer.consultationReports || []).length} Clinical
                      Report(s) Protected
                    </p>
                    <p className="text-xs text-[#62756D] mt-1 max-w-md mx-auto">
                      Per platform confidentiality policy, click "Authorize & View"
                      above to access authorized therapist consultation summaries.
                    </p>
                  </div>
                ) : (selectedCustomer.consultationReports || []).length === 0 ? (
                  <p className="text-xs text-[#62756D] py-8 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                    No completed clinical consultation reports available yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedCustomer.consultationReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-4 rounded-2xl border border-[#E5ECE8] bg-white space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-mono font-semibold text-[#0F766E] bg-[#E8F3EE] px-2 py-0.5 rounded">
                              {rep.id}
                            </span>
                            <span className="ml-2 text-sm font-bold text-[#172721]">
                              {rep.focusArea}
                            </span>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#EEF0FA] text-[#454880]">
                            Wellness Score: {rep.wellnessScore}
                          </span>
                        </div>

                        <p className="text-xs text-[#62756D]">
                          {rep.date} • {rep.therapistName} • {rep.mode} (
                          {rep.durationMins} mins)
                        </p>

                        <p className="text-xs text-[#2B3D36] leading-relaxed bg-[#FAFDFB] p-3 rounded-xl border border-[#EDF2EF]">
                          {rep.summary}
                        </p>

                        {rep.therapistFeedback && (
                          <p className="text-xs text-[#0F766E] bg-[#F2F9F7] px-3 py-2 rounded-xl border border-[#D8E7E4]">
                            <strong>Therapist Feedback:</strong>{' '}
                            {rep.therapistFeedback}
                          </p>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px]">
                          <span className="text-[#0F766E] font-medium">
                            Follow-up: {rep.followUpPlan}
                            {(rep.documents || []).length > 0
                              ? ` • ${rep.documents.length} Rx/Doc(s)`
                              : ''}
                          </span>
                          <span className="text-[#788A82]">
                            Roles: {rep.authorizedRoles.join(', ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Register / Edit Customer Modal */}
      <CustomerFormModal
        key={`${editingCustomer?.id || 'new-customer'}-${showFormModal}`}
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        initialData={editingCustomer}
        therapists={therapists}
        onSave={handleSaveCustomer}
      />

      {/* Credit / Debit Session Balance Modal */}
      {(() => {
        const targetCustomer =
          customers.find((c) => c.id === creditModalState.customerId) || null;
        const targetSummary = targetCustomer
          ? getCustomerSessionSummary(targetCustomer, appointments)
          : null;
        return (
          <SessionCreditDebitModal
            key={`${creditModalState.customerId || 'none'}-${creditModalState.initialType}-${creditModalState.open}`}
            open={creditModalState.open}
            onClose={() =>
              setCreditModalState((prev) => ({ ...prev, open: false }))
            }
            customer={targetCustomer}
            currentRemaining={targetSummary?.remainingCredits ?? 0}
            initialType={creditModalState.initialType}
            onSubmit={onAdjustCustomerCredits}
          />
        );
      })()}
    </div>
  );
}
