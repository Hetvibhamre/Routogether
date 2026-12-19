import React from 'react';
import { Link } from 'react-router-dom';
import { Plane, Bus, Train, Users, Calendar, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { TravelGroup } from '../types/index.js';
import { StatusBadge } from './StatusBadge.js';

interface GroupCardProps {
  group: TravelGroup;
  highlightMatch?: number;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group, highlightMatch }) => {
  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case 'FLIGHT':
        return <Plane className="w-4 h-4 text-sky-500" />;
      case 'TRAIN':
        return <Train className="w-4 h-4 text-emerald-500" />;
      case 'BUS':
        return <Bus className="w-4 h-4 text-amber-500" />;
      default:
        return <Users className="w-4 h-4 text-brand-teal" />;
    }
  };

  const getTransportLabel = (mode: string) => {
    switch (mode) {
      case 'FLIGHT':
        return 'Flight';
      case 'TRAIN':
        return 'Rail / Vande Bharat';
      case 'BUS':
        return 'Intercity Sleeper Bus';
      case 'PRIVATE_CHARTER':
        return 'Private Charter';
      default:
        return 'Multi-Modal';
    }
  };

  const progress = group.passengerStats?.progressPercent || 0;
  const committedPax = group.passengerStats?.committed || 0;
  const interestedPax = group.passengerStats?.interested || 0;
  const confirmedPax = group.passengerStats?.confirmed || 0;

  const targetFare = group.estimatedGroupFare || group.targetBudgetPerPax;
  const retailFare = group.estIndividualFare;
  const savings = Math.max(0, retailFare - targetFare);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-card hover:shadow-cardHover transition-all duration-200 overflow-hidden flex flex-col justify-between group">
      {/* Top Banner with Match score or Status */}
      <div className="p-5 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {getTransportIcon(group.preferredTransport)}
            </span>
            <span>{getTransportLabel(group.preferredTransport)}</span>
          </div>

          <div className="flex items-center gap-2">
            {highlightMatch !== undefined && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-teal/15 text-brand-tealDark dark:text-teal-300">
                <Sparkles className="w-3 h-3" /> {highlightMatch}% Match
              </span>
            )}
            <StatusBadge status={group.status} size="sm" />
          </div>
        </div>

        {/* Route Header */}
        <div className="flex items-baseline gap-2 mb-1">
          <h4 className="text-lg font-extrabold text-brand-midnight dark:text-white font-brand group-hover:text-brand-teal transition-colors">
            {group.originCity}
          </h4>
          <span className="text-slate-400 font-bold">→</span>
          <h4 className="text-lg font-extrabold text-brand-midnight dark:text-white font-brand group-hover:text-brand-teal transition-colors">
            {group.destinationCity}
          </h4>
        </div>

        {/* Date and Timing */}
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {new Date(group.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          {group.dateFlexibilityDays > 0 && (
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[11px] font-medium">
              ±{group.dateFlexibilityDays} day{group.dateFlexibilityDays > 1 ? 's' : ''} flex
            </span>
          )}
        </div>
      </div>

      {/* Middle: Participation Progress Bar (3-Stages) */}
      <div className="p-5 py-4 bg-slate-50/50 dark:bg-slate-800/40 flex-1 flex flex-col justify-center">
        <div className="flex justify-between items-center text-xs mb-1.5">
          <span className="font-bold text-brand-midnight dark:text-slate-200">
            Participation:{' '}
            <span className="text-brand-saffronDark dark:text-amber-400 font-extrabold">
              {committedPax + confirmedPax} / {group.minThreshold}
            </span>{' '}
            committed
          </span>
          <span className="font-semibold text-slate-500 dark:text-slate-400">{progress}% threshold</span>
        </div>

        {/* 3-Stage Segmented Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden flex shadow-inner">
          {/* Confirmed (Mint) */}
          <div
            style={{ width: `${Math.min(100, (confirmedPax / group.minThreshold) * 100)}%` }}
            className="bg-emerald-500 h-full transition-all"
            title={`Confirmed: ${confirmedPax} pax`}
          />
          {/* Committed (Saffron) */}
          <div
            style={{ width: `${Math.min(100 - (confirmedPax / group.minThreshold) * 100, (committedPax / group.minThreshold) * 100)}%` }}
            className="bg-brand-saffron h-full transition-all"
            title={`Committed: ${committedPax} pax`}
          />
        </div>

        {/* Stages mini labels */}
        <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 font-semibold mt-2">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-brand-saffron" />
            {committedPax} Committed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {confirmedPax} Confirmed
          </span>
          <span className="text-slate-600 dark:text-slate-400 font-bold">
            {interestedPax} Interested
          </span>
        </div>
      </div>

      {/* Pricing and Action Footer */}
      <div className="p-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Target / Group Fare
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-brand-midnight dark:text-white font-brand">
              ₹{Math.round(targetFare).toLocaleString('en-IN')}
            </span>
            {retailFare > targetFare && (
              <span className="text-xs text-slate-400 line-through">
                ₹{Math.round(retailFare).toLocaleString('en-IN')}
              </span>
            )}
          </div>
          {savings > 0 && (
            <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
              <span>Save ~₹{Math.round(savings).toLocaleString('en-IN')}/pax</span>
            </div>
          )}
        </div>

        <Link
          to={`/groups/${group.id}`}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-midnight dark:bg-brand-saffron hover:bg-brand-teal dark:hover:bg-brand-saffronDark text-white dark:text-brand-midnight text-xs sm:text-sm font-bold transition shadow-sm"
        >
          <span>View Group</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
