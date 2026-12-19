import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Ticket, HelpCircle, User as UserIcon, 
  ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Clock, 
  Download, Printer, Send, Sparkles, Bookmark, Trash2, Plus 
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

export const DashboardPage: React.FC = () => {
  const { user, refreshUserData } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'groups' | 'bookings' | 'saved_routes' | 'support' | 'profile'>('overview');

  // Dashboard Data
  const [createdGroups, setCreatedGroups] = useState<any[]>([]);
  const [joinedGroups, setJoinedGroups] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [savedRoutes, setSavedRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Saved Route Form State
  const [newOrigin, setNewOrigin] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newMode, setNewMode] = useState('ANY');
  const [newThresholdPax, setNewThresholdPax] = useState(20);
  const [saveRouteLoading, setSaveRouteLoading] = useState(false);
  const [saveRouteMsg, setSaveRouteMsg] = useState<string | null>(null);

  // New Support Ticket State
  const [ticketCategory, setTicketCategory] = useState<'BOOKING' | 'REFUND' | 'GROUP_QUERY' | 'COMPLAINT'>('GROUP_QUERY');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);

  // E-Ticket Print Modal State
  const [viewTicketBooking, setViewTicketBooking] = useState<any | null>(null);

  // Profile Form State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [preferredTransport, setPreferredTransport] = useState(user?.profile?.preferredTransport || 'ANY');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login&redirect=/dashboard');
      return;
    }

    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [groupsRes, bookingsRes, ticketsRes, savedRoutesRes] = await Promise.all([
          api.getMyGroups().catch(() => ({ createdGroups: [], joinedGroups: [] })),
          api.getMyBookings().catch(() => ({ bookings: [] })),
          api.getUserTickets().catch(() => ({ tickets: [] })),
          api.getSavedRoutes().catch(() => ({ routes: [] }))
        ]);

        setCreatedGroups(groupsRes.createdGroups || []);
        setJoinedGroups(groupsRes.joinedGroups || []);
        setBookings(bookingsRes.bookings || []);
        setTickets(ticketsRes.tickets || []);
        setSavedRoutes(savedRoutesRes.routes || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSubmitting(true);
    setTicketSuccess(null);
    try {
      const res = await api.createTicket({
        category: ticketCategory,
        subject: ticketSubject,
        message: ticketMessage
      });
      setTickets([res.ticket, ...tickets]);
      setTicketSubject('');
      setTicketMessage('');
      setTicketSuccess('Support ticket submitted! Operations team will update you shortly.');
    } catch (err: any) {
      alert(err.message || 'Failed to submit ticket');
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);
    try {
      await api.updateProfile({
        fullName,
        phone,
        city,
        bio,
        preferredTransport
      });
      setProfileSuccess(true);
      await refreshUserData();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs font-bold text-brand-teal uppercase tracking-widest mb-1">
            Passenger Portal
          </div>
          <h1 className="text-3xl font-extrabold text-brand-midnight font-brand">
            Welcome back, {user.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your created travel collectives, active commitments, and confirmed carrier tickets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/discover"
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-brand-midnight transition"
          >
            Discover Groups
          </Link>
          <Link
            to="/create-group"
            className="px-4 py-2.5 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight text-xs font-extrabold transition shadow-sm"
          >
            + New Group
          </Link>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Joined Collectives
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
            {joinedGroups.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Active group memberships</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Groups You Organized
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-brand-saffronDark font-brand">
            {createdGroups.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Corridors initiated by you</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Confirmed Bookings
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 font-brand">
            {bookings.filter((b) => b.status === 'CONFIRMED').length}
          </div>
          <div className="text-[11px] text-emerald-800 font-medium mt-1">Issued e-tickets</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Support Inquiries
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-950 font-brand">
            {tickets.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Platform resolutions</div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 space-x-6 text-xs sm:text-sm font-bold overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview & Active Offers', icon: LayoutDashboard },
          { key: 'groups', label: 'My Travel Groups', icon: Users },
          { key: 'bookings', label: 'Bookings & E-Tickets', icon: Ticket },
          { key: 'saved_routes', label: 'Saved Route Alerts', icon: Bookmark },
          { key: 'support', label: 'Help & Support', icon: HelpCircle },
          { key: 'profile', label: 'Profile & Settings', icon: UserIcon }
        ].map((t) => {
          const isAct = activeTab === t.key;
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as any)}
              className={`pb-3 flex items-center gap-2 border-b-2 transition ${
                isAct
                  ? 'border-brand-saffron text-brand-midnight'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & ACTIVE OFFERS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Active Offers Ready to Accept */}
          <div>
            <h3 className="text-base font-extrabold text-brand-midnight font-brand mb-4">
              Negotiated Offers Available for Your Groups
            </h3>

            {joinedGroups.some((j) => j.group.offers && j.group.offers.length > 0) ? (
              <div className="space-y-4">
                {joinedGroups
                  .filter((j) => j.group.offers && j.group.offers.length > 0)
                  .map((j) => {
                    const offer = j.group.offers[0];
                    return (
                      <div
                        key={offer.id}
                        className="p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-brand-mint rounded-2xl border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white uppercase">
                              Active Offer
                            </span>
                            <span className="text-xs font-bold text-brand-midnight">{j.group.originCity} → {j.group.destinationCity}</span>
                          </div>
                          <h4 className="text-base font-extrabold text-emerald-950 font-brand mt-1">
                            {offer.title}
                          </h4>
                          <p className="text-xs text-slate-600 mt-0.5">{offer.summaryTerms}</p>
                        </div>

                        <div className="flex items-center gap-4 self-end sm:self-auto">
                          <div className="text-right">
                            <div className="text-lg font-extrabold text-emerald-950 font-brand">
                              ₹{offer.offerPerPaxFare.toLocaleString('en-IN')}/pax
                            </div>
                            <div className="text-[11px] text-emerald-700 font-bold">
                              Save ₹{(offer.originalRetailPerPax - offer.offerPerPaxFare).toLocaleString('en-IN')}
                            </div>
                          </div>

                          <Link
                            to={`/groups/${j.group.id}`}
                            className="px-4 py-2.5 rounded-xl bg-brand-midnight text-white text-xs font-bold hover:bg-brand-teal transition shadow-sm"
                          >
                            Review & Book
                          </Link>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                No active carrier offers awaiting checkout right now. When your groups reach their thresholds and negotiations conclude, offers will appear here!
              </div>
            )}
          </div>

          {/* Quick Groups Snapshot */}
          <div>
            <h3 className="text-base font-extrabold text-brand-midnight font-brand mb-4">
              Your Active Travel Groups
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {joinedGroups.slice(0, 4).map((j, idx) => (
                <div key={idx} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-card flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-brand-midnight">
                      {j.group.originCity} → {j.group.destinationCity}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {j.group.travelDate} • Registered as {j.participation.stage} ({j.participation.passengerCount} pax)
                    </div>
                  </div>
                  <Link
                    to={`/groups/${j.group.id}`}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-midnight text-xs font-bold"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY TRAVEL GROUPS */}
      {activeTab === 'groups' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-brand-midnight font-brand mb-3">
              Groups You Joined ({joinedGroups.length})
            </h3>
            {joinedGroups.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
                You haven't joined any travel groups yet. <Link to="/discover" className="text-brand-teal font-bold underline">Discover groups now</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {joinedGroups.map((j, i) => (
                  <div key={i} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-brand-midnight text-sm">
                          {j.group.originCity} → {j.group.destinationCity}
                        </span>
                        <StatusBadge status={j.group.status} size="sm" />
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Travel Date: {j.group.travelDate} • Target Budget: ₹{j.participation.maxBudgetPerPax.toLocaleString('en-IN')}/pax
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        j.participation.stage === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        Stage: {j.participation.stage} ({j.participation.passengerCount} pax)
                      </span>
                      <Link
                        to={`/groups/${j.group.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-midnight text-white text-xs font-bold hover:bg-brand-teal transition"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-base font-extrabold text-brand-midnight font-brand mb-3">
              Groups You Organized ({createdGroups.length})
            </h3>
            {createdGroups.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
                You haven't created any travel groups yet.
              </div>
            ) : (
              <div className="space-y-3">
                {createdGroups.map((g) => (
                  <div key={g.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-brand-midnight text-sm">
                          {g.groupCode}: {g.originCity} → {g.destinationCity}
                        </span>
                        <StatusBadge status={g.status} size="sm" />
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Date: {g.travelDate} • Threshold: {g.minThreshold} Passengers Minimum
                      </div>
                    </div>

                    <Link
                      to={`/groups/${g.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-brand-midnight text-xs font-bold hover:bg-slate-200 transition self-start sm:self-auto"
                    >
                      Manage Group
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BOOKINGS & E-TICKETS */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-extrabold text-brand-midnight font-brand">
              Confirmed Travel Bookings ({bookings.length})
            </h3>
            <span className="text-xs text-slate-400">Simulated Verified Tickets</span>
          </div>

          {bookings.length === 0 ? (
            <div className="p-10 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
              No confirmed bookings yet. When you accept an active group offer and complete checkout, your e-tickets will be listed here.
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => {
                const ticketData = b.ticketDetailsJson ? JSON.parse(b.ticketDetailsJson) : {};
                return (
                  <div
                    key={b.id}
                    className="p-6 bg-white rounded-3xl border border-slate-200 shadow-card space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-brand-midnight text-white">
                            REF: {b.bookingReference}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                            {b.status}
                          </span>
                        </div>
                        <h4 className="text-lg font-extrabold text-brand-midnight font-brand mt-1">
                          {b.group?.originCity} → {b.group?.destinationCity}
                        </h4>
                        <div className="text-xs text-slate-500">
                          Date: {b.group?.travelDate} • {b.passengerCount} Passenger{b.passengerCount > 1 ? 's' : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-lg font-extrabold text-brand-midnight font-brand">
                            ₹{b.totalPaid.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[10px] text-slate-400">Paid via Simulated Razorpay</div>
                        </div>

                        <button
                          onClick={() => setViewTicketBooking(b)}
                          className="px-4 py-2 rounded-xl bg-brand-midnight text-white text-xs font-bold hover:bg-brand-teal transition flex items-center gap-1.5"
                        >
                          <Ticket className="w-3.5 h-3.5 text-brand-saffron" />
                          <span>View E-Ticket</span>
                        </button>
                      </div>
                    </div>

                    {/* Ticket details summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-brand-cloud p-3.5 rounded-2xl">
                      <div>
                        <div className="text-slate-400 font-semibold">Carrier / Flight</div>
                        <div className="font-extrabold text-brand-midnight">{ticketData.providerName || 'Carrier'} {ticketData.flightNumber || ''}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold">Airline PNR</div>
                        <div className="font-extrabold text-emerald-950 font-mono">{ticketData.pnr || '6E-CONFIRMED'}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold">Allocated Berths / Seats</div>
                        <div className="font-extrabold text-brand-midnight">{ticketData.allocatedSeats?.join(', ') || 'Assigned at check-in'}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold">Cancellation Policy</div>
                        <div className="font-semibold text-slate-600">Standard bulk terms apply</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: SAVED ROUTE DEMAND ALERTS */}
      {activeTab === 'saved_routes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-slate-200 shadow-card">
              <h3 className="text-base font-extrabold text-brand-midnight font-brand mb-2 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-brand-saffron" />
                <span>Subscribe to Route Demand Alerts</span>
              </h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Traveling on a route without enough active groups? Save the corridor to receive automated notifications as soon as collective travel demand builds up.
              </p>

              {saveRouteMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{saveRouteMsg}</span>
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newOrigin || !newDestination) {
                    alert('Please specify both Origin and Destination cities');
                    return;
                  }
                  setSaveRouteLoading(true);
                  setSaveRouteMsg(null);
                  try {
                    const res = await api.saveRoute({
                      originCity: newOrigin,
                      destinationCity: newDestination,
                      preferredMode: newMode,
                      alertThresholdPax: newThresholdPax
                    });
                    setSavedRoutes([res.savedRoute, ...savedRoutes.filter(r => r.id !== res.savedRoute.id)]);
                    setSaveRouteMsg('Route alert subscription saved successfully!');
                    setNewOrigin('');
                    setNewDestination('');
                  } catch (err: any) {
                    alert(err.message || 'Failed to save route preference');
                  } finally {
                    setSaveRouteLoading(false);
                  }
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Origin City</label>
                  <input
                    type="text"
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    placeholder="e.g. Pune"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Destination City</label>
                  <input
                    type="text"
                    value={newDestination}
                    onChange={(e) => setNewDestination(e.target.value)}
                    placeholder="e.g. Lucknow"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase mb-1">Preferred Mode</label>
                    <select
                      value={newMode}
                      onChange={(e) => setNewMode(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    >
                      <option value="ANY">Any Mode</option>
                      <option value="FLIGHT">Flight</option>
                      <option value="TRAIN">Train</option>
                      <option value="BUS">Bus</option>
                      <option value="PRIVATE_CHARTER">Fleet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 uppercase mb-1">Alert Threshold Pax</label>
                    <input
                      type="number"
                      min={5}
                      max={100}
                      value={newThresholdPax}
                      onChange={(e) => setNewThresholdPax(parseInt(e.target.value) || 20)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saveRouteLoading}
                  className="w-full py-2.5 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold flex items-center justify-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>{saveRouteLoading ? 'Saving...' : 'Add Route Alert'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-base font-extrabold text-brand-midnight font-brand">
                Your Monitored Corridors ({savedRoutes.length})
              </h3>
              {savedRoutes.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-3xl border border-slate-200 text-center text-xs text-slate-400 space-y-2">
                  <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
                  <div>No saved route subscriptions yet.</div>
                  <div className="text-[11px] text-slate-400">Save your festival travel corridor to get alerted when groups form.</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedRoutes.map((r) => (
                    <div key={r.id} className="p-4 bg-white rounded-2xl border border-slate-200 text-xs flex justify-between items-center shadow-sm">
                      <div className="space-y-1">
                        <div className="font-extrabold text-brand-midnight text-sm">
                          {r.originCity} → {r.destinationCity}
                        </div>
                        <div className="text-slate-500 text-[11px] flex gap-3">
                          <span>Mode: <strong className="text-slate-700">{r.preferredMode}</strong></span>
                          <span>Alert at: <strong className="text-emerald-700">{r.alertThresholdPax} pax</strong></span>
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          if (!confirm(`Delete route alert for ${r.originCity} → ${r.destinationCity}?`)) return;
                          try {
                            await api.deleteSavedRoute(r.id);
                            setSavedRoutes(savedRoutes.filter((sr) => sr.id !== r.id));
                          } catch (err: any) {
                            alert(err.message || 'Failed to remove saved route');
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Remove Alert"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SUPPORT & COMPLAINTS */}
      {activeTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-card space-y-4">
            <h3 className="text-base font-extrabold text-brand-midnight font-brand">
              Submit a Support Query / Refund Request
            </h3>

            {ticketSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{ticketSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Category</label>
                <select
                  value={ticketCategory}
                  onChange={(e: any) => setTicketCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="GROUP_QUERY">Group Query / Passenger Inquiry</option>
                  <option value="BOOKING">Booking Issue</option>
                  <option value="REFUND">Refund Request</option>
                  <option value="COMPLAINT">Carrier Complaint</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="e.g. Question regarding luggage limits for Diwali flight"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Details & Message</label>
                <textarea
                  rows={4}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Please provide specifics of your query..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={ticketSubmitting}
                className="w-full py-2.5 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold transition shadow-sm flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{ticketSubmitting ? 'Submitting...' : 'Submit Support Ticket'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-base font-extrabold text-brand-midnight font-brand">
              Your Support History ({tickets.length})
            </h3>
            {tickets.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
                No past support tickets.
              </div>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 bg-white rounded-2xl border border-slate-200 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-brand-midnight">{t.ticketNumber} • {t.subject}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{t.message}</p>
                    {t.adminResponse && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-brand-midnight">
                        <strong>Admin Response:</strong> {t.adminResponse}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: PROFILE & SETTINGS */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card space-y-6">
          <h3 className="text-base font-extrabold text-brand-midnight font-brand">
            Passenger Profile Settings
          </h3>

          {profileSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Profile details updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Home / Base City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Preferred Transport Mode</label>
                <select
                  value={preferredTransport}
                  onChange={(e) => setPreferredTransport(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="ANY">Any / Multi-Modal</option>
                  <option value="FLIGHT">Flight</option>
                  <option value="TRAIN">Rail / Train</option>
                  <option value="BUS">AC Sleeper Bus</option>
                  <option value="PRIVATE_CHARTER">Private Fleet</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">About / Travel Context</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. Regular festive traveller between Bangalore and North India..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="px-6 py-2.5 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold transition shadow-sm"
            >
              {profileSaving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}

      {/* E-TICKET RECEIPT MODAL */}
      {viewTicketBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-brand-midnight text-white p-6 relative">
              <button
                onClick={() => setViewTicketBooking(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white"
              >
                ✕
              </button>
              <div className="text-xs font-bold uppercase tracking-widest text-brand-saffron">
                Official Travel E-Ticket
              </div>
              <h3 className="text-xl font-extrabold font-brand mt-1">
                {viewTicketBooking.group?.originCity} → {viewTicketBooking.group?.destinationCity}
              </h3>
              <p className="text-xs text-slate-300">
                Booking Reference: {viewTicketBooking.bookingReference}
              </p>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-950 flex justify-between items-center">
                <div>
                  <div className="text-[10px] uppercase font-bold text-emerald-700">Issued Carrier PNR</div>
                  <div className="text-lg font-mono font-extrabold">
                    {JSON.parse(viewTicketBooking.ticketDetailsJson || '{}').pnr || '6E9842'}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold text-[11px]">
                  VERIFIED TICKET
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400">Travel Date:</span>
                  <div className="font-bold text-brand-midnight">{viewTicketBooking.group?.travelDate}</div>
                </div>
                <div>
                  <span className="text-slate-400">Total Passengers:</span>
                  <div className="font-bold text-brand-midnight">{viewTicketBooking.passengerCount} Seats</div>
                </div>
                <div>
                  <span className="text-slate-400">Allocated Seats:</span>
                  <div className="font-bold text-brand-midnight">
                    {JSON.parse(viewTicketBooking.ticketDetailsJson || '{}').allocatedSeats?.join(', ') || '12A, 12B'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Total Settled:</span>
                  <div className="font-bold text-brand-midnight">₹{viewTicketBooking.totalPaid.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 leading-relaxed">
                *Present this digital voucher and valid photo government ID (Aadhaar / Voter ID / Passport) at the carrier departure terminal.
              </div>
            </div>

            <div className="p-6 pt-0 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <button
                onClick={() => setViewTicketBooking(null)}
                className="px-5 py-2 rounded-xl bg-brand-midnight text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

