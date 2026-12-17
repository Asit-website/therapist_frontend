import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Check,
  X,
  Pencil,
  Trash2,
  Eye,
  Star,
  Calendar,
  Award,
  Clock,
  BarChart3,
  Video,
  Phone,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import {
  Avatar,
  ConfirmDialog,
  Drawer,
  Modal,
  PasswordInput,
  PhotoUploadField,
  StatusBadge,
} from '../components/common/UI';
import { formatINR } from '../utils/format';
import {
  QUALIFICATIONS_CATALOG,
  SPECIALIZATIONS_CATALOG,
} from '../data/mockData';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const AVATAR_COLORS = ['#0F766E', '#5B5F97', '#B86B4B', '#3A7D7C', '#7C6FA6', '#4A6B5D'];

const SHIFT_TIME_OPTIONS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM',
  '08:00 PM', '08:30 PM', '09:00 PM',
];

const DEFAULT_WEEKLY_AVAILABILITY = {
  Mon: ['10:00 AM - 02:00 PM', '04:00 PM - 07:00 PM'],
  Tue: ['10:00 AM - 02:00 PM'],
  Wed: ['04:00 PM - 08:00 PM'],
  Thu: ['10:00 AM - 02:00 PM'],
  Fri: ['10:00 AM - 03:00 PM'],
  Sat: [],
  Sun: [],
};

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  avatarUrl: '',
  licenseNumber: '',
  experienceYears: 5,
  sessionFee: 1599,
  languages: 'English, Hindi',
  modes: ['Video', 'Audio'],
  qualifications: ['M.Phil Clinical Psychology (RCI)'],
  specializations: ['Anxiety & Panic'],
  availabilityStatus: 'Available',
  weeklyAvailability: DEFAULT_WEEKLY_AVAILABILITY,
  bio: '',
};

export function TherapistFormModal({ open, onClose, initialData, onSave }) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(() =>
    initialData
      ? {
          ...EMPTY_FORM,
          ...initialData,
          password: initialData.password || 'Therapist@2026',
          languages: (initialData.languages || []).join(', '),
          weeklyAvailability:
            initialData.weeklyAvailability || DEFAULT_WEEKLY_AVAILABILITY,
        }
      : EMPTY_FORM
  );
  const [customQual, setCustomQual] = useState('');
  const [customSpec, setCustomSpec] = useState('');
  const [shiftDay, setShiftDay] = useState('Mon');
  const [shiftStart, setShiftStart] = useState('09:00 AM');
  const [shiftEnd, setShiftEnd] = useState('01:00 PM');

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== value)
          : [...prev[field], value],
      };
    });
  };

  const addCustomTag = (field, value, setter) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!form[field].includes(trimmed)) {
      setForm((prev) => ({ ...prev, [field]: [...prev[field], trimmed] }));
    }
    setter('');
  };

  const handleAddShift = () => {
    const startIdx = SHIFT_TIME_OPTIONS.indexOf(shiftStart);
    const endIdx = SHIFT_TIME_OPTIONS.indexOf(shiftEnd);
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return;
    const rangeStr = `${shiftStart} - ${shiftEnd}`;
    const targetDays =
      shiftDay === 'Mon-Fri' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : [shiftDay];
    setForm((prev) => {
      const nextAvail = { ...prev.weeklyAvailability };
      targetDays.forEach((d) => {
        const current = nextAvail[d] || [];
        if (!current.includes(rangeStr)) {
          nextAvail[d] = [...current, rangeStr];
        }
      });
      return { ...prev, weeklyAvailability: nextAvail };
    });
  };

  const handleRemoveShift = (day, rangeStr) => {
    setForm((prev) => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [day]: (prev.weeklyAvailability[day] || []).filter((s) => s !== rangeStr),
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    onSave({
      ...form,
      password: form.password.trim() || initialData?.password || 'Therapist@2026',
      experienceYears: Number(form.experienceYears) || 1,
      sessionFee: Number(form.sessionFee) || 1000,
      languages: form.languages
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit Profile — ${initialData.name}` : 'Add New Therapist'}
      subtitle={
        isEdit
          ? 'Update qualifications, specializations, session fees & status'
          : 'Onboard a verified mental health specialist to the platform'
      }
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <PhotoUploadField
          label="Therapist Profile Photo"
          value={form.avatarUrl}
          name={form.name}
          color={form.avatarColor || '#0F766E'}
          onChange={(url) => setForm({ ...form, avatarUrl: url })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Full Name *
            </label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Dr. Kavita Rao"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="kavita.rao@serenecare.in"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Login Password *
            </label>
            <PasswordInput
              required={!isEdit}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Set therapist login password"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98200 11223"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              License / RCI Registration No.
            </label>
            <input
              type="text"
              value={form.licenseNumber}
              onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
              placeholder="RCI-A55120"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Experience (Years)
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Session Fee (INR)
            </label>
            <input
              type="number"
              min="300"
              step="50"
              value={form.sessionFee}
              onChange={(e) => setForm({ ...form, sessionFee: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Languages (comma-separated)
            </label>
            <input
              type="text"
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
              Availability Status
            </label>
            <select
              value={form.availabilityStatus}
              onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white focus:outline-none focus:border-[#0F766E]"
            >
              <option value="Available">Available</option>
              <option value="In Session">In Session</option>
              <option value="On Leave">On Leave</option>
              <option value="Pending Verification">Pending Verification</option>
            </select>
          </div>
        </div>

        {/* Consultation Modes */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-2">
            Consultation Modes
          </label>
          <div className="flex flex-wrap gap-2">
            {['Video', 'Audio', 'Chat'].map((mode) => {
              const active = form.modes.includes(mode);
              return (
                <button
                  type="button"
                  key={mode}
                  onClick={() => toggleArrayItem('modes', mode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-[#F6F9F7] text-[#4A5D55] border-[#DCE6E0]'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* Qualifications */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-2">
            Qualifications & Certifications
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {Array.from(new Set([...QUALIFICATIONS_CATALOG, ...form.qualifications])).map(
              (qual) => {
                const active = form.qualifications.includes(qual);
                return (
                  <button
                    type="button"
                    key={qual}
                    onClick={() => toggleArrayItem('qualifications', qual)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E5F3EC] text-[#1D5240] border-[#9ECAB6]'
                        : 'bg-white text-[#5E7068] border-[#DCE6E0] hover:bg-[#F6F8F6]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {qual}
                  </button>
                );
              }
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customQual}
              onChange={(e) => setCustomQual(e.target.value)}
              placeholder="Add custom qualification..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
            />
            <button
              type="button"
              onClick={() => addCustomTag('qualifications', customQual, setCustomQual)}
              className="px-3 py-1.5 rounded-lg bg-[#EFF4F1] hover:bg-[#E0EAE4] text-xs font-semibold text-[#172721] cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        {/* Specializations */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-2">
            Clinical Specializations
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {Array.from(new Set([...SPECIALIZATIONS_CATALOG, ...form.specializations])).map(
              (spec) => {
                const active = form.specializations.includes(spec);
                return (
                  <button
                    type="button"
                    key={spec}
                    onClick={() => toggleArrayItem('specializations', spec)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#ECEBF7] text-[#454880] border-[#BFC0E3]'
                        : 'bg-white text-[#5E7068] border-[#DCE6E0] hover:bg-[#F6F8F6]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {spec}
                  </button>
                );
              }
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSpec}
              onChange={(e) => setCustomSpec(e.target.value)}
              placeholder="Add custom specialization..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
            />
            <button
              type="button"
              onClick={() => addCustomTag('specializations', customSpec, setCustomSpec)}
              className="px-3 py-1.5 rounded-lg bg-[#EFF4F1] hover:bg-[#E0EAE4] text-xs font-semibold text-[#172721] cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        {/* Weekly Consultation Availability Timings */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-2">
            Weekly Availability Timings (Mon – Sun)
          </label>
          <div className="p-3.5 rounded-2xl border border-[#DCE6E0] bg-[#FAFDFB] space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={shiftDay}
                onChange={(e) => setShiftDay(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#DCE6E0] text-xs font-semibold bg-white"
              >
                <option value="Mon-Fri">Mon – Fri</option>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={shiftStart}
                onChange={(e) => setShiftStart(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#DCE6E0] text-xs bg-white"
              >
                {SHIFT_TIME_OPTIONS.slice(0, -1).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="text-xs text-[#62756D]">to</span>
              <select
                value={shiftEnd}
                onChange={(e) => setShiftEnd(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#DCE6E0] text-xs bg-white"
              >
                {SHIFT_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddShift}
                className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold cursor-pointer"
              >
                + Add Shift
              </button>
            </div>

            <div className="divide-y divide-[#EBF0ED] border border-[#E5ECE8] rounded-xl bg-white overflow-hidden">
              {DAYS.map((day) => {
                const dayShifts = form.weeklyAvailability?.[day] || [];
                return (
                  <div
                    key={day}
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-[#0F766E] w-10">{day}</span>
                    {dayShifts.length === 0 ? (
                      <span className="text-[#899B93] italic">Unavailable</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 flex-1 justify-end">
                        {dayShifts.map((range) => (
                          <span
                            key={range}
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#E8F3EE] text-[#0F766E] font-medium"
                          >
                            {range}
                            <button
                              type="button"
                              onClick={() => handleRemoveShift(day, range)}
                              className="text-[#4A5D55] hover:text-rose-600 font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
            Clinical Bio
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Brief therapeutic approach & focus areas..."
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#4A5D55] bg-[#F2F6F4] hover:bg-[#E4ECE7] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#235444] text-white cursor-pointer"
          >
            {isEdit ? 'Save Changes' : 'Create Therapist Profile'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function TherapistsView({
  therapists,
  appointments,
  globalSearch,
  onAddTherapist,
  onUpdateTherapist,
  onDeleteTherapist,
  onApproveTherapist,
  onRejectTherapist,
  externalAddOpen,
  onCloseExternalAdd,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [specFilter, setSpecFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedTherapistId, setSelectedTherapistId] = useState(null);
  const [drawerTab, setDrawerTab] = useState('overview');
  const [editingTherapist, setEditingTherapist] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isModalOpen = showFormModal || externalAddOpen;
  const activeEditingTherapist = externalAddOpen ? null : editingTherapist;

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredTherapists = useMemo(() => {
    return therapists.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (specFilter !== 'All' && !t.specializations.includes(specFilter)) return false;
      if (query) {
        const haystack = [
          t.name,
          t.email,
          t.id,
          t.licenseNumber,
          ...t.specializations,
          ...t.qualifications,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [therapists, statusFilter, specFilter, query]);

  const selectedTherapist = therapists.find((t) => t.id === selectedTherapistId) || null;
  const selectedAppointments = selectedTherapist
    ? appointments.filter((a) => a.therapistId === selectedTherapist.id)
    : [];

  const counts = {
    all: therapists.length,
    approved: therapists.filter((t) => t.status === 'approved').length,
    pending: therapists.filter((t) => t.status === 'pending').length,
    rejected: therapists.filter((t) => t.status === 'rejected').length,
  };

  const handleSaveForm = (formData) => {
    if (activeEditingTherapist) {
      onUpdateTherapist(activeEditingTherapist.id, formData);
    } else {
      onAddTherapist({
        ...formData,
        avatarColor: AVATAR_COLORS[therapists.length % AVATAR_COLORS.length],
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Filter & Action Bar */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'pending', label: `Pending Approval (${counts.pending})` },
            { id: 'approved', label: `Verified (${counts.approved})` },
            { id: 'rejected', label: `Rejected (${counts.rejected})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter name, RCI, skill..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm bg-white text-[#172721] focus:outline-none focus:border-[#0F766E]"
          >
            <option value="All">All Specializations</option>
            {SPECIALIZATIONS_CATALOG.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setEditingTherapist(null);
              setShowFormModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Therapist
          </button>
        </div>
      </div>

      {/* Therapists Table */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                <th className="py-3.5 px-5">Therapist</th>
                <th className="py-3.5 px-4">Qualifications & Specializations</th>
                <th className="py-3.5 px-4">Availability</th>
                <th className="py-3.5 px-4">Sessions & Fee</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {filteredTherapists.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-[#62756D]">
                    No therapists match your current filters.
                  </td>
                </tr>
              ) : (
                filteredTherapists.map((th) => (
                  <tr
                    key={th.id}
                    className="hover:bg-[#FAFDFB] transition-colors group"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <Avatar name={th.name} src={th.avatarUrl} color={th.avatarColor} />
                        <div>
                          <button
                            onClick={() => {
                              setSelectedTherapistId(th.id);
                              setDrawerTab('overview');
                            }}
                            className="font-semibold text-[#172721] hover:text-[#0F766E] text-left cursor-pointer"
                          >
                            {th.name}
                          </button>
                          <p className="text-xs text-[#62756D]">
                            {th.id} • {th.licenseNumber} • {th.experienceYears} yrs
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 max-w-xs">
                      <p className="text-xs font-medium text-[#2A3E36] truncate">
                        {th.qualifications.join(' • ')}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {th.specializations.slice(0, 2).map((sp) => (
                          <span
                            key={sp}
                            className="px-2 py-0.5 rounded-md bg-[#EEF5F1] text-[#0F766E] text-[11px] font-medium"
                          >
                            {sp}
                          </span>
                        ))}
                        {th.specializations.length > 2 && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F2F4F3] text-[#62756D] text-[11px]">
                            +{th.specializations.length - 2}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <StatusBadge status={th.availabilityStatus} />
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-[#62756D]">
                        {th.modes.includes('Video') && <Video className="w-3.5 h-3.5" />}
                        {th.modes.includes('Audio') && <Phone className="w-3.5 h-3.5" />}
                        {th.modes.includes('Chat') && (
                          <MessageSquare className="w-3.5 h-3.5" />
                        )}
                        <span>{th.modes.join('/')}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#172721]">
                        {formatINR(th.sessionFee)}
                        <span className="text-xs font-normal text-[#62756D]"> / session</span>
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[#62756D]">
                        <span>{th.stats.totalSessions} sessions</span>
                        {th.rating > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {th.rating}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <StatusBadge status={th.status} />
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {th.status === 'pending' && (
                          <>
                            <button
                              title="Approve Registration"
                              onClick={() => onApproveTherapist(th.id)}
                              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              title="Reject Registration"
                              onClick={() => onRejectTherapist(th.id)}
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          title="View Availability, Appointments & Reports"
                          onClick={() => {
                            setSelectedTherapistId(th.id);
                            setDrawerTab('overview');
                          }}
                          className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#0F766E] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          title="Edit Therapist"
                          onClick={() => {
                            setEditingTherapist(th);
                            setShowFormModal(true);
                          }}
                          className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#4A5D55] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          title="Delete Therapist"
                          onClick={() => setDeleteTarget(th)}
                          className="p-2 rounded-lg bg-rose-50/70 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Therapist Profile, Availability, Appointments & Reports Drawer */}
      <Drawer
        open={Boolean(selectedTherapist)}
        onClose={() => setSelectedTherapistId(null)}
        title={selectedTherapist?.name || ''}
        subtitle={
          selectedTherapist
            ? `${selectedTherapist.id} • License ${selectedTherapist.licenseNumber} • Joined ${selectedTherapist.joinedDate}`
            : ''
        }
      >
        {selectedTherapist && (
          <div className="space-y-6">
            {/* Header Summary */}
            <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Avatar
                  name={selectedTherapist.name}
                  src={selectedTherapist.avatarUrl}
                  color={selectedTherapist.avatarColor}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={selectedTherapist.status} />
                    <StatusBadge status={selectedTherapist.availabilityStatus} />
                  </div>
                  <p className="text-xs text-[#62756D] mt-1.5">
                    {selectedTherapist.email} • {selectedTherapist.phone}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedTherapist.status === 'pending' && (
                  <>
                    <button
                      onClick={() => onApproveTherapist(selectedTherapist.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => onRejectTherapist(selectedTherapist.id)}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setEditingTherapist(selectedTherapist);
                    setShowFormModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#DCE6E0] text-xs font-semibold text-[#172721] hover:bg-[#EFF4F1] cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Sub-navigation tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F2F6F4] border border-[#E3ECE7]">
              {[
                { id: 'overview', label: 'Credentials & Bio', icon: Award },
                { id: 'availability', label: 'Availability', icon: Clock },
                {
                  id: 'appointments',
                  label: `Appointments (${selectedAppointments.length})`,
                  icon: Calendar,
                },
                { id: 'reports', label: 'Consultation Report', icon: BarChart3 },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setDrawerTab(t.id)}
                    className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

            {drawerTab === 'overview' && (
              <div className="space-y-5">
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
                    Clinical Biography
                  </h5>
                  <p className="text-sm text-[#32463E] leading-relaxed bg-[#FAFDFB] p-4 rounded-xl border border-[#E8EFEA]">
                    {selectedTherapist.bio || 'No biography provided.'}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
                    Qualifications & Certifications
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedTherapist.qualifications.map((q) => (
                      <span
                        key={q}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF4EE] text-[#1F5442] text-xs font-semibold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {q}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2">
                    Specializations
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedTherapist.specializations.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1.5 rounded-xl bg-[#EEEDF8] text-[#454880] text-xs font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[11px] text-[#62756D]">Session Fee</p>
                    <p className="text-base font-bold text-[#172721] mt-0.5">
                      {formatINR(selectedTherapist.sessionFee)}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[11px] text-[#62756D]">Experience</p>
                    <p className="text-base font-bold text-[#172721] mt-0.5">
                      {selectedTherapist.experienceYears} Years
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#E5ECE8]">
                    <p className="text-[11px] text-[#62756D]">Languages</p>
                    <p className="text-sm font-semibold text-[#172721] mt-0.5">
                      {selectedTherapist.languages.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {drawerTab === 'availability' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-xs text-[#62756D]">
                      Weekly consultation hours •{' '}
                      <strong className="text-[#0F766E]">
                        {selectedTherapist.slotIntervalMins || 60}m slots
                      </strong>
                    </p>
                    {(selectedTherapist.blockedDates || []).length > 0 && (
                      <p className="text-[11px] text-rose-600 font-medium">
                        Blocked Dates: {selectedTherapist.blockedDates.join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingTherapist(selectedTherapist);
                        setShowFormModal(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#EAF4EE] hover:bg-[#DCECE3] text-[#1E5441] text-xs font-semibold cursor-pointer"
                    >
                      Edit Hours
                    </button>
                    <select
                      value={selectedTherapist.availabilityStatus}
                      onChange={(e) =>
                        onUpdateTherapist(selectedTherapist.id, {
                          availabilityStatus: e.target.value,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-[#DCE6E0] text-xs font-semibold bg-white"
                    >
                      <option value="Available">Available</option>
                      <option value="In Session">In Session</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </div>
                </div>

                <div className="divide-y divide-[#EEF3F0] border border-[#E5ECE8] rounded-2xl overflow-hidden">
                  {DAYS.map((day) => {
                    const slots = selectedTherapist.weeklyAvailability?.[day] || [];
                    return (
                      <div
                        key={day}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white"
                      >
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E] w-16">
                          {day}
                        </span>
                        {slots.length === 0 ? (
                          <span className="text-xs text-[#899B93] italic">Unavailable</span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {slots.map((slot) => (
                              <span
                                key={slot}
                                className="px-2.5 py-1 rounded-lg bg-[#EFF6F2] text-[#172721] text-xs font-medium border border-[#D4E6DC]"
                              >
                                {slot}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {drawerTab === 'appointments' && (
              <div className="space-y-3">
                {selectedAppointments.length === 0 ? (
                  <p className="text-sm text-[#62756D] py-8 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                    No appointments recorded for this therapist yet.
                  </p>
                ) : (
                  selectedAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-4 rounded-xl border border-[#E5ECE8] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#172721]">
                          {apt.customerName} •{' '}
                          <span className="text-xs font-normal text-[#62756D]">
                            {apt.id}
                          </span>
                        </p>
                        <p className="text-xs text-[#62756D] mt-0.5">
                          {apt.date} at {apt.time} • {apt.mode} • {apt.topic}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                  ))
                )}
              </div>
            )}

            {drawerTab === 'reports' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1]">
                    <p className="text-xs text-[#62756D]">Total Revenue Generated</p>
                    <p className="text-xl font-bold text-[#172721] mt-1">
                      {formatINR(selectedTherapist.stats.revenueGenerated)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1]">
                    <p className="text-xs text-[#62756D]">Completion Rate</p>
                    <p className="text-xl font-bold text-[#0F766E] mt-1">
                      {selectedTherapist.stats.completionRate}%
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#E5ECE8]">
                    <p className="text-xs text-[#62756D]">Completed Sessions</p>
                    <p className="text-lg font-bold text-[#172721] mt-1">
                      {selectedTherapist.stats.completedSessions}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#E5ECE8]">
                    <p className="text-xs text-[#62756D]">Cancelled / Avg Duration</p>
                    <p className="text-lg font-bold text-[#172721] mt-1">
                      {selectedTherapist.stats.cancelledSessions} /{' '}
                      {selectedTherapist.stats.avgDurationMins}m
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5ECE8]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-[#172721]">
                      Session Outcome Ratio
                    </span>
                    <span className="text-[#62756D]">
                      {selectedTherapist.stats.totalSessions} total
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#EFF4F1] overflow-hidden flex">
                    <div
                      className="bg-[#0F766E] h-full"
                      style={{ width: `${selectedTherapist.stats.completionRate}%` }}
                    />
                    <div
                      className="bg-rose-400 h-full"
                      style={{
                        width: `${
                          selectedTherapist.stats.totalSessions > 0
                            ? 100 - selectedTherapist.stats.completionRate
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#62756D] mt-2">
                    <span>● Completed ({selectedTherapist.stats.completedSessions})</span>
                    <span>● Cancelled ({selectedTherapist.stats.cancelledSessions})</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Add / Edit Therapist Modal */}
      <TherapistFormModal
        key={`${activeEditingTherapist?.id || 'new'}-${isModalOpen}`}
        open={isModalOpen}
        onClose={() => {
          setShowFormModal(false);
          if (externalAddOpen && onCloseExternalAdd) onCloseExternalAdd();
        }}
        initialData={activeEditingTherapist}
        onSave={handleSaveForm}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteTherapist(deleteTarget.id);
            if (selectedTherapistId === deleteTarget.id) setSelectedTherapistId(null);
          }
        }}
        title="Remove Therapist Profile"
        message={`Are you sure you want to permanently remove ${deleteTarget?.name} from the platform? Active upcoming bookings will need reassignment.`}
        confirmText="Delete Therapist"
        danger
      />
    </div>
  );
}
