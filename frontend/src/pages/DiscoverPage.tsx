import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, Filter, SlidersHorizontal, RefreshCw, PlusCircle, 
  Compass, AlertCircle, Sparkles, CheckCircle2, ArrowRight, Clock, Target 
} from 'lucide-react';
import { GroupCard } from '../components/GroupCard.js';
import { CitySelect } from '../components/CitySelect.js';
import { TravelGroup } from '../types/index.js';
import { api } from '../services/api.js';

export const DiscoverPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Mode: Browse or Intelligent Matcher
  const [viewMode, setViewMode] = useState<'browse' | 'matcher'>('browse');

  // Browse Filters
  const [origin, setOrigin] = useState(searchParams.get('origin') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [travelDate, setTravelDate] = useState(searchParams.get('travelDate') || '');
  const [transportMode, setTransportMode] = useState(searchParams.get('transportMode') || 'ALL');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [sortBy, setSortBy] = useState('progress');
  const [maxBudget, setMaxBudget] = useState<string>('');

  const [groups, setGroups] = useState<TravelGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Intelligent Matcher State
  const [matchOrigin, setMatchOrigin] = useState('Bengaluru');
  const [matchDestination, setMatchDestination] = useState('Delhi');
  const [matchDate, setMatchDate] = useState('2026-11-10');
  const [matchFlex, setMatchFlex] = useState(1);
  const [matchTransport, setMatchTransport] = useState('FLIGHT');
  const [matchTimeSlot, setMatchTimeSlot] = useState('MORNING');
  const [matchBudget, setMatchBudget] = useState(7500);

  const [matchedResults, setMatchedResults] = useState<any[]>([]);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);

  const fetchGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { sortBy };
      if (origin) params.origin = origin;
      if (destination) params.destination = destination;
      if (travelDate) params.travelDate = travelDate;
      if (transportMode && transportMode !== 'ALL') params.transportMode = transportMode;
      if (status && status !== 'ALL') params.status = status;
      if (maxBudget) params.maxBudget = maxBudget;

      const res = await api.getGroups(params);
      setGroups(res.groups || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load travel groups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === 'browse') {
      fetchGroups();
    }
  }, [origin, destination, travelDate, transportMode, status, sortBy, maxBudget, viewMode]);

  const handleResetFilters = () => {
    setOrigin('');
    setDestination('');
    setTravelDate('');
    setTransportMode('ALL');
    setStatus('ALL');
    setMaxBudget('');
    setSortBy('progress');
    setSearchParams({});
  };

  const handleRunMatchingEngine = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatchingLoading(true);
    setHasScanned(true);
    try {
      const res = await api.findMatches({
        originCity: matchOrigin,
        destinationCity: matchDestination,
        travelDate: matchDate,
        dateFlexibilityDays: matchFlex.toString(),
        preferredTransport: matchTransport,
        departureTimeSlot: matchTimeSlot,
        budgetPerPax: matchBudget.toString()
      });
      setMatchedResults(res.matches || []);
    } catch (err) {
      console.error('Matching failed:', err);
    } finally {
      setMatchingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal uppercase tracking-widest mb-1">
            <Compass className="w-3.5 h-3.5" /> Collective Route Discovery
          </div>
          <h1 className="text-3xl font-extrabold text-brand-midnight dark:text-white font-brand">
            Find Your Travel Group
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explore active travel groups across India or use the Intelligent Matching Engine to discover compatible companions.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {/* View mode toggle */}
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center text-xs font-bold">
            <button
              onClick={() => setViewMode('browse')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'browse' ? 'bg-white dark:bg-slate-700 text-brand-midnight dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              Browse Groups
            </button>
            <button
              onClick={() => setViewMode('matcher')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition ${
                viewMode === 'matcher' ? 'bg-brand-saffron text-brand-midnight shadow-sm font-extrabold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              <Sparkles className="w-3 h-3 text-brand-midnight" />
              <span>Match Engine</span>
            </button>
          </div>

          <Link
            to="/create-group"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-midnight dark:bg-brand-saffron hover:bg-brand-teal dark:hover:bg-brand-saffronDark text-white dark:text-brand-midnight font-bold text-xs transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-brand-saffron dark:text-brand-midnight" />
            <span>New Group</span>
          </Link>
        </div>
      </div>

      {/* VIEW 1: BROWSE ALL GROUPS */}
      {viewMode === 'browse' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2 font-bold text-brand-midnight dark:text-white">
                <SlidersHorizontal className="w-4 h-4 text-brand-teal" />
                <span>Search & Filter Parameters</span>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <CitySelect
                label="Origin City"
                value={origin}
                onChange={setOrigin}
                excludeCity={destination}
                placeholder="All Origins"
              />
              <CitySelect
                label="Destination City"
                value={destination}
                onChange={setDestination}
                excludeCity={origin}
                placeholder="All Destinations"
              />
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Travel Date (± Flex)
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-brand-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-saffron shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Transport Mode
                </label>
                <select
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-brand-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-saffron shadow-sm"
                >
                  <option value="ALL">All Transport Modes</option>
                  <option value="FLIGHT">Flight</option>
                  <option value="TRAIN">Rail / Train</option>
                  <option value="BUS">Intercity Bus</option>
                  <option value="PRIVATE_CHARTER">Private Fleet</option>
                  <option value="MULTI_MODAL">Multi-Modal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Group Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-brand-midnight dark:text-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="COLLECTING">Collecting Passengers</option>
                  <option value="THRESHOLD_REACHED">Threshold Reached 🎯</option>
                  <option value="NEGOTIATION_INITIATED">Negotiation Initiated 💬</option>
                  <option value="QUOTE_RECEIVED">Quote Received 📋</option>
                  <option value="OFFER_SENT">Offer Active 🎉</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Max Target Budget per Pax (₹)
                </label>
                <input
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  placeholder="e.g. 8000"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-brand-midnight dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-brand-midnight dark:text-white"
                >
                  <option value="progress">Highest Threshold Progress %</option>
                  <option value="savings">Maximum Estimated Savings</option>
                  <option value="cheapest">Lowest Budget / Fare</option>
                  <option value="date">Earliest Travel Date</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Header */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <div>
              Showing <span className="font-bold text-brand-midnight dark:text-white">{groups.length}</span> verified collective travel group{groups.length === 1 ? '' : 's'}
            </div>
            <div className="text-[11px] text-slate-400">
              *All fares display indicative baseline vs negotiated group benchmarks.
            </div>
          </div>

          {/* Groups Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin mb-3" />
              <div className="text-sm font-bold text-brand-midnight dark:text-white">Scanning Active Travel Corridors...</div>
            </div>
          ) : error ? (
            <div className="p-6 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-2xl text-center">
              <AlertCircle className="w-6 h-6 mx-auto mb-2 text-rose-600 dark:text-rose-400" />
              <p className="text-sm font-bold">{error}</p>
            </div>
          ) : groups.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-card max-w-lg mx-auto">
              <Compass className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-brand-midnight dark:text-white">No Travel Groups Found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                No active group on this exact corridor matches your filters yet. Why not be the first to create it?
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Clear Filters
                </button>
                <Link
                  to="/create-group"
                  className="px-4 py-2 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-bold text-xs"
                >
                  Start This Group
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: INTELLIGENT MATCHING ENGINE */}
      {viewMode === 'matcher' && (
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-brand-midnight via-slate-900 to-brand-midnight text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-slate-800">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/20 rounded-full blur-3xl pointer-events-none" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-saffron/20 text-brand-saffron text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Intelligent Companion & Corridor Matcher
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-brand">
              Calculate Compatibility Against Active Groups
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Our transparent matching algorithm evaluates route alignment, calendar flexibility, preferred transport mode, departure window, and budget parity to discover your highest-affinity travel collectives.
            </p>

            {/* Matcher Form */}
            <form onSubmit={handleRunMatchingEngine} className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">From</label>
                <select
                  value={matchOrigin}
                  onChange={(e) => setMatchOrigin(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium"
                >
                  {['Bengaluru', 'Mumbai', 'Pune', 'Delhi', 'Hyderabad', 'Chennai', 'Kolkata'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">To</label>
                <select
                  value={matchDestination}
                  onChange={(e) => setMatchDestination(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium"
                >
                  {['Delhi', 'Patna', 'Lucknow', 'Kolkata', 'Goa', 'Chennai', 'Jaipur'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Target Date</label>
                <input
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Flexibility</label>
                <select
                  value={matchFlex}
                  onChange={(e) => setMatchFlex(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium"
                >
                  <option value={0}>Exact Date</option>
                  <option value={1}>±1 Day Flex</option>
                  <option value={2}>±2 Days Flex</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Budget / Pax</label>
                <input
                  type="number"
                  value={matchBudget}
                  onChange={(e) => setMatchBudget(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={matchingLoading}
                  className="w-full py-2 bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold rounded-xl transition shadow-md flex items-center justify-center gap-1.5"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>{matchingLoading ? 'Scoring...' : 'Score Matches'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Match Results */}
          {hasScanned && (
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-brand-midnight dark:text-white font-brand">
                Algorithm Affinity Results ({matchedResults.length} Qualified Group{matchedResults.length === 1 ? '' : 's'})
              </h3>

              {matchedResults.length === 0 ? (
                <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                  No high-affinity group on this route exceeds our 55% compatibility threshold. Consider broadening your date flexibility or start a dedicated group!
                </div>
              ) : (
                <div className="space-y-4">
                  {matchedResults.map((m) => (
                    <div
                      key={m.id}
                      className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-brand-midnight dark:text-white font-brand">
                            {m.groupCode}: {m.title}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-teal/15 text-brand-tealDark dark:text-teal-300 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {m.matchScore}% Match Score
                          </span>
                        </div>

                        {/* Match Rationale Breakdown */}
                        <div className="space-y-1 pt-1">
                          {m.matchReasons?.map((reason: string, rIdx: number) => (
                            <div key={rIdx} className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span>{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end md:self-auto shrink-0">
                        <div className="text-right">
                          <div className="text-sm text-slate-400">Target Group Fare</div>
                          <div className="text-xl font-extrabold text-brand-midnight dark:text-white font-brand">
                            ₹{Math.round(m.estimatedGroupFare || m.targetBudgetPerPax).toLocaleString('en-IN')}
                          </div>
                        </div>

                        <Link
                          to={`/groups/${m.id}`}
                          className="px-5 py-2.5 rounded-xl bg-brand-midnight dark:bg-brand-saffron hover:bg-brand-teal dark:hover:bg-brand-saffronDark text-white dark:text-brand-midnight font-bold text-xs transition shadow-sm flex items-center gap-1.5"
                        >
                          <span>Join Group</span>
                          <ArrowRight className="w-3.5 h-3.5 text-brand-saffron dark:text-brand-midnight" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
