import React, { useMemo, useState } from 'react';
import {
  UserCog,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  ShieldCheck,
  PauseCircle,
  KeyRound,
  Users,
} from 'lucide-react';
import {
  Avatar,
  Modal,
  PasswordInput,
  PhotoUploadField,
  StatCard,
  StatusBadge,
} from '../components/common/UI';

const CRM_ROLES = [
  'Care Coordinator',
  'CRM Care Lead',
  'Appointment Desk',
  'Senior Care Executive',
];

const EMPTY_CRM_USER = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'Care Coordinator',
  department: 'Client Care & Scheduling',
  avatarUrl: '',
  status: 'Active',
};

function CrmStaffFormModal({
  open,
  onClose,
  initialData,
  existingUsers = [],
  onSave,
}) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(() =>
    initialData ? { ...initialData } : EMPTY_CRM_USER
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = form.email.trim().toLowerCase();
    if (!form.name.trim() || !cleanEmail || !form.password.trim()) {
      setErrorMsg('Name, login email, and password are required.');
      return;
    }

    const duplicate = existingUsers.some(
      (u) =>
        u.email.toLowerCase() === cleanEmail && u.id !== initialData?.id
    );
    if (duplicate) {
      setErrorMsg('A CRM staff user with this email already exists.');
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      email: cleanEmail,
      phone: form.phone.trim() || '+91 98000 00000',
      password: form.password.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isEdit ? `Edit CRM Staff — ${initialData.name}` : 'Create CRM Portal User'
      }
      subtitle={
        isEdit
          ? 'Update staff credentials, role, or CRM portal access'
          : 'Staff can sign in at /crm-login or Login modal using these exact credentials'
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        <PhotoUploadField
          label="Staff Profile Photo (Optional)"
          value={form.avatarUrl}
          name={form.name}
          color="#0F766E"
          onChange={(url) => setForm({ ...form, avatarUrl: url })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Staff Full Name *
            </label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Sneha Kulkarni"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Mobile Number
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXX XXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              CRM Login Email *
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="e.g. sneha.crm@becalmio.in"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              CRM Login Password *
            </label>
            <PasswordInput
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              CRM Role
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              {CRM_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] bg-white text-sm"
            >
              <option value="Active">Active (Can Login)</option>
              <option value="Suspended">Suspended (Access Blocked)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1">
            Department / Desk
          </label>
          <input
            type="text"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder="Client Care & Scheduling"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
          />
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
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#0D5F59] text-white cursor-pointer"
          >
            {isEdit ? 'Save Staff Changes' : 'Create CRM User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CrmStaffView({
  crmUsers = [],
  globalSearch = '',
  onAddCrmUser,
  onUpdateCrmUser,
  onDeleteCrmUser,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [revealedIds, setRevealedIds] = useState({});

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    return crmUsers.filter((u) => {
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (!query) return true;
      return [u.name, u.email, u.phone, u.id, u.role, u.department]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [crmUsers, statusFilter, query]);

  const activeCount = crmUsers.filter((u) => u.status === 'Active').length;
  const suspendedCount = crmUsers.filter((u) => u.status === 'Suspended').length;

  const handleSave = (formData) => {
    if (editingUser) {
      onUpdateCrmUser(editingUser.id, formData);
    } else {
      onAddCrmUser(formData);
    }
  };

  const copyCredentials = (user) => {
    const text = `CRM Portal Login: ${window.location.origin}/crm-login\nEmail: ${user.email}\nPassword: ${user.password}`;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    onNotify?.(`Credentials copied for ${user.name} (${user.email})`);
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total CRM Staff"
          value={crmUsers.length}
          subtitle="Coordinator portal accounts"
          icon={UserCog}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Active Portal Access"
          value={activeCount}
          trend="Ready for login"
          subtitle="Can sign in to /crm"
          icon={ShieldCheck}
          accentClass="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          title="Suspended Accounts"
          value={suspendedCount}
          trend={suspendedCount === 0 ? 'All active' : `${suspendedCount} blocked`}
          trendUp={suspendedCount === 0}
          subtitle="Restricted login"
          icon={PauseCircle}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
        <StatCard
          title="CRM Login Endpoint"
          value="/crm-login"
          subtitle="Unified + dedicated CRM entry"
          icon={KeyRound}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Active', 'Suspended'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E7F0EC]'
              }`}
            >
              {st} (
              {st === 'All'
                ? crmUsers.length
                : crmUsers.filter((u) => u.status === st).length}
              )
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#788A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search CRM staff..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create CRM User
          </button>
        </div>
      </div>

      {/* Staff Directory Table */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                <th className="py-3.5 px-5">Staff Member</th>
                <th className="py-3.5 px-4">Role &amp; Department</th>
                <th className="py-3.5 px-4">CRM Login Credentials</th>
                <th className="py-3.5 px-4">Last Activity</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0] text-sm">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-[#62756D]"
                  >
                    <Users className="w-8 h-8 text-[#8BA39B] mx-auto mb-2" />
                    No CRM staff users found. Click &ldquo;Create CRM User&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isRevealed = Boolean(revealedIds[user.id]);
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-[#FAFDFB] transition-colors"
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={user.name}
                            src={user.avatarUrl}
                            color="#0F766E"
                          />
                          <div>
                            <p className="font-semibold text-[#172721]">
                              {user.name}
                            </p>
                            <p className="text-xs text-[#62756D]">
                              {user.id} • {user.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-xs">
                        <span className="inline-flex px-2.5 py-0.5 rounded-md bg-[#E8F3EE] text-[#0F766E] font-semibold">
                          {user.role}
                        </span>
                        <p className="text-[11px] text-[#62756D] mt-1">
                          {user.department}
                        </p>
                      </td>

                      <td className="py-4 px-4 text-xs">
                        <p className="font-semibold text-[#172721]">
                          {user.email}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="font-mono text-[11px] text-[#5E7870] bg-[#F3F7F5] px-2 py-0.5 rounded border border-[#E2ECE8]">
                            {isRevealed ? user.password : '••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({
                                ...prev,
                                [user.id]: !isRevealed,
                              }))
                            }
                            title={isRevealed ? 'Hide password' : 'View password'}
                            className="p-1 rounded hover:bg-[#EFF4F1] text-[#62756D] cursor-pointer"
                          >
                            {isRevealed ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => copyCredentials(user)}
                            title="Copy CRM login email & password"
                            className="p-1 rounded hover:bg-[#EFF4F1] text-[#0F766E] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#62756D]">
                        <p>{user.lastLogin || 'Never logged in'}</p>
                        <p className="text-[11px] mt-0.5">
                          Added: {user.createdAt}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <StatusBadge status={user.status} />
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Edit Staff / Reset Password"
                            onClick={() => {
                              setEditingUser(user);
                              setShowModal(true);
                            }}
                            className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#0F766E] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title={
                              user.status === 'Active'
                                ? 'Suspend Login Access'
                                : 'Activate Login Access'
                            }
                            onClick={() =>
                              onUpdateCrmUser(user.id, {
                                status:
                                  user.status === 'Active'
                                    ? 'Suspended'
                                    : 'Active',
                              })
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                              user.status === 'Active'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {user.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            title="Remove Staff User"
                            onClick={() => onDeleteCrmUser(user.id)}
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* Create / Edit CRM Staff Modal */}
      <CrmStaffFormModal
        key={`${editingUser?.id || 'new-crm-user'}-${showModal}`}
        open={showModal}
        onClose={() => setShowModal(false)}
        initialData={editingUser}
        existingUsers={crmUsers}
        onSave={handleSave}
      />
    </div>
  );
}
