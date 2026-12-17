import React, { useState } from 'react';
import { PlusCircle, MinusCircle } from 'lucide-react';
import { Modal } from './UI';

const CREDIT_PRESET_REASONS = [
  'Complimentary goodwill session',
  'Reschedule / technical issue compensation',
  'Promotional referral bonus',
];

const DEBIT_PRESET_REASONS = [
  'Offline / manual session used',
  'No-show deduction per clinic policy',
  'Correction for duplicate credit',
];

export function SessionCreditDebitModal({
  open,
  onClose,
  customer,
  currentRemaining = 0,
  initialType = 'credit',
  onSubmit,
}) {
  const [mode, setMode] = useState(initialType);
  const [sessions, setSessions] = useState(1);
  const [reason, setReason] = useState('');

  if (!customer) return null;

  const isCredit = mode === 'credit';
  const maxDebit = Math.max(0, currentRemaining);
  const parsedCount = Math.max(1, Math.floor(Number(sessions) || 1));
  const effectiveCount = isCredit ? parsedCount : Math.min(parsedCount, maxDebit);
  const nextRemaining = isCredit
    ? currentRemaining + effectiveCount
    : Math.max(0, currentRemaining - effectiveCount);
  const presets = isCredit ? CREDIT_PRESET_REASONS : DEBIT_PRESET_REASONS;
  const cannotDebit = !isCredit && (maxDebit === 0 || effectiveCount <= 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cannotDebit) return;
    onSubmit(customer.id, {
      type: mode,
      sessions: effectiveCount,
      reason,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Credit / Debit Session Balance — ${customer.name}`}
      subtitle={`${customer.id} • ${customer.activePackage}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F6F4] border border-[#E3ECE7]">
          <button
            type="button"
            onClick={() => setMode('credit')}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isCredit
                ? 'bg-[#0F766E] text-white shadow-xs'
                : 'text-[#62756D] hover:text-[#172721]'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            + Extra Credit
          </button>
          <button
            type="button"
            onClick={() => setMode('debit')}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              !isCredit
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-[#62756D] hover:text-[#172721]'
            }`}
          >
            <MinusCircle className="w-4 h-4" />
            - Debit Sessions
          </button>
        </div>

        {/* Balance Preview Banner */}
        <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-[#F8FAF9] border border-[#E5ECE8] text-center">
          <div>
            <p className="text-[11px] font-medium text-[#62756D]">
              Current Balance
            </p>
            <p className="text-lg font-bold text-[#172721] mt-0.5">
              {currentRemaining}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#62756D]">Adjustment</p>
            <p
              className={`text-lg font-bold mt-0.5 ${
                isCredit ? 'text-[#0F766E]' : 'text-rose-600'
              }`}
            >
              {isCredit ? `+${effectiveCount}` : `-${effectiveCount}`}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#62756D]">New Balance</p>
            <p className="text-lg font-bold text-[#0F766E] mt-0.5">
              {nextRemaining}
            </p>
          </div>
        </div>

        {/* Sessions Count */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
            Number of Sessions to {isCredit ? 'Credit' : 'Debit'} *
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 5].map((num) => (
              <button
                key={num}
                type="button"
                disabled={!isCredit && num > maxDebit}
                onClick={() => setSessions(num)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  parsedCount === num
                    ? isCredit
                      ? 'bg-[#E8F3EE] text-[#0F766E] border-[#0F766E]'
                      : 'bg-rose-50 text-rose-700 border-rose-400'
                    : 'bg-white text-[#4A5D55] border-[#DCE6E0] hover:bg-[#F4F8F6]'
                }`}
              >
                {isCredit ? `+${num}` : `-${num}`}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={!isCredit ? Math.max(1, maxDebit) : 50}
              value={sessions}
              onChange={(e) => setSessions(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm font-semibold focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          {!isCredit && maxDebit === 0 && (
            <p className="text-xs text-rose-600 font-medium mt-1.5">
              This customer currently has 0 remaining sessions to debit.
            </p>
          )}
        </div>

        {/* Reason & Presets */}
        <div>
          <label className="block text-xs font-semibold text-[#3C5048] mb-1.5">
            Reason / Audit Note
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {presets.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setReason(tag)}
                className="px-2.5 py-1 rounded-lg bg-[#F3F7F5] hover:bg-[#E4EEE9] text-[11px] font-medium text-[#3C5048] cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              isCredit
                ? 'e.g. Complimentary extra session granted'
                : 'e.g. Offline session consumed / manual correction'
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCE6E0] text-sm focus:outline-none focus:border-[#0F766E]"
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
            disabled={cannotDebit}
            className={`px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              isCredit
                ? 'bg-[#0F766E] hover:bg-[#0D5F59]'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isCredit
              ? `Credit +${effectiveCount} Session${effectiveCount > 1 ? 's' : ''}`
              : `Debit -${effectiveCount} Session${effectiveCount > 1 ? 's' : ''}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
