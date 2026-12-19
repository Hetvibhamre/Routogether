import React, { useState, useEffect } from 'react';
import { 
  Scale, Plane, Bus, Train, Users, ArrowRight, ShieldCheck, 
  Sparkles, Compass, Clock, CheckCircle2, AlertCircle, RefreshCw 
} from 'lucide-react';
import { CitySelect } from '../components/CitySelect.js';
import { api } from '../services/api.js';

export const CompareFaresPage: React.FC = () => {
  const [originCity, setOriginCity] = useState('Bengaluru');
  const [destinationCity, setDestinationCity] = useState('Delhi');
  const [travelDate, setTravelDate] = useState('2026-11-10');
  const [modalOptions, setModalOptions] = useState<any[]>([]);
  const [alternatives, setAlternatives] = useState<any[]>([]);
  const [routeInfo, setRouteInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'savings'>('price');

  const fetchComparisons = async () => {
    setLoading(true);
    try {
      const res = await api.getComparisons({
        originCity,
        destinationCity,
        travelDate
      });
      setModalOptions(res.modalOptions || []);
      setAlternatives(res.alternativeRecommendations || []);
      setRouteInfo(res.route);
    } catch (err) {
      console.error('Failed to load comparisons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparisons();
  }, [originCity, destinationCity, travelDate]);

  const sortedOptions = [...modalOptions].sort((a, b) => {
    if (sortBy === 'price') return a.potentialGroupFare - b.potentialGroupFare;
    if (sortBy === 'duration') return a.durationHours - b.durationHours;
    if (sortBy === 'savings') return b.savingsPercentage - a.savingsPercentage;
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal uppercase tracking-widest mb-1">
          <Scale className="w-4 h-4" /> Multi-Modal Intelligence
        </div>
        <h1 className="text-3xl font-extrabold text-brand-midnight font-brand">
          Smart Fare & Transport Mode Comparison
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
          Evaluate true travel economics across commercial airlines, express rail, luxury intercity coaches, and shared vehicle fleets.
        </p>
      </div>

      {/* Corridor Selector Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          <CitySelect
            label="Origin City"
            value={originCity}
            onChange={setOriginCity}
            excludeCity={destinationCity}
          />
          <CitySelect
            label="Destination City"
            value={destinationCity}
            onChange={setDestinationCity}
            excludeCity={originCity}
          />
          <div>
            <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
              Travel Date
            </label>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
              Sort Matrix By
            </label>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
            >
              <option value="price">Lowest Group Fare First</option>
              <option value="duration">Fastest Travel Duration</option>
              <option value="savings">Highest % Savings Unlocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* COMPARISON MATRIX CARDS */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs">
          <span className="font-extrabold text-brand-midnight uppercase tracking-wider">
            Available Transport Modes ({originCity} → {destinationCity})
          </span>
          <span className="text-slate-400">
            Real vs Simulated Festive Benchmarks
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-sm">Computing multi-modal matrix...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedOptions.map((opt, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="p-2 rounded-xl bg-slate-100 text-brand-midnight">
                      {opt.mode === 'FLIGHT' && <Plane className="w-5 h-5 text-sky-600" />}
                      {opt.mode === 'TRAIN' && <Train className="w-5 h-5 text-emerald-600" />}
                      {opt.mode === 'BUS' && <Bus className="w-5 h-5 text-amber-600" />}
                      {opt.mode === 'PRIVATE_CHARTER' && <Users className="w-5 h-5 text-brand-teal" />}
                    </span>

                    {opt.savingsPercentage > 0 ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                        ~{opt.savingsPercentage}% Group Advantage
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                        Regulated Fare
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-brand-midnight font-brand">
                    {opt.modeLabel}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.providerOrType}</div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mt-3 pt-3 border-t border-slate-100">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Duration: <strong>{opt.durationFormatted}</strong></span>
                  </div>

                  {/* Pricing Comparison */}
                  <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Solo Retail Surge:</span>
                      <span className="font-semibold line-through">₹{opt.individualRetailFare.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-brand-midnight">
                      <span>Group Negotiated:</span>
                      <span className="text-emerald-950 font-extrabold text-sm">₹{opt.potentialGroupFare.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                    {opt.notes}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100">
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">
                    Key Operator Networks
                  </div>
                  <div className="text-xs text-slate-600 font-medium">
                    {opt.operatorExamples?.join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ALTERNATIVE RECOMMENDATIONS ENGINE */}
      <div className="bg-brand-midnight text-white rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-saffron uppercase tracking-widest mb-1">
            <Sparkles className="w-4 h-4" /> Contingency & Alternative Engine
          </div>
          <h2 className="text-2xl font-extrabold font-brand">
            Alternative Travel Routes & Intelligent Fallbacks
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            If a group fails to reach threshold or airline quotes expire, Routogether never abandons your journey. Here are smart vetted alternatives:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {alternatives.map((alt, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-teal/20 text-brand-teal uppercase">
                  {alt.type.replace('_', ' ')}
                </span>
                <h4 className="text-base font-bold text-white font-brand mt-2">
                  {alt.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {alt.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">Estimated Fare</div>
                  <div className="font-extrabold text-brand-mint text-sm">
                    ₹{alt.estimatedCost.toLocaleString('en-IN')}
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-400">
                  Save ₹{alt.estimatedSavings.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

