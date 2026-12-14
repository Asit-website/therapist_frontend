import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Sparkles,
  CalendarDays,
  Layers,
  Package,
  Users,
  IndianRupee,
  BarChart3,
  LayoutGrid,
  Table2,
  Power,
  Search,
} from 'lucide-react';
import {
  ConfirmDialog,
  Drawer,
  Modal,
  StatCard,
  StatusBadge,
} from '../components/common/UI';
import { formatINR } from '../utils/format';

const EMPTY_PACKAGE_FORM = {
  name: '',
  category: 'Tier 1 — Associate Psychologist',
  tierId: 'T1',
  baseSessionFee: 699,
  tagline: '',
  description: '',
  sessionsCount: 3,
  validityDays: 30,
  price: 1899,
  originalPrice: 2097,
  modes: ['Video', 'Audio', 'Chat'],
  status: 'Active',
  popular: false,
};

export function PackagesView({
  packages,
  appointments,
  customers,
  globalSearch,
  onAddPackage,
  onUpdatePackage,
  onDeletePackage,
}) {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'sales'
  const [statusFilter, setStatusFilter] = useState('All');
  const [tierFilter, setTierFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [form, setForm] = useState(EMPTY_PACKAGE_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedPkgId, setSelectedPkgId] = useState(null);

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      if (statusFilter !== 'All' && pkg.status !== statusFilter) return false;
      if (tierFilter !== 'All' && pkg.tierId !== tierFilter) return false;
      if (query) {
        const hay = [pkg.name, pkg.category, pkg.tagline, pkg.description, pkg.id]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [packages, statusFilter, tierFilter, query]);

  const totalSales = packages.reduce((s, p) => s + p.salesCount, 0);
  const activeSubs = packages.reduce((s, p) => s + p.activeSubscribers, 0);
  const totalPkgRevenue = packages.reduce((s, p) => s + p.salesCount * p.price, 0);
  const activeCount = packages.filter((p) => p.status === 'Active').length;

  const openCreate = () => {
    setEditingPkg(null);
    setForm(EMPTY_PACKAGE_FORM);
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingPkg(pkg);
    setForm({
      ...EMPTY_PACKAGE_FORM,
      ...pkg,
    });
    setModalOpen(true);
  };

  const toggleMode = (mode) => {
    setForm((prev) => {
      const exists = prev.modes.includes(mode);
      if (exists && prev.modes.length === 1) return prev;
      return {
        ...prev,
        modes: exists
          ? prev.modes.filter((m) => m !== mode)
          : [...prev.modes, mode],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      ...form,
      sessionsCount: Math.max(1, Number(form.sessionsCount) || 1),
      validityDays: Math.max(1, Number(form.validityDays) || 30),
      price: Math.max(100, Number(form.price) || 1000),
      originalPrice: Math.max(100, Number(form.originalPrice) || Number(form.price) || 1000),
    };
    if (editingPkg) {
      onUpdatePackage(editingPkg.id, payload);
    } else {
      onAddPackage(payload);
    }
    setModalOpen(false);
  };

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || null;

  const selectedPkgBookings = useMemo(() => {
    if (!selectedPkg || !appointments) return [];
    const key = selectedPkg.name.toLowerCase();
    return appointments.filter((a) =>
      (a.packageUsed || '').toLowerCase().includes(key)
    );
  }, [selectedPkg, appointments]);

  const selectedPkgSubscribers = useMemo(() => {
    if (!selectedPkg || !customers) return [];
    const key = selectedPkg.name.toLowerCase();
    return customers.filter((c) =>
      (c.purchasedPackages || []).some((pp) =>
        pp.packageName.toLowerCase().includes(key)
      )
    );
  }, [selectedPkg, customers]);

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Consultation Packages"
          value={packages.length}
          trend={`${activeCount} active`}
          subtitle={`${packages.length - activeCount} inactive`}
          icon={Package}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Total Package Sales"
          value={totalSales.toLocaleString('en-IN')}
          subtitle="cumulative bundles sold"
          icon={CheckCircle2}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Active Subscribers"
          value={activeSubs}
          subtitle="clients with active credits"
          icon={Users}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
        />
        <StatCard
          title="Package Gross Revenue"
          value={formatINR(totalPkgRevenue)}
          subtitle="lifetime package value"
          icon={IndianRupee}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Controls Bar */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Active', 'Inactive'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                }`}
              >
                {st}
              </button>
            ))}

            <div className="h-5 w-px bg-[#E3ECE7] mx-1 hidden sm:block" />

            <div className="inline-flex p-1 rounded-xl bg-[#F2F6F4] border border-[#E2EAE5]">
              <button
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#172721] shadow-xs'
                    : 'text-[#62756D]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Package Cards
              </button>
              <button
                onClick={() => setViewMode('sales')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'sales'
                    ? 'bg-white text-[#172721] shadow-xs'
                    : 'text-[#62756D]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" /> Sales &amp; Bookings
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search package name..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs sm:text-sm focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Package
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EFF4F1]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E7471] mr-1">
            Therapist Tier:
          </span>
          {[
            { id: 'All', label: 'All Tiers (12)' },
            { id: 'T1', label: 'Tier 1 • ₹699 (1–2y)' },
            { id: 'T2', label: 'Tier 2 • ₹999 (2–4y)' },
            { id: 'T3', label: 'Tier 3 • ₹1,599 (4–5y)' },
            { id: 'T4', label: 'Tier 4 • ₹1,999 (5+y)' },
          ].map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTierFilter(tf.id)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                tierFilter === tf.id
                  ? 'bg-[#E6F4F1] text-[#0F766E] border border-[#B8DED6]'
                  : 'bg-[#F8FAF9] text-[#5E7471] border border-transparent hover:bg-[#EFF5F3]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: Package Cards Grid */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPackages.map((pkg) => {
            const discount =
              pkg.originalPrice > pkg.price
                ? Math.round(
                    ((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100
                  )
                : 0;
            const perSession = Math.round(pkg.price / pkg.sessionsCount);
            return (
              <div
                key={pkg.id}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                  pkg.status === 'Inactive' ? 'opacity-75 bg-[#FAFBFA]' : ''
                } ${
                  pkg.popular
                    ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20 shadow-md'
                    : 'border-[#E5ECE8]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge status={pkg.status} />
                    {pkg.popular ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-[#0F766E] text-[11px] font-semibold">
                        <Sparkles className="w-3 h-3" /> Popular
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#62756D] bg-[#F3F7F5] px-2 py-0.5 rounded-full">
                        {pkg.category || 'Individual'}
                      </span>
                    )}
                  </div>

                  <h4 className="text-lg font-bold text-[#172721] mt-3">
                    {pkg.name}
                  </h4>
                  <p className="text-xs font-medium text-[#0F766E] mt-0.5">
                    {pkg.tagline}
                  </p>
                  {pkg.description && (
                    <p className="text-xs text-[#62756D] mt-2 leading-relaxed line-clamp-2">
                      {pkg.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-[#172721]">
                      {formatINR(pkg.price)}
                    </span>
                    {pkg.originalPrice > pkg.price && (
                      <span className="text-xs text-[#899B93] line-through">
                        {formatINR(pkg.originalPrice)}
                      </span>
                    )}
                    {discount > 0 && (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        {discount}% off
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#62756D] mt-0.5">
                    {formatINR(perSession)} per session • {pkg.modes?.join(' / ')}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#EFF3F0] space-y-2 text-xs text-[#3D524A]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#0F766E]" /> Sessions
                      </span>
                      <span className="font-semibold">
                        {pkg.sessionsCount}{' '}
                        {pkg.sessionsCount === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-[#0F766E]" /> Validity
                      </span>
                      <span className="font-semibold">{pkg.validityDays} days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-[#0F766E]" /> Sales & Active
                      </span>
                      <span className="font-semibold">
                        {pkg.salesCount} sold ({pkg.activeSubscribers} active)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFF3F0] space-y-2">
                  <button
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAF4EE] hover:bg-[#DCECE3] text-[#1E5441] text-xs font-semibold cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5" /> View Sales & Bookings
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(pkg)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#172721] text-xs font-semibold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      title={
                        pkg.status === 'Active'
                          ? 'Deactivate Package'
                          : 'Activate Package'
                      }
                      onClick={() =>
                        onUpdatePackage(pkg.id, {
                          status: pkg.status === 'Active' ? 'Inactive' : 'Active',
                        })
                      }
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                        pkg.status === 'Active'
                          ? 'border-[#DCE6E0] text-[#4A5D55] hover:bg-[#F6F8F6]'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {pkg.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      title="Delete Package"
                      onClick={() => setDeleteTarget(pkg)}
                      className="p-2 rounded-xl bg-rose-50/70 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: Package-wise Bookings & Sales Table */}
      {viewMode === 'sales' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
          <div className="px-5 py-4 border-b border-[#E5ECE8]">
            <h4 className="text-base font-bold text-[#172721]">
              Package-wise Bookings & Sales Performance
            </h4>
            <p className="text-xs text-[#62756D]">
              Track revenue share, active subscribers, validity and session bookings per package
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                  <th className="py-3.5 px-5">Package</th>
                  <th className="py-3.5 px-4">Sessions & Validity</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Total Sales</th>
                  <th className="py-3.5 px-4">Gross Revenue</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {filteredPackages.map((pkg) => {
                  const sharePct =
                    totalSales > 0
                      ? Math.round((pkg.salesCount / totalSales) * 100)
                      : 0;
                  return (
                    <tr key={pkg.id} className="hover:bg-[#FAFDFB]">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#172721]">{pkg.name}</p>
                        <p className="text-xs text-[#62756D]">
                          {pkg.id} • {pkg.category || 'Individual'}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs">
                        <p className="font-semibold text-[#172721]">
                          {pkg.sessionsCount} sessions
                        </p>
                        <p className="text-[#62756D]">{pkg.validityDays} days valid</p>
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#172721]">
                        {formatINR(pkg.price)}
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-xs font-semibold text-[#172721]">
                          {pkg.salesCount} sold ({sharePct}%)
                        </p>
                        <p className="text-[11px] text-[#0F766E]">
                          {pkg.activeSubscribers} active subscribers
                        </p>
                      </td>
                      <td className="py-4 px-4 font-bold text-[#0F766E]">
                        {formatINR(pkg.salesCount * pkg.price)}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={pkg.status} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#EAF4EE] text-[#1E5441] text-xs font-semibold cursor-pointer"
                          >
                            Bookings
                          </button>
                          <button
                            onClick={() => openEdit(pkg)}
                            className="p-2 rounded-lg bg-[#F3F7F5] text-[#4A5D55] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Package-wise Sales & Bookings Drawer */}
      <Drawer
        open={Boolean(selectedPkg)}
        onClose={() => setSelectedPkgId(null)}
        title={selectedPkg ? `${selectedPkg.name} — Sales & Bookings` : ''}
        subtitle={
          selectedPkg
            ? `${selectedPkg.id} • ${selectedPkg.sessionsCount} Sessions • ${selectedPkg.validityDays} Days Validity`
            : ''
        }
      >
        {selectedPkg && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1]">
                <p className="text-xs text-[#62756D]">Total Sold</p>
                <p className="text-xl font-bold text-[#172721] mt-1">
                  {selectedPkg.salesCount}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1]">
                <p className="text-xs text-[#62756D]">Active Plans</p>
                <p className="text-xl font-bold text-[#0F766E] mt-1">
                  {selectedPkg.activeSubscribers}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F9F7] border border-[#DCE8E1]">
                <p className="text-xs text-[#62756D]">Gross Revenue</p>
                <p className="text-lg font-bold text-[#172721] mt-1">
                  {formatINR(selectedPkg.salesCount * selectedPkg.price)}
                </p>
              </div>
            </div>

            {/* Subscribed Customers */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2.5">
                Customers Holding This Package ({selectedPkgSubscribers.length})
              </h5>
              {selectedPkgSubscribers.length === 0 ? (
                <p className="text-xs text-[#62756D] py-6 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                  No customers currently mapped to this package in sample view.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedPkgSubscribers.map((c) => {
                    const matched = c.purchasedPackages.find((pp) =>
                      pp.packageName
                        .toLowerCase()
                        .includes(selectedPkg.name.toLowerCase())
                    );
                    return (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl border border-[#E5ECE8] flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#172721]">
                            {c.name} ({c.id})
                          </p>
                          <p className="text-xs text-[#62756D]">
                            Purchased: {matched?.purchaseDate} • Expires:{' '}
                            {matched?.expiryDate}
                          </p>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={matched?.status || 'Active'} />
                          <p className="text-xs font-semibold text-[#0F766E] mt-1">
                            {matched
                              ? `${matched.usedSessions}/${matched.totalSessions} used`
                              : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Package-wise Bookings */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-[#62756D] mb-2.5">
                Session Bookings Under This Package ({selectedPkgBookings.length})
              </h5>
              {selectedPkgBookings.length === 0 ? (
                <p className="text-xs text-[#62756D] py-6 text-center border border-dashed border-[#DCE6E0] rounded-xl">
                  No session bookings recorded under this package yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedPkgBookings.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-3.5 rounded-xl border border-[#E5ECE8] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#172721]">
                          {apt.customerName} → {apt.therapistName}
                        </p>
                        <p className="text-xs text-[#62756D]">
                          {apt.date} • {apt.time} • {apt.mode} • {apt.packageUsed}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Create / Edit Package Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingPkg
            ? `Edit Package — ${editingPkg.name}`
            : 'Create Consultation Package'
        }
        subtitle="Define package name, description, session count, pricing & validity"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Package Name *
              </label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Mindful Reset"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
              >
                <option value="Individual">Individual</option>
                <option value="Clinical Care">Clinical Care</option>
                <option value="Couples & Family">Couples & Family</option>
                <option value="Youth & Adolescent">Youth & Adolescent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Short Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="Weekly therapy rhythm for steady progress"
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Package Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What is included in this therapy package..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Sessions
              </label>
              <input
                type="number"
                min="1"
                value={form.sessionsCount}
                onChange={(e) =>
                  setForm({ ...form, sessionsCount: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Validity (Days)
              </label>
              <input
                type="number"
                min="1"
                value={form.validityDays}
                onChange={(e) =>
                  setForm({ ...form, validityDays: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Selling Price (₹)
              </label>
              <input
                type="number"
                min="100"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                MRP (₹)
              </label>
              <input
                type="number"
                min="100"
                value={form.originalPrice}
                onChange={(e) =>
                  setForm({ ...form, originalPrice: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
                Allowed Consultation Modes
              </label>
              <div className="flex gap-2">
                {['Video', 'Audio', 'Chat'].map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => toggleMode(m)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      form.modes.includes(m)
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#4A5D55] border-[#DCE6E0]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="px-3 py-1.5 rounded-lg border border-[#DCE6E0] text-xs font-semibold bg-white"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172721] cursor-pointer">
            <input
              type="checkbox"
              checked={form.popular}
              onChange={(e) => setForm({ ...form, popular: e.target.checked })}
              className="rounded accent-[#0F766E]"
            />
            Highlight as "Most Popular" plan
          </label>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] text-white cursor-pointer"
            >
              {editingPkg ? 'Save Package Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeletePackage(deleteTarget.id);
            if (selectedPkgId === deleteTarget.id) setSelectedPkgId(null);
          }
        }}
        title="Delete Consultation Package"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Existing active subscribers will keep their remaining credits, but new purchases will be disabled.`}
        confirmText="Delete Package"
        danger
      />
    </div>
  );
}
