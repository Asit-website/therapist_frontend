import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  Camera,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import brandLogoImg from '../../assets/mental.jpeg';

export function BrandLogo({
  subtitle = '',
  compact = false,
  onDark = false,
  size = 'md', // 'md' (sidebars) | 'lg' (public header)
  className = '',
}) {
  if (compact) {
    return (
      <div
        className={`inline-flex items-center justify-center w-14 h-11 rounded-xl bg-white border border-[#DCECE8] shadow-xs overflow-hidden shrink-0 ${className}`}
      >
        <img
          src={brandLogoImg}
          alt="BeCalmio"
          className="w-full h-full object-contain scale-[1.28]"
        />
      </div>
    );
  }

  const boxDims =
    size === 'lg'
      ? 'h-14 sm:h-16 w-[148px] sm:w-[172px]'
      : 'h-12 sm:h-13 w-[148px]';

  return (
    <div className={`inline-flex flex-col items-start min-w-0 ${className}`}>
      <div
        className={`rounded-xl overflow-hidden flex items-center justify-start ${boxDims} ${
          onDark ? 'bg-white px-2.5 py-1 shadow-xs' : 'bg-white'
        }`}
      >
        <img
          src={brandLogoImg}
          alt="BeCalmio — Where Healing Begins"
          className="w-full h-full object-contain scale-[1.28]"
        />
      </div>
      {subtitle && (
        <span
          className={`text-[10px] font-semibold tracking-wide mt-1 truncate ${
            onDark ? 'text-[#9CC1B2]' : 'text-[#0F766E]'
          }`}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
}

export function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#5E7471] hover:text-[#0F766E] hover:bg-[#E6F4F1] transition-colors cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function Avatar({ name = '', src, color = '#0F766E', size = 'md' }) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .replace(/^Dr\.\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-16 h-16 text-xl',
  };

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeMap[size] || sizeMap.md} rounded-full object-cover shrink-0 border-2 border-[#E2ECE9] shadow-xs bg-[#F2F8F7]`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size] || sizeMap.md} rounded-full flex items-center justify-center font-semibold text-white shrink-0 shadow-xs`}
      style={{ backgroundColor: color }}
    >
      {initials || '?'}
    </div>
  );
}

export function PhotoUploadField({
  value,
  name,
  color = '#0F766E',
  onChange,
  label = 'Profile Photo',
}) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-3.5 rounded-2xl border border-[#DCE6E0] bg-[#FAFDFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3.5">
        <Avatar name={name || 'Profile'} src={value} color={color} size="xl" />
        <div>
          <p className="text-xs font-semibold text-[#162A28]">{label}</p>
          <p className="text-[11px] text-[#5E7471] mt-0.5">
            Upload JPG/PNG photo or paste an image URL
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer">
          <Camera className="w-3.5 h-3.5" />
          {value ? 'Change Photo' : 'Upload Photo'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Remove
          </button>
        )}
      </div>
    </div>
  );
}

const BADGE_STYLES = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Settled: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Pending Verification': 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Pending Settlement': 'bg-amber-50 text-amber-700 border-amber-200/80',
  Due: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Requested: 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Pending Request': 'bg-amber-50 text-amber-700 border-amber-200/80',
  Processing: 'bg-sky-50 text-sky-700 border-sky-200/80',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200/80',
  Rescheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  Occupied: 'bg-amber-50 text-amber-800 border-amber-200/80',
  'In Session': 'bg-violet-50 text-violet-700 border-violet-200/80',
  'Live Now': 'bg-violet-100 text-violet-800 border-violet-300 animate-pulse',
  Paused: 'bg-stone-100 text-stone-600 border-stone-200',
  'On Leave': 'bg-stone-100 text-stone-600 border-stone-200',
  Inactive: 'bg-stone-100 text-stone-600 border-stone-200',
  Expired: 'bg-stone-100 text-stone-600 border-stone-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Suspended: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Refunded: 'bg-rose-50 text-rose-700 border-rose-200/80',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const LABEL_MAP = {
  approved: 'Verified',
  pending: 'Pending Approval',
  rejected: 'Rejected',
};

export function StatusBadge({ status, label }) {
  const style = BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const display = label || LABEL_MAP[status] || status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {display}
    </span>
  );
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendUp = true,
  icon: Icon,
  accentClass = 'bg-[#E6F4F1] text-[#0F766E]',
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#E2ECE9] p-5 shadow-[0_2px_12px_-3px_rgba(15,118,110,0.06)] transition-all duration-200 ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#9FD0C7] hover:shadow-[0_8px_24px_-6px_rgba(15,118,110,0.14)]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#62756D]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-[#172721] tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accentClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {trend && (
            <span
              className={`font-semibold px-2 py-0.5 rounded-md ${
                trendUp
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {trend}
            </span>
          )}
          {subtitle && <span className="text-[#62756D] truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D2422]/40 backdrop-blur-[3px] animate-backdrop-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white w-full ${maxWidth} rounded-2xl border border-[#D8E7E4] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-pop`}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#E9F1EF] bg-[#F8FCFB]">
          <div>
            <h3 className="text-lg font-semibold text-[#162A28]">{title}</h3>
            {subtitle && <p className="text-xs text-[#5E7471] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5E7471] hover:text-[#162A28] hover:bg-[#E6F4F1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function Drawer({ open, onClose, title, subtitle, children, width = 'max-w-2xl' }) {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0D2422]/35 backdrop-blur-[3px] animate-backdrop-in">
      <div className="flex-1" onClick={onClose} />
      <div
        className={`bg-white w-full ${width} h-full border-l border-[#D8E7E4] shadow-2xl flex flex-col animate-drawer-in`}
      >
        <div className="flex items-start justify-between px-6 py-5 border-b border-[#E9F1EF] bg-[#F8FCFB]">
          <div>
            <h3 className="text-lg font-semibold text-[#162A28]">{title}</h3>
            {subtitle && <p className="text-xs text-[#5E7471] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5E7471] hover:text-[#162A28] hover:bg-[#E6F4F1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = false }) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            danger ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#4A5D55] leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-sm font-medium text-[#4A5D55] bg-[#F2F6F4] hover:bg-[#E4ECE7] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
            danger
              ? 'bg-rose-600 hover:bg-rose-700'
              : 'bg-[#2D6A56] hover:bg-[#235444]'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isWarn = toast.type === 'warning';
  return createPortal(
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0F766E] text-white shadow-xl border border-[#115E59] max-w-sm animate-toast-in">
      {isWarn ? (
        <Info className="w-4 h-4 text-amber-300 shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
      )}
      <p className="text-sm font-medium">{toast.message}</p>
      <button
        onClick={onDismiss}
        className="ml-auto text-white/60 hover:text-white cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>,
    document.body
  );
}
