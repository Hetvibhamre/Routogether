import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-midnight text-white pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8">
                <img src="/logo-icon.svg" alt="Routogether" className="w-full h-full object-contain" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight font-brand">
                <span className="text-white">ROUTO</span>
                <span className="text-brand-teal">GETHER</span>
              </span>
            </div>

            <p className="text-sm text-slate-300 font-medium">
              "Travel Together. Save Together."
            </p>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              India's intelligent collective travel and multi-modal booking platform. We aggregate fragmented passenger demand to unlock potential group discounts on festival and peak holiday travel across flights, trains, sleeper buses, and chartered fleets.
            </p>

            <div className="inline-flex items-center gap-2 p-3 bg-slate-900/90 rounded-2xl border border-slate-700/60 text-xs text-brand-mint font-medium">
              <ShieldCheck className="w-4 h-4 text-brand-saffron shrink-0" />
              <span>Transparent Pricing & Zero Hidden Fees Policy</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-saffron mb-4">
              Explore Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link to="/discover" className="hover:text-white transition">Discover Active Groups</Link>
              </li>
              <li>
                <Link to="/create-group" className="hover:text-white transition">Start a Travel Group</Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-white transition">Smart Fare Comparison</Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">Passenger Dashboard</Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition">Provider & Ops Portal</Link>
              </li>
            </ul>
          </div>

          {/* Festive Corridors */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-teal mb-4">
              Key Festive Corridors
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li><Link to="/discover?origin=Bengaluru&destination=Delhi" className="hover:text-white">Bengaluru → Delhi (Diwali)</Link></li>
              <li><Link to="/discover?origin=Mumbai&destination=Patna" className="hover:text-white">Mumbai → Patna (Chhath Puja)</Link></li>
              <li><Link to="/discover?origin=Pune&destination=Lucknow" className="hover:text-white">Pune → Lucknow (Festive)</Link></li>
              <li><Link to="/discover?origin=Delhi&destination=Kolkata" className="hover:text-white">Delhi → Kolkata (Durga Puja)</Link></li>
              <li><Link to="/discover?origin=Bengaluru&destination=Goa" className="hover:text-white">Bengaluru → Goa (New Year)</Link></li>
            </ul>
          </div>

          {/* Transport Modes */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-4">
              Multi-Modal Transport
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
              <li>Domestic Airline Group Desks</li>
              <li>IRCTC Partner Rail Discovery</li>
              <li>Intercity AC Sleeper Coaches</li>
              <li>Verified Shared Tempo Fleets</li>
              <li>Alternative Route Connecting Hubs</li>
            </ul>
          </div>
        </div>

        {/* Regulatory & Startup Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="max-w-2xl leading-relaxed text-[11px] text-slate-400">
            <strong>Important Transparency Notice:</strong> ROUTOGETHER facilitates bulk-booking negotiation opportunities between verified passenger groups and authorized transport carriers. A negotiated group fare is an opportunity, not a statutory promise. Group discounts are subject to carrier seat inventory, minimum thresholds and seasonal operating policies.
          </div>

          <div className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" />
            <span>for Indian Travellers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

