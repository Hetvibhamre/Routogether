import React, { useState } from 'react';
import { Calculator, Plane, Bus, Users, Sparkles, ShieldCheck } from 'lucide-react';

export const SavingsCalculator: React.FC = () => {
  const [passengerCount, setPassengerCount] = useState<number>(30);
  const [mode, setMode] = useState<'FLIGHT' | 'BUS' | 'CHARTER'>('FLIGHT');

  // Realistic festival economics
  const pricingData = {
    FLIGHT: {
      retailSurge: 14500,
      groupNegotiated: 7400,
      minGroup: 25,
      modeLabel: 'Festival Airfare (e.g. BLR → DEL)',
      icon: Plane
    },
    BUS: {
      retailSurge: 3200,
      groupNegotiated: 1850,
      minGroup: 20,
      modeLabel: 'Intercity AC Sleeper (e.g. PUN → LKO)',
      icon: Bus
    },
    CHARTER: {
      retailSurge: 3800,
      groupNegotiated: 2100,
      minGroup: 16,
      modeLabel: 'Dedicated Tempo Charter (e.g. DEL → JAI)',
      icon: Users
    }
  };

  const selected = pricingData[mode];
  const indSavings = selected.retailSurge - selected.groupNegotiated;
  const pctSavings = Math.round((indSavings / selected.retailSurge) * 100);
  const totalGroupSavings = indSavings * passengerCount;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-elevated relative overflow-hidden">
      {/* Decorative gradient corner */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-mint rounded-full blur-3xl opacity-60 pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-saffron/15 text-brand-saffronDark text-xs font-bold tracking-wide uppercase mb-2">
            <Calculator className="w-3.5 h-3.5" /> Collective Savings Simulator
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
            See What Travelling Together Saves
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Simulated festive price benchmark compared with negotiated provider group rates.
          </p>
        </div>

        {/* Transport selector buttons */}
        <div className="inline-flex p-1 bg-brand-softGrey rounded-2xl border border-slate-200">
          {(['FLIGHT', 'BUS', 'CHARTER'] as const).map((m) => {
            const isAct = mode === m;
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 ${
                  isAct
                    ? 'bg-brand-midnight text-white shadow-sm'
                    : 'text-brand-charcoal hover:text-brand-midnight'
                }`}
              >
                {m === 'FLIGHT' && <Plane className="w-4 h-4" />}
                {m === 'BUS' && <Bus className="w-4 h-4" />}
                {m === 'CHARTER' && <Users className="w-4 h-4" />}
                {m === 'FLIGHT' ? 'Flights' : m === 'BUS' ? 'Sleeper Buses' : 'Van Charters'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-bold text-brand-midnight">
                Group Size: <span className="text-brand-saffronDark font-extrabold">{passengerCount} Passengers</span>
              </label>
              <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                Min. Threshold: {selected.minGroup} pax
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="60"
              step="1"
              value={passengerCount}
              onChange={(e) => setPassengerCount(parseInt(e.target.value, 10))}
              className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-saffron"
            />
            <div className="flex justify-between text-[11px] text-slate-600 font-bold mt-1.5">
              <span>15 Pax (Small group)</span>
              <span>30 Pax (Standard block)</span>
              <span>60 Pax (Full fleet/charter)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Typical Solo Surge Fare
              </div>
              <div className="text-xl sm:text-2xl font-bold text-slate-700 line-through decoration-rose-500 decoration-2">
                ₹{selected.retailSurge.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-600 mt-1">Fragmented individual booking</div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-mint/60 border border-emerald-200">
              <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-1">
                Potential Group Fare
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-950">
                ₹{selected.groupNegotiated.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium mt-1">Aggregated collective rate</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-700 bg-amber-50/80 p-3 rounded-xl border border-amber-200/80">
            <ShieldCheck className="w-4 h-4 text-amber-800 shrink-0" />
            <span>
              <strong>Routogether Transparency Promise:</strong> Group discounts are opportunities subject to provider inventory and terms. Never promised as a mandatory entitlement.
            </span>
          </div>
        </div>

        {/* Results Highlight Card */}
        <div className="lg:col-span-5 bg-brand-midnight text-white rounded-2xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-brand-teal/20 rounded-full blur-2xl" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-saffron">
                Your Shared Advantage
              </span>
              <span className="px-2.5 py-1 rounded-full bg-brand-saffron/20 text-brand-saffron text-xs font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> ~{pctSavings}% OFF
              </span>
            </div>

            <div className="mb-6">
              <div className="text-xs text-slate-300">Savings per passenger</div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-brand mt-1">
                ₹{indSavings.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-400 mt-1">Kept in your pocket instead of lost to surge pricing</div>
            </div>

            <div className="border-t border-slate-700/80 pt-5">
              <div className="text-xs text-slate-300">Total Group Value Generated</div>
              <div className="text-2xl font-bold text-brand-mint font-brand mt-1">
                ₹{totalGroupSavings.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Calculated across all {passengerCount} travelling members
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400">
            *Representative benchmark based on Diwali 2026 festive corridor demand analysis.
          </div>
        </div>
      </div>
    </div>
  );
};

