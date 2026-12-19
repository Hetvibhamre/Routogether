import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  PlusCircle, Users, Calendar, Sparkles, CheckCircle2, ArrowRight, 
  AlertCircle, ShieldCheck, Clock, Compass, Info 
} from 'lucide-react';
import { CitySelect } from '../components/CitySelect.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

export const CreateGroupPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [originCity, setOriginCity] = useState('Bengaluru');
  const [destinationCity, setDestinationCity] = useState('Delhi');
  const [travelDate, setTravelDate] = useState('2026-11-12');
  const [returnDate, setReturnDate] = useState('');
  const [dateFlexibilityDays, setDateFlexibilityDays] = useState<number>(1);
  const [preferredTransport, setPreferredTransport] = useState<string>('FLIGHT');
  const [departureTimeSlot, setDepartureTimeSlot] = useState<string>('MORNING');
  const [passengerCount, setPassengerCount] = useState<number>(2);
  const [budgetPerPax, setBudgetPerPax] = useState<number>(7500);
  const [minThreshold, setMinThreshold] = useState<number>(25);
  const [description, setDescription] = useState('');

  // Compatibility checking
  const [compatibleGroups, setCompatibleGroups] = useState<any[]>([]);
  const [isCheckingMatches, setIsCheckingMatches] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic compatibility check whenever route/date changes
  useEffect(() => {
    if (!originCity || !destinationCity || originCity.toLowerCase() === destinationCity.toLowerCase()) {
      setCompatibleGroups([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsCheckingMatches(true);
      try {
        const res = await api.findMatches({
          originCity,
          destinationCity,
          travelDate,
          dateFlexibilityDays: dateFlexibilityDays.toString(),
          preferredTransport,
          departureTimeSlot,
          budgetPerPax: budgetPerPax.toString()
        });
        setCompatibleGroups(res.matches || []);
      } catch (err) {
        console.warn('Match scan error:', err);
      } finally {
        setIsCheckingMatches(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [originCity, destinationCity, travelDate, dateFlexibilityDays, preferredTransport, budgetPerPax]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth?mode=login&redirect=/create-group');
      return;
    }

    if (originCity.toLowerCase() === destinationCity.toLowerCase()) {
      setError('Origin and destination cities cannot be identical.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.createGroup({
        originCity,
        destinationCity,
        travelDate,
        returnDate: returnDate || null,
        dateFlexibilityDays,
        preferredTransport,
        departureTimeSlot,
        passengerCount,
        budgetPerPax,
        minThreshold,
        description
      });

      // Redirect to the newly created group details
      navigate(`/groups/${res.group.id}?created=true`);
    } catch (err: any) {
      setError(err.message || 'Failed to create group. Please check parameters.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-saffron uppercase tracking-widest mb-1">
          <PlusCircle className="w-4 h-4" /> Aggregate Travel Demand
        </div>
        <h1 className="text-3xl font-extrabold text-brand-midnight font-brand">
          Create a New Travel Group
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
          Set up a collective travel journey on your preferred route and date. Once compatible passengers reach the minimum threshold, bulk negotiation begins!
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* COMPATIBILITY NOTICE BANNER */}
      {compatibleGroups.length > 0 && (
        <div className="p-5 bg-teal-50 border border-brand-teal/30 rounded-2xl text-xs space-y-3">
          <div className="flex items-center gap-2 text-brand-tealDark font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-brand-teal" />
            <span>Intelligent Matching: {compatibleGroups.length} Compatible Group{compatibleGroups.length > 1 ? 's' : ''} Already Heading This Way!</span>
          </div>
          <p className="text-slate-600">
            Rather than dividing passenger demand across separate groups, consider joining one of these active groups to reach the bulk-booking threshold faster:
          </p>
          <div className="space-y-2">
            {compatibleGroups.slice(0, 2).map((m) => (
              <div key={m.id} className="p-3 bg-white rounded-xl border border-teal-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-brand-midnight">{m.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {m.travelDate} • {m.committedPassengers}/{m.minThreshold} committed • Match Score: <strong className="text-brand-tealDark">{m.matchScore}%</strong>
                  </div>
                </div>
                <Link
                  to={`/groups/${m.id}`}
                  className="px-3 py-1.5 rounded-lg bg-brand-teal text-white font-bold text-xs hover:bg-brand-tealDark transition"
                >
                  Join This Group
                </Link>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 italic">
            *You can still proceed below if your specific timing, transport mode, or budget requires a distinct group.
          </div>
        </div>
      )}

      {/* Group Creation Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-6">
        {/* Route Row */}
        <div>
          <h3 className="text-sm font-bold text-brand-midnight uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            1. Corridor & Travel Route
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CitySelect
              label="Departure Origin City"
              value={originCity}
              onChange={setOriginCity}
              excludeCity={destinationCity}
              required
            />
            <CitySelect
              label="Destination City"
              value={destinationCity}
              onChange={setDestinationCity}
              excludeCity={originCity}
              required
            />
          </div>
        </div>

        {/* Dates & Flexibility */}
        <div>
          <h3 className="text-sm font-bold text-brand-midnight uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            2. Schedule & Flexibility Window
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Target Travel Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight focus:ring-2 focus:ring-brand-saffron focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Return Date (Optional)
              </label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight focus:ring-2 focus:ring-brand-saffron focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Date Flexibility
              </label>
              <select
                value={dateFlexibilityDays}
                onChange={(e) => setDateFlexibilityDays(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight focus:ring-2 focus:ring-brand-saffron focus:outline-none"
              >
                <option value={0}>Exact Date Only (No flexibility)</option>
                <option value={1}>±1 Day (Recommended)</option>
                <option value={2}>±2 Days (Broadest matches)</option>
                <option value={3}>±3 Days (Flexible festival week)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transportation & Budget */}
        <div>
          <h3 className="text-sm font-bold text-brand-midnight uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            3. Transportation Preferences & Economics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Transport Mode
              </label>
              <select
                value={preferredTransport}
                onChange={(e) => setPreferredTransport(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              >
                <option value="FLIGHT">Flight (Airline Desk)</option>
                <option value="TRAIN">Train (IRCTC Rail Network)</option>
                <option value="BUS">Intercity Sleeper Bus</option>
                <option value="PRIVATE_CHARTER">Dedicated Tempo / Fleet</option>
                <option value="MULTI_MODAL">Multi-Modal (Any Viable)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Preferred Time Slot
              </label>
              <select
                value={departureTimeSlot}
                onChange={(e) => setDepartureTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              >
                <option value="ANY">Any Departure Time</option>
                <option value="MORNING">Morning (06:00 - 12:00)</option>
                <option value="AFTERNOON">Afternoon (12:00 - 17:00)</option>
                <option value="EVENING">Evening (17:00 - 21:00)</option>
                <option value="NIGHT">Overnight (21:00+)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Your Party Size
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={passengerCount}
                onChange={(e) => setPassengerCount(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Target Budget / Pax (₹)
              </label>
              <input
                type="number"
                min="500"
                step="100"
                value={budgetPerPax}
                onChange={(e) => setBudgetPerPax(parseFloat(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              />
            </div>
          </div>
        </div>

        {/* Group Target Threshold & Details */}
        <div>
          <h3 className="text-sm font-bold text-brand-midnight uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            4. Negotiation Threshold & Group Context
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Negotiation Threshold
              </label>
              <select
                value={minThreshold}
                onChange={(e) => setMinThreshold(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              >
                <option value={15}>15 Passengers (Small Fleet / Bus block)</option>
                <option value={20}>20 Passengers (Standard Airline Tier 1)</option>
                <option value={25}>25 Passengers (Recommended for Flight Desks)</option>
                <option value={35}>35 Passengers (Heavy Fleet / Full Sleeper)</option>
                <option value={50}>50 Passengers (Full Charter Aircraft / Double Fleet)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                Group Description / Purpose
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Diwali homecoming group for tech professionals and families..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight"
              />
            </div>
          </div>
        </div>

        {/* Transparency Disclaimer */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-brand-teal shrink-0 mt-0.5" />
          <div>
            <strong>Routogether Group Promise:</strong> By creating this group, you are automatically enrolled as the primary Committed Organizer with {passengerCount} seat{passengerCount > 1 ? 's' : ''}. When other passengers join and your threshold is met, Routogether's bulk desk initiates official enquiries with carriers.
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 rounded-2xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold text-sm sm:text-base transition shadow-md flex items-center gap-2"
          >
            {submitting ? (
              <span>Creating Travel Group...</span>
            ) : (
              <>
                <PlusCircle className="w-5 h-5 text-brand-saffron" />
                <span>Launch Travel Group</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

