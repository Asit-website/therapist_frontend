import React, { useMemo, useState } from 'react';
import {
  IndianRupee,
  TrendingUp,
  Wallet,
  RefreshCcw,
  Search,
  Plus,
  Receipt,
  CheckCircle2,
  RotateCcw,
  Send,
  CreditCard,
  Landmark,
  Download,
  Package,
  FileBarChart2,
} from 'lucide-react';
import { Modal, StatCard, StatusBadge } from '../components/common/UI';
import { downloadCSV, formatINR } from '../utils/format';

const REFUND_POLICIES = [
  {
    id: 'full_24h',
    label: 'Cancelled >24 hrs prior (100% Full Refund)',
    pct: 1.0,
  },
  {
    id: 'therapist_unavail',
    label: 'Therapist Leave / Platform Issue (100% Full Refund)',
    pct: 1.0,
  },
  {
    id: 'late_12h',
    label: 'Last-minute Cancel <12 hrs (50% Policy Refund)',
    pct: 0.5,
  },
];

export function PaymentsView({
  transactions,
  payouts,
  therapists,
  customers,
  packages,
  globalSearch,
  onAddTransaction,
  onUpdateTransactionStatus,
  onProcessPayout,
}) {
  const [activeSubTab, setActiveSubTab] = useState('transactions');
  const [statusFilter, setStatusFilter] = useState('All');
  const [gatewayFilter, setGatewayFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [invoiceTxn, setInvoiceTxn] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundPolicyId, setRefundPolicyId] = useState('full_24h');
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    customerId: customers[0]?.id || 'CU-2041',
    therapistId: therapists[0]?.id || 'TH-101',
    item: 'Tier 3 — Senior Therapist (3 Sessions)',
    amount: 4299,
    gateway: 'Bank Transfer / NEFT',
    notes: 'Corporate / manual invoice payment',
  });

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (
        gatewayFilter !== 'All' &&
        !t.gateway.toLowerCase().includes(gatewayFilter.toLowerCase())
      ) {
        return false;
      }
      if (query) {
        const hay = [
          t.id,
          t.invoiceNo,
          t.customerName,
          t.therapistName,
          t.item,
          t.paymentRef,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [transactions, statusFilter, gatewayFilter, query]);

  const paidTotal = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((s, t) => s + t.amount, 0);
  const platformCommission = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((s, t) => s + t.platformFee, 0);
  const duePayoutsTotal = payouts
    .filter((p) => p.status === 'Due' || p.status === 'Processing')
    .reduce((s, p) => s + p.netPayable, 0);
  const refundedTotal = transactions
    .filter((t) => t.status === 'Refunded')
    .reduce((s, t) => s + t.amount, 0);

  // Package-wise transaction aggregation
  const packageWiseStats = useMemo(() => {
    const pkgList = (packages || []).map((pkg) => {
      const matched = transactions.filter((t) =>
        t.item.toLowerCase().includes(pkg.name.toLowerCase())
      );
      const paidAmt = matched
        .filter((m) => m.status === 'Paid')
        .reduce((s, m) => s + m.amount, 0);
      const pendingAmt = matched
        .filter((m) => m.status === 'Pending Settlement')
        .reduce((s, m) => s + m.amount, 0);
      return {
        id: pkg.id,
        name: pkg.name,
        price: pkg.price,
        totalTxns: matched.length,
        paidCount: matched.filter((m) => m.status === 'Paid').length,
        pendingCount: matched.filter((m) => m.status === 'Pending Settlement')
          .length,
        refundedCount: matched.filter((m) => m.status === 'Refunded').length,
        collectedAmount: paidAmt,
        pendingAmount: pendingAmt,
      };
    });

    const singleTxns = transactions.filter(
      (t) =>
        !(packages || []).some((p) =>
          t.item.toLowerCase().includes(p.name.toLowerCase())
        )
    );
    pkgList.push({
      id: 'SINGLE',
      name: 'Single Consultations & Others',
      price: 1600,
      totalTxns: singleTxns.length,
      paidCount: singleTxns.filter((m) => m.status === 'Paid').length,
      pendingCount: singleTxns.filter((m) => m.status === 'Pending Settlement')
        .length,
      refundedCount: singleTxns.filter((m) => m.status === 'Refunded').length,
      collectedAmount: singleTxns
        .filter((m) => m.status === 'Paid')
        .reduce((s, m) => s + m.amount, 0),
      pendingAmount: 0,
    });
    return pkgList;
  }, [packages, transactions]);

  const handleDownloadTransactionsCSV = () => {
    downloadCSV(
      `serenecare-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Transaction ID',
        'Invoice No',
        'Customer',
        'Therapist',
        'Item / Package',
        'Amount (INR)',
        'Platform Fee (INR)',
        'Gateway',
        'Payment Ref',
        'Status',
        'Date',
        'Notes',
      ],
      filteredTransactions.map((t) => [
        t.id,
        t.invoiceNo,
        t.customerName,
        t.therapistName,
        t.item,
        t.amount,
        t.platformFee,
        t.gateway,
        t.paymentRef,
        t.status,
        t.date,
        t.notes || '',
      ])
    );
  };

  const handleDownloadRevenueReportCSV = () => {
    downloadCSV(
      `serenecare-package-revenue-report-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`,
      [
        'Package / Category',
        'Total Transactions',
        'Successful',
        'Pending',
        'Refunded',
        'Collected Revenue (INR)',
        'Pending Settlement (INR)',
      ],
      packageWiseStats.map((r) => [
        r.name,
        r.totalTxns,
        r.paidCount,
        r.pendingCount,
        r.refundedCount,
        r.collectedAmount,
        r.pendingAmount,
      ])
    );
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === manualForm.customerId);
    const therapist = therapists.find((t) => t.id === manualForm.therapistId);
    const amount = Number(manualForm.amount) || 1500;
    onAddTransaction({
      customerId: customer?.id || 'CU-2041',
      customerName: customer?.name || 'Walk-in Client',
      therapistId: therapist?.id || 'TH-101',
      therapistName: therapist?.name || 'Dr. Ananya Sharma',
      item: manualForm.item,
      amount,
      platformFee: Math.round(amount * 0.15),
      gateway: manualForm.gateway,
      notes: manualForm.notes,
    });
    setManualModalOpen(false);
  };

  const selectedPolicy =
    REFUND_POLICIES.find((p) => p.id === refundPolicyId) || REFUND_POLICIES[0];

  const handleConfirmRefund = (e) => {
    e.preventDefault();
    if (!refundTarget) return;
    const refundAmount = Math.round(refundTarget.amount * selectedPolicy.pct);
    onUpdateTransactionStatus(refundTarget.id, 'Refunded', {
      amount: refundAmount,
      platformFee: 0,
      gateway: 'Razorpay Refund',
      notes: `${selectedPolicy.label} — Refunded ${formatINR(refundAmount)}`,
    });
    setRefundTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="December Collections"
          value={formatINR(paidTotal + 313200)}
          trend="+18.4%"
          subtitle="successful customer payments"
          icon={IndianRupee}
          accentClass="bg-[#E8F3EE] text-[#0F766E]"
        />
        <StatCard
          title="Platform Commission (15%)"
          value={formatINR(platformCommission + 46980)}
          subtitle="net admin margin"
          icon={TrendingUp}
          accentClass="bg-[#EEF0FA] text-[#5B5F97]"
        />
        <StatCard
          title="Therapist Payouts Pending"
          value={formatINR(duePayoutsTotal)}
          trend={`${payouts.filter((p) => p.status !== 'Settled').length} cycles`}
          subtitle="ready for release"
          icon={Wallet}
          accentClass="bg-[#EAF4FA] text-[#2E6F95]"
          onClick={() => setActiveSubTab('payouts')}
        />
        <StatCard
          title="Refunds Issued"
          value={formatINR(refundedTotal)}
          trend={`${transactions.filter((t) => t.status === 'Refunded').length} txn`}
          trendUp={false}
          subtitle="processed per policy"
          icon={RefreshCcw}
          accentClass="bg-[#FDF2EC] text-[#C86442]"
        />
      </div>

      {/* Sub-navigation + Export & Record Actions */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: 'transactions',
              label: `Customer Payments (${transactions.length})`,
              icon: CreditCard,
            },
            {
              id: 'packageTxns',
              label: 'Package-wise Transactions',
              icon: Package,
            },
            {
              id: 'payouts',
              label: `Therapist Payouts (${
                payouts.filter((p) => p.status !== 'Settled').length
              } due)`,
              icon: Landmark,
            },
            {
              id: 'reports',
              label: 'Payment & Revenue Reports',
              icon: FileBarChart2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeSubTab === tab.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadTransactionsCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#F3F7F5] text-[#172721] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
          <button
            onClick={() => setManualModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Record Payment
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: Customer Payments & Transaction Status Ledger */}
      {activeSubTab === 'transactions' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
          <div className="px-5 py-4 border-b border-[#E5ECE8] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Paid', 'Pending Settlement', 'Failed', 'Refunded'].map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F3F7F5] text-[#4A5D55] hover:bg-[#E5EEE9]'
                    }`}
                  >
                    {st === 'Paid' ? 'Successful (Paid)' : st}
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={gatewayFilter}
                onChange={(e) => setGatewayFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#DCE6E0] text-xs bg-white"
              >
                <option value="All">All Gateways</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Transfer">Bank Transfer</option>
              </select>

              <div className="relative w-60">
                <Search className="w-4 h-4 text-[#73877F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search TXN, invoice, client..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE6E0] text-xs focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                  <th className="py-3.5 px-5">TXN & Invoice</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Therapist & Item</th>
                  <th className="py-3.5 px-4">Amount & Fee</th>
                  <th className="py-3.5 px-4">Gateway & Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-[#62756D]">
                      No transactions match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-[#FAFDFB]">
                      <td className="py-4 px-5">
                        <p className="font-mono text-xs font-bold text-[#172721]">
                          {txn.id}
                        </p>
                        <p className="text-[11px] text-[#62756D] mt-0.5">
                          {txn.invoiceNo}
                        </p>
                      </td>
                      <td className="py-4 px-4 font-medium text-[#172721]">
                        {txn.customerName}
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-xs font-semibold text-[#172721]">
                          {txn.item}
                        </p>
                        <p className="text-[11px] text-[#62756D] mt-0.5">
                          {txn.therapistName}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-[#172721]">
                          {formatINR(txn.amount)}
                        </p>
                        <p className="text-[11px] text-[#62756D]">
                          Fee: {formatINR(txn.platformFee)}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-xs font-medium text-[#172721]">
                          {txn.gateway}
                        </p>
                        <p className="text-[11px] text-[#62756D]">{txn.date}</p>
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={txn.status} />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            title="View Invoice Receipt"
                            onClick={() => setInvoiceTxn(txn)}
                            className="p-2 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[#0F766E] cursor-pointer"
                          >
                            <Receipt className="w-4 h-4" />
                          </button>
                          {txn.status === 'Pending Settlement' && (
                            <button
                              title="Mark Settled / Paid"
                              onClick={() =>
                                onUpdateTransactionStatus(txn.id, 'Paid')
                              }
                              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {txn.status === 'Paid' && (
                            <button
                              title="Manage Policy Refund"
                              onClick={() => {
                                setRefundTarget(txn);
                                setRefundPolicyId('full_24h');
                              }}
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Package-wise Transactions */}
      {activeSubTab === 'packageTxns' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
          <div className="px-5 py-4 border-b border-[#E5ECE8] flex items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-[#172721]">
                Package-wise Transaction Tracking
              </h4>
              <p className="text-xs text-[#62756D]">
                Monitor payment volume, pending settlements and refunds grouped by package
              </p>
            </div>
            <button
              onClick={handleDownloadRevenueReportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3F7F5] hover:bg-[#E4EEE9] text-xs font-semibold text-[#172721] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export Package Report
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                  <th className="py-3.5 px-5">Package / Plan</th>
                  <th className="py-3.5 px-4">Transactions</th>
                  <th className="py-3.5 px-4">Successful</th>
                  <th className="py-3.5 px-4">Pending</th>
                  <th className="py-3.5 px-4">Refunded</th>
                  <th className="py-3.5 px-5 text-right">Collected Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {packageWiseStats.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAFDFB]">
                    <td className="py-4 px-5 font-semibold text-[#172721]">
                      {row.name}
                    </td>
                    <td className="py-4 px-4">{row.totalTxns}</td>
                    <td className="py-4 px-4 text-emerald-700 font-semibold">
                      {row.paidCount}
                    </td>
                    <td className="py-4 px-4 text-amber-700 font-semibold">
                      {row.pendingCount}
                    </td>
                    <td className="py-4 px-4 text-rose-600 font-semibold">
                      {row.refundedCount}
                    </td>
                    <td className="py-4 px-5 text-right font-bold text-[#0F766E]">
                      {formatINR(row.collectedAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Therapist Payouts */}
      {activeSubTab === 'payouts' && (
        <div className="bg-white rounded-2xl border border-[#E5ECE8] overflow-hidden shadow-[0_1px_3px_rgba(23,39,33,0.03)]">
          <div className="px-5 py-4 border-b border-[#E5ECE8]">
            <h4 className="text-base font-bold text-[#172721]">
              Therapist Payout Cycles
            </h4>
            <p className="text-xs text-[#62756D]">
              Bi-monthly clinician settlements after 15% platform service fee
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E5ECE8] text-[11px] font-semibold uppercase tracking-wider text-[#62756D]">
                  <th className="py-3.5 px-5">Payout ID & Cycle</th>
                  <th className="py-3.5 px-4">Therapist</th>
                  <th className="py-3.5 px-4">Sessions & Gross</th>
                  <th className="py-3.5 px-4">Platform Fee (15%)</th>
                  <th className="py-3.5 px-4">Net Payable</th>
                  <th className="py-3.5 px-4">Account</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F0] text-sm">
                {payouts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFDFB]">
                    <td className="py-4 px-5">
                      <p className="font-mono text-xs font-bold text-[#172721]">
                        {p.id}
                      </p>
                      <p className="text-[11px] text-[#62756D] mt-0.5">{p.cycle}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#172721]">
                        {p.therapistName}
                      </p>
                      <p className="text-[11px] text-[#62756D]">{p.licenseNumber}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[#172721]">
                        {formatINR(p.grossAmount)}
                      </p>
                      <p className="text-[11px] text-[#62756D]">
                        {p.sessionsCount} completed sessions
                      </p>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#62756D]">
                      -{formatINR(p.platformFee)}
                    </td>
                    <td className="py-4 px-4 font-bold text-[#0F766E]">
                      {formatINR(p.netPayable)}
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-xs font-medium text-[#172721]">
                        {p.payoutMethod}
                      </p>
                      <p className="text-[11px] text-[#62756D]">{p.accountMasked}</p>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-4 px-5 text-right">
                      {p.status === 'Due' && (
                        <button
                          onClick={() => onProcessPayout(p.id, 'Settled')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#235444] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" /> Release Payout
                        </button>
                      )}
                      {p.status === 'Processing' && (
                        <button
                          onClick={() => onProcessPayout(p.id, 'Settled')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Settled
                        </button>
                      )}
                      {p.status === 'Settled' && (
                        <span className="text-xs text-[#62756D]">
                          Paid {p.settledDate}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Generate Payment & Revenue Reports */}
      {activeSubTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-[#172721]">
                Payment Mode & Revenue Report
              </h4>
              <button
                onClick={handleDownloadTransactionsCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F3EE] text-[#0F766E] text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>
            {[
              {
                label: 'Razorpay UPI',
                count: transactions.filter((t) => t.gateway.includes('UPI')).length,
                amount: transactions
                  .filter((t) => t.gateway.includes('UPI') && t.status === 'Paid')
                  .reduce((s, t) => s + t.amount, 0),
                color: '#0F766E',
              },
              {
                label: 'Cards (Visa / Mastercard)',
                count: transactions.filter((t) => t.gateway.includes('Card')).length,
                amount: transactions
                  .filter((t) => t.gateway.includes('Card') && t.status === 'Paid')
                  .reduce((s, t) => s + t.amount, 0),
                color: '#5B5F97',
              },
              {
                label: 'NetBanking & Bank Transfer',
                count: transactions.filter(
                  (t) =>
                    t.gateway.includes('NetBanking') || t.gateway.includes('Transfer')
                ).length,
                amount: transactions
                  .filter(
                    (t) =>
                      (t.gateway.includes('NetBanking') ||
                        t.gateway.includes('Transfer')) &&
                      t.status === 'Paid'
                  )
                  .reduce((s, t) => s + t.amount, 0),
                color: '#C88A2E',
              },
            ].map((row) => (
              <div
                key={row.label}
                className="p-4 rounded-xl bg-[#FAFDFB] border border-[#E5ECE8] flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#172721]">{row.label}</p>
                  <p className="text-xs text-[#62756D]">{row.count} transactions</p>
                </div>
                <p className="text-base font-bold" style={{ color: row.color }}>
                  {formatINR(row.amount)}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 space-y-4">
            <h4 className="text-base font-bold text-[#172721]">
              Refunds & Failed Attempts
            </h4>
            <div className="space-y-3">
              {transactions
                .filter((t) => t.status === 'Refunded' || t.status === 'Failed')
                .map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl border border-[#E5ECE8] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#172721]">
                        {t.customerName} • {t.id}
                      </p>
                      <p className="text-xs text-[#62756D] mt-0.5">
                        {t.item} — {t.notes}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={t.status} />
                      <p className="text-xs font-bold text-[#172721] mt-1">
                        {formatINR(t.amount)}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Invoice / Receipt Modal */}
      <Modal
        open={Boolean(invoiceTxn)}
        onClose={() => setInvoiceTxn(null)}
        title={`Payment Receipt — ${invoiceTxn?.invoiceNo || ''}`}
        subtitle={`Transaction ${invoiceTxn?.id || ''} • ${invoiceTxn?.date || ''}`}
        maxWidth="max-w-lg"
      >
        {invoiceTxn && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F5F9F7] border border-[#DCE8E1] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#62756D]">Billed To</p>
                <p className="text-sm font-bold text-[#172721]">
                  {invoiceTxn.customerName}
                </p>
                <p className="text-xs text-[#62756D] mt-0.5">
                  Clinician: {invoiceTxn.therapistName}
                </p>
              </div>
              <StatusBadge status={invoiceTxn.status} />
            </div>

            <div className="border border-[#E5ECE8] rounded-xl divide-y divide-[#EEF3F0] text-xs">
              <div className="p-3.5 flex justify-between">
                <span className="text-[#62756D]">Consultation / Package</span>
                <span className="font-semibold text-[#172721]">{invoiceTxn.item}</span>
              </div>
              <div className="p-3.5 flex justify-between">
                <span className="text-[#62756D]">Gateway Reference</span>
                <span className="font-mono text-[#172721]">
                  {invoiceTxn.paymentRef || invoiceTxn.gateway}
                </span>
              </div>
              <div className="p-3.5 flex justify-between">
                <span className="text-[#62756D]">Platform Fee (15%)</span>
                <span className="text-[#172721]">
                  {formatINR(invoiceTxn.platformFee)}
                </span>
              </div>
              <div className="p-3.5 flex justify-between">
                <span className="text-[#62756D]">Clinician Share (85%)</span>
                <span className="text-[#172721]">
                  {formatINR(Math.max(0, invoiceTxn.amount - invoiceTxn.platformFee))}
                </span>
              </div>
              <div className="p-3.5 flex justify-between bg-[#FAFCFB] font-bold text-sm">
                <span>Total Paid</span>
                <span className="text-[#0F766E]">{formatINR(invoiceTxn.amount)}</span>
              </div>
            </div>

            {invoiceTxn.notes && (
              <p className="text-xs text-[#62756D]">Note: {invoiceTxn.notes}</p>
            )}
          </div>
        )}
      </Modal>

      {/* Record Manual Payment Modal */}
      <Modal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        title="Record Manual Payment"
        subtitle="Log corporate EAP, NEFT, or admin-assisted package payment"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Customer
            </label>
            <select
              value={manualForm.customerId}
              onChange={(e) =>
                setManualForm({ ...manualForm, customerId: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Therapist
            </label>
            <select
              value={manualForm.therapistId}
              onChange={(e) =>
                setManualForm({ ...manualForm, therapistId: e.target.value })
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Item / Package
              </label>
              <input
                required
                type="text"
                value={manualForm.item}
                onChange={(e) => setManualForm({ ...manualForm, item: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-1">
                Amount (INR)
              </label>
              <input
                required
                type="number"
                min="100"
                value={manualForm.amount}
                onChange={(e) =>
                  setManualForm({ ...manualForm, amount: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Payment Mode
            </label>
            <select
              value={manualForm.gateway}
              onChange={(e) => setManualForm({ ...manualForm, gateway: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm bg-white"
            >
              <option value="Bank Transfer / NEFT">Bank Transfer / NEFT</option>
              <option value="Razorpay UPI">Razorpay UPI</option>
              <option value="Corporate EAP Billing">Corporate EAP Billing</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C5048] mb-1">
              Notes / Reference
            </label>
            <input
              type="text"
              value={manualForm.notes}
              onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#EBF0ED]">
            <button
              type="button"
              onClick={() => setManualModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#0F766E] text-white cursor-pointer"
            >
              Save Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Policy-Based Refund Modal */}
      <Modal
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        title={`Process Refund — ${refundTarget?.id || ''}`}
        subtitle={`${refundTarget?.customerName || ''} • Original Paid: ${
          refundTarget ? formatINR(refundTarget.amount) : ''
        }`}
        maxWidth="max-w-md"
      >
        {refundTarget && (
          <form onSubmit={handleConfirmRefund} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C5048] mb-2">
                Select Applicable Refund Policy
              </label>
              <div className="space-y-2">
                {REFUND_POLICIES.map((pol) => (
                  <label
                    key={pol.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                      refundPolicyId === pol.id
                        ? 'border-[#0F766E] bg-[#F3F8F5]'
                        : 'border-[#DCE6E0]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="refundPolicy"
                      checked={refundPolicyId === pol.id}
                      onChange={() => setRefundPolicyId(pol.id)}
                      className="mt-0.5 accent-[#0F766E]"
                    />
                    <span className="font-medium text-[#172721]">{pol.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFDFB] border border-[#E5ECE8] flex items-center justify-between text-sm">
              <span className="text-[#62756D]">Calculated Refund Amount</span>
              <span className="font-bold text-rose-600">
                {formatINR(Math.round(refundTarget.amount * selectedPolicy.pct))}
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#EBF0ED]">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-[#F2F6F4] text-[#4A5D55] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Confirm Refund
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
