import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, Users, TrendingUp, ShieldCheck, ArrowRight, Plane, Bus, Train, 
  Sparkles, CheckCircle2, ChevronRight, HelpCircle, Star, Compass, AlertCircle
} from 'lucide-react';
import { CitySelect } from '../components/CitySelect.js';
import { SavingsCalculator } from '../components/SavingsCalculator.js';
import { GroupCard } from '../components/GroupCard.js';
import { TravelGroup } from '../types/index.js';
import { api } from '../services/api.js';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Search State
  const [fromCity, setFromCity] = useState('Bengaluru');
  const [toCity, setToCity] = useState('Delhi');
  const [travelDate, setTravelDate] = useState('2026-11-10');
  const [transportMode, setTransportMode] = useState('ALL');
  const [flexibleDates, setFlexibleDates] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Trending Groups
  const [trendingGroups, setTrendingGroups] = useState<TravelGroup[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    api.getGroups({ sortBy: 'progress' })
      .then((res) => {
        setTrendingGroups(res.groups?.slice(0, 3) || []);
      })
      .catch((err) => console.error('Failed to load groups:', err))
      .finally(() => setLoadingGroups(false));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCity || !toCity) {
      setSearchError('Please select both departure and destination cities.');
      return;
    }
    if (fromCity.toLowerCase() === toCity.toLowerCase()) {
      setSearchError('Origin and destination cities cannot be identical.');
      return;
    }
    setSearchError(null);

    const qs = new URLSearchParams({
      origin: fromCity,
      destination: toCity,
      travelDate,
      transportMode,
      flex: flexibleDates ? '1' : '0'
    }).toString();

    navigate(`/discover?${qs}`);
  };

  const faqs = [
    {
      q: 'Does Routogether guarantee a group discount on my tickets?',
      a: 'No. ROUTOGETHER never guarantees a group discount. A negotiated group fare is an opportunity, not a promise. Bulk rates depend on airline or bus operator seat availability, minimum passenger thresholds, and airline group desk policies. If a negotiated discount cannot be secured, our platform automatically provides smart alternative travel recommendations.'
    },
    {
      q: 'What is the difference between Interested, Committed, and Confirmed passengers?',
      a: 'We track demand transparently in 3 distinct stages: 1. Interested (free exploration, no commitment required); 2. Committed (the passenger pledges intention to purchase if the final offer meets their budget); 3. Confirmed (the passenger accepts a concrete carrier quote and completes payment). We never count merely interested users as guaranteed purchasers.'
    },
    {
      q: 'How does group booking work with Indian Railways (IRCTC)?',
      a: 'Indian Railways fares are statutorily fixed by the government, meaning private booking portals cannot arbitrarily cut train ticket prices. For rail passengers, Routogether assists with coordinated seat/berth bookings, Vande Bharat corridor discovery, and group PNR tracking without making misleading discount claims.'
    },
    {
      q: 'What happens if our travel group does not reach its minimum threshold?',
      a: 'If a group falls short of its threshold or a carrier declines bulk quotation, Routogether immediately suggests high-value alternatives: shifting dates by ±1 day to avoid peak surges, switching to a luxury AC sleeper bus, or taking a smart connecting transit hub.'
    },
    {
      q: 'Are my contact details and identity shared with other group members?',
      a: 'Never. Your personal phone number, email address, and payment data are strictly confidential and never exposed to other group members. Groups communicate and coordinate through sanitized platform updates.'
    }
  ];

  return (
    <div className="space-y-20 pb-20 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 sm:pt-16 pb-20 bg-gradient-to-b from-brand-cloud via-white to-brand-cloud">
        {/* Soft background accents */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-brand-mint/40 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-saffron/15 text-brand-saffronDark text-xs sm:text-sm font-bold tracking-wide uppercase">
              <Sparkles className="w-4 h-4 text-brand-saffron" />
              <span>Intelligent Collective Travel Marketplace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-midnight tracking-tight font-brand leading-[1.12]">
              Going Home Shouldn't Cost a <span className="text-brand-saffronDark underline decoration-brand-saffron decoration-wavy decoration-2">Fortune.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
              Find people travelling your way. Join forces. Aggregate demand and discover smarter, more affordable journeys across flights, trains, and sleeper buses.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/discover"
                className="px-6 py-3.5 rounded-2xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold text-sm sm:text-base transition shadow-md flex items-center gap-2"
              >
                <span>Find Your Travel Group</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-brand-midnight border border-slate-200 font-bold text-sm sm:text-base transition shadow-sm"
              >
                How It Works
              </a>
            </div>
          </div>

          {/* TRAVEL SEARCH INTERFACE */}
          <div className="mt-12 max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-elevated">
            {searchError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{searchError}</span>
              </div>
            )}

            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <CitySelect
                  label="From City"
                  value={fromCity}
                  onChange={setFromCity}
                  excludeCity={toCity}
                  required
                />
                <CitySelect
                  label="To City"
                  value={toCity}
                  onChange={setToCity}
                  excludeCity={fromCity}
                  required
                />
                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                    Travel Date
                  </label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight focus:outline-none focus:ring-2 focus:ring-brand-saffron"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal uppercase tracking-wider mb-1.5">
                    Transport Mode
                  </label>
                  <select
                    value={transportMode}
                    onChange={(e) => setTransportMode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-brand-midnight focus:outline-none focus:ring-2 focus:ring-brand-saffron"
                  >
                    <option value="ALL">All Modes (Multi-Modal)</option>
                    <option value="FLIGHT">Flights Only</option>
                    <option value="TRAIN">Trains / Rail</option>
                    <option value="BUS">Intercity Buses</option>
                    <option value="PRIVATE_CHARTER">Private Fleet Charters</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flexibleDates}
                    onChange={(e) => setFlexibleDates(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-teal focus:ring-brand-teal accent-brand-teal cursor-pointer"
                  />
                  <span>Allow ±1-2 Days Flexible Date Matching (Unlocks 30% more savings)</span>
                </label>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold text-sm transition shadow-md flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4 text-brand-saffron" />
                  <span>Search Compatible Groups</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. POPULAR FESTIVAL CORRIDORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold text-brand-teal uppercase tracking-widest mb-1">
              Festive Surge Defense
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
              Popular Festive Travel Corridors
            </h2>
          </div>
          <Link
            to="/discover"
            className="text-xs sm:text-sm font-bold text-brand-teal hover:text-brand-tealDark flex items-center gap-1"
          >
            <span>View All Indian Routes</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              corridor: 'Bengaluru → Delhi',
              festival: 'Diwali Homecoming',
              surgeFactor: '₹14,500 vs ₹7,400',
              mode: 'Flights & AC Buses',
              status: 'Threshold Reached (34 pax)'
            },
            {
              corridor: 'Mumbai → Patna',
              festival: 'Chhath Puja Mahaparv',
              surgeFactor: '₹16,800 vs ₹6,800',
              mode: 'Multi-Modal Corridors',
              status: 'Negotiation Initiated (42 pax)'
            },
            {
              corridor: 'Pune → Lucknow',
              festival: 'Festive Holiday Rush',
              surgeFactor: '₹3,400 vs ₹1,950',
              mode: 'Volvo AC Sleeper Fleet',
              status: 'Quotation Received'
            },
            {
              corridor: 'Delhi → Kolkata',
              festival: 'Durga Puja Flights',
              surgeFactor: '₹9,800 vs ₹5,800',
              mode: 'Airline Group Desk Block',
              status: 'Active Offer Dispatched'
            }
          ].map((cor, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card hover:border-brand-saffron transition flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-saffron/15 text-brand-saffronDark uppercase tracking-wider">
                  {cor.festival}
                </span>
                <h4 className="text-base font-extrabold text-brand-midnight font-brand mt-2">
                  {cor.corridor}
                </h4>
                <div className="text-xs text-slate-500 mt-0.5">{cor.mode}</div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">Estimated Saving Gap</div>
                  <div className="font-extrabold text-emerald-800">{cor.surgeFactor}</div>
                </div>
                <Link
                  to={`/discover?origin=${cor.corridor.split(' → ')[0]}&destination=${cor.corridor.split(' → ')[1]}`}
                  className="p-2 rounded-xl bg-slate-100 text-brand-midnight hover:bg-brand-saffron hover:text-brand-midnight transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. HOW ROUTOGETHER WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-bold text-brand-saffron uppercase tracking-widest mb-1">
            Simple 4-Step Journey
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-midnight font-brand">
            How Collective Travel Works
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Why pay peak individual surge rates when travellers heading the exact same direction can combine their purchasing power?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Discover or Create a Group',
              desc: 'Select your origin, destination, and flexible travel window. Join an existing active group or initiate your own.'
            },
            {
              step: '02',
              title: 'Express Interest & Commit',
              desc: 'Express interest without cost. When you are ready, commit your target budget so the group unlocks bulk negotiations.'
            },
            {
              step: '03',
              title: 'Provider Negotiation',
              desc: 'When the group crosses its minimum threshold (e.g. 25+ pax), our team initiates group quotation bids with airlines and operators.'
            },
            {
              step: '04',
              title: 'Confirm & Save Together',
              desc: 'Review the actual carrier offer. Pay via simulated gateway and receive your verified booking reference and PNR.'
            }
          ].map((s, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-card relative flex flex-col justify-between"
            >
              <div className="text-3xl font-extrabold text-slate-200 font-brand mb-4">
                {s.step}
              </div>
              <h3 className="text-base font-bold text-brand-midnight font-brand">
                {s.title}
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed flex-1">
                {s.desc}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-brand-teal font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Stage {idx + 1}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE GROUP SAVINGS CALCULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SavingsCalculator />
      </section>

      {/* 5. ACTIVE GROUPS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold text-brand-saffron uppercase tracking-widest mb-1">
              Live Aggregation
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
              Active Travel Groups Collecting Passengers
            </h2>
          </div>
          <Link
            to="/discover"
            className="text-xs sm:text-sm font-bold text-brand-midnight hover:text-brand-teal flex items-center gap-1"
          >
            <span>Explore All {trendingGroups.length}+ Groups</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingGroups ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading active groups...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingGroups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </section>

      {/* 6. MULTI-MODAL TRANSPORTATION CAPABILITIES */}
      <section className="bg-brand-midnight text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-brand-saffron uppercase tracking-widest">
              Comprehensive Transport Coverage
            </span>
            <h2 className="text-3xl font-extrabold font-brand mt-1">
              One Unified Marketplace for Every Way You Travel
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center mb-4">
                <Plane className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold font-brand">Domestic Airlines</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Direct group desk negotiations with IndiGo, Air India, and Akasa for blocks of 20+ passengers on heavy festive sectors.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <Train className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold font-brand">Rail & Vande Bharat</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Coordinated berth facilitation and Tatkal contingency management. Transparent statutory pricing with zero fake discounts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                <Bus className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold font-brand">Intercity AC Buses</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Verified multi-axle sleeper coach seat blocks with Zingbus, IntrCity, and regional operators with 20-30% collective rates.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-brand-teal/20 text-brand-teal flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold font-brand">Dedicated Fleets</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Direct chartering of 17-26 seater luxury Tempo Travellers for weddings, pilgrim circuits, and group event corridors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS (LABELLED DEMO CONTENT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">
            Demo Testimonial Benchmarks
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
            Loved by Festive Travellers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Aditya Mathur',
              role: 'Tech Consultant in Bengaluru',
              review: 'During Diwali, flight fares to Delhi usually peak at ₹16,000+. Our Routogether group of 32 passengers secured an IndiGo block at ₹7,400. That is real money saved.',
              rating: 5,
              route: 'BLR → DEL (Diwali)'
            },
            {
              name: 'Shweta Jha',
              role: 'Software Architect in Pune',
              review: 'Travelling home for Chhath Puja with family is traditionally a nightmare. Routogether connected us with 25 others on our route, making dedicated Volvo charter effortless.',
              rating: 5,
              route: 'PUN → PAT (Chhath)'
            },
            {
              name: 'Karan Mehra',
              role: 'College Student',
              review: 'I love how transparent the platform is. When our train discount was not possible due to railway rules, they immediately gave us an AC Sleeper alternative that was cheaper!',
              rating: 5,
              route: 'DEL → JAI (Weekend)'
            }
          ].map((t, i) => (
            <div key={i} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-brand-saffron mb-3">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{t.review}"
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-brand-midnight">{t.name}</div>
                  <div className="text-[10px] text-slate-400">{t.role}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-softGrey text-brand-charcoal">
                  {t.route}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-brand-teal uppercase tracking-widest">
            Clarity & Transparency
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex justify-between items-center gap-4 hover:bg-slate-50 transition"
                >
                  <span className="text-sm font-bold text-brand-midnight font-brand">
                    {faq.q}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. BOTTOM CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-midnight text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/20 rounded-full blur-3xl pointer-events-none" />

          <h3 className="text-2xl sm:text-4xl font-extrabold font-brand max-w-xl mx-auto">
            Ready to Travel Together & Stop Paying Surge Prices?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto mt-2">
            Join thousands of Indian passengers discovering the power of collective booking.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <Link
              to="/discover"
              className="px-6 py-3 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold text-sm transition shadow-md"
            >
              Discover Active Groups
            </Link>
            <Link
              to="/create-group"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition border border-white/20"
            >
              Start a New Travel Group
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

