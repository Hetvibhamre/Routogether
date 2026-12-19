import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'COLLECTING':
        return {
          label: 'Collecting Passengers',
          bg: 'bg-brand-softGrey text-brand-charcoal border-slate-300',
          dot: 'bg-blue-500'
        };
      case 'THRESHOLD_REACHED':
        return {
          label: 'Threshold Reached 🎯',
          bg: 'bg-amber-50 text-amber-900 border-amber-300',
          dot: 'bg-amber-500 animate-pulse'
        };
      case 'NEGOTIATION_INITIATED':
        return {
          label: 'Negotiation Initiated 💬',
          bg: 'bg-teal-50 text-teal-900 border-teal-300',
          dot: 'bg-brand-teal animate-pulse'
        };
      case 'QUOTE_RECEIVED':
        return {
          label: 'Quote Received 📋',
          bg: 'bg-sky-50 text-sky-900 border-sky-300',
          dot: 'bg-sky-500'
        };
      case 'OFFER_SENT':
        return {
          label: 'Offer Active 🎉',
          bg: 'bg-emerald-50 text-emerald-900 border-emerald-400 shadow-sm',
          dot: 'bg-emerald-500 animate-ping'
        };
      case 'BOOKING_IN_PROGRESS':
        return {
          label: 'Booking in Progress',
          bg: 'bg-indigo-50 text-indigo-900 border-indigo-300',
          dot: 'bg-indigo-500'
        };
      case 'CONFIRMED':
        return {
          label: 'Booking Confirmed ✨',
          bg: 'bg-brand-mint text-emerald-950 border-emerald-300',
          dot: 'bg-emerald-600'
        };
      case 'CLOSED':
        return {
          label: 'Group Closed',
          bg: 'bg-gray-100 text-gray-700 border-gray-200',
          dot: 'bg-gray-400'
        };
      case 'CANCELLED':
        return {
          label: 'Cancelled',
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          dot: 'bg-rose-500'
        };
      default:
        return {
          label: status,
          bg: 'bg-gray-100 text-gray-800 border-gray-200',
          dot: 'bg-gray-400'
        };
    }
  };

  const { label, bg, dot } = getBadgeConfig();
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${bg} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};

