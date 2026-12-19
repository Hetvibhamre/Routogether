import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Plane, Bus, Train, Users, Calendar, ArrowRight, ShieldCheck, 
  Sparkles, Share2, AlertCircle, CheckCircle2, Clock, Check, LogIn, Lock
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.js';
import { PaymentModal } from '../components/PaymentModal.js';
import { TimelineTracker } from '../components/TimelineTracker.js';
import { TravelGroup, GroupOffer } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

export const GroupDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState<TravelGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Participation action modal / form state
  const [selectedStage, setSelectedStage] = useState<'INTERESTED' | 'COMMITTED'>('COMMITTED');
  const [paxCount, setPaxCount] = useState<number>(1);
  const [maxBudget, setMaxBudget] = useState<number>(7500);
  const [submittingAction, setSubmittingAction] = useState(false);

  // Payment Checkout Modal state
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedOfferForCheckout, setSelectedOfferForCheckout] = useState<GroupOffer | null>(null);

  // Share feedback
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchGroup = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.getGroupById(id);
      setGroup(res.group);
      if (res.group.targetBudgetPerPax) {
        setMaxBudget(res.group.targetBudgetPerPax);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve travel group.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, [id]);

  const handleJoinAction = async (stage: 'INTERESTED' | 'COMMITTED') => {
    if (!user) {
      navigate(`/auth?mode=login&redirect=/groups/${id}`);
      return;
    }

    setSubmittingAction(true);
    setActionSuccess(null);
    try {
      await api.joinGroup(id!, {
        stage,
        passengerCount: paxCount,
        maxBudgetPerPax: maxBudget,
        flexibleDates: true
      });
      setActionSuccess(`Successfully registered as ${stage} passenger!`);
      await fetchGroup();
    } catch (err: any) {
      setError(err.message || 'Failed to update participation.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('Are you sure you want to withdraw from this travel group?')) return;
    try {
      await api.leaveGroup(id!);
      setActionSuccess('You have withdrawn from the travel group.');
      await fetchGroup();
    } catch (err: any) {
      setError(err.message || 'Failed to leave group.');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin mb-3" />
        <div className="text-sm font-bold text-brand-midnight">Loading Travel Group...</div>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-brand-midnight">Travel Group Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">{error || 'This group may have been cancelled or removed.'}</p>
        <Link to="/discover" className="mt-5 inline-block px-5 py-2.5 rounded-xl bg-brand-midnight text-white text-xs font-bold">
          Back to Discovery
        </Link>
      </div>
    );
  }

  const activeOffer = group.offers?.find((o) => o.status === 'ACTIVE') || group.activeOffer;
  const committedPax = group.passengerStats.committed;
  const confirmedPax = group.passengerStats.confirmed;
  const interestedPax = group.passengerStats.interested;
  const totalCommitted = committedPax + confirmedPax;
  const progress = group.passengerStats.progressPercent;
  const isUserJoined = !!group.userParticipation;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Share */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Link to="/discover" className="hover:text-brand-midnight">Discovery</Link>
          <span>/</span>
          <span className="font-bold text-brand-midnight">{group.groupCode}</span>
        </div>

        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm self-start sm:self-auto"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-brand-teal" />
              <span>Share Group</span>
            </>
          )}
        </button>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main Group Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-elevated">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">
                {group.preferredTransport}
              </span>
              <StatusBadge status={group.status} size="lg" />
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-brand-midnight font-brand">
              {group.originCity} <span className="text-brand-teal">→</span> {group.destinationCity}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              {group.description}
            </p>
          </div>

          {/* Pricing Highlight Pill */}
          <div className="bg-brand-cloud p-4 rounded-2xl border border-slate-200/80 text-right min-w-[200px]">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {activeOffer ? 'Confirmed Negotiated Rate' : 'Target Collective Fare'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-brand-midnight font-brand">
              ₹{Math.round(activeOffer?.offerPerPaxFare || group.estimatedGroupFare || group.targetBudgetPerPax).toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-400 line-through">
              Retail Solo: ₹{Math.round(group.estIndividualFare).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Route Metadata Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-100 text-xs">
          <div>
            <div className="text-slate-400 font-semibold mb-1">Departure Date</div>
            <div className="font-extrabold text-brand-midnight text-sm flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-brand-teal" />
              {new Date(group.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            {group.dateFlexibilityDays > 0 && (
              <span className="text-[10px] text-slate-500">±{group.dateFlexibilityDays} day(s) flex</span>
            )}
          </div>

          <div>
            <div className="text-slate-400 font-semibold mb-1">Time Slot</div>
            <div className="font-extrabold text-brand-midnight text-sm flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-saffron" />
              {group.departureTimeSlot}
            </div>
          </div>

          <div>
            <div className="text-slate-400 font-semibold mb-1">Group Threshold</div>
            <div className="font-extrabold text-brand-midnight text-sm">
              {group.minThreshold} Passengers Minimum
            </div>
            <span className="text-[10px] text-slate-500">To unlock carrier negotiation</span>
          </div>

          <div>
            <div className="text-slate-400 font-semibold mb-1">Created By</div>
            <div className="font-bold text-brand-midnight text-sm">
              {group.creator?.fullName || 'Travel Organizer'}
            </div>
            <span className="text-[10px] text-slate-500">Verified Platform User</span>
          </div>
        </div>

        {/* Visual Lifecycle Progression Timeline */}
        <div className="py-4 border-b border-slate-100">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Group Lifecycle Stage
          </div>
          <TimelineTracker currentStatus={group.status} />
        </div>

        {/* 3-STAGE PARTICIPATION TRACKER */}
        <div className="py-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-brand-midnight uppercase tracking-wider">
                Passenger Participation Progress
              </h3>
              <p className="text-xs text-slate-500">
                {totalCommitted} committed / confirmed of {group.minThreshold} target seats
              </p>
            </div>
            <span className="text-sm font-extrabold text-brand-teal">{progress}% threshold met</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden flex shadow-inner">
            <div
              style={{ width: `${Math.min(100, (confirmedPax / group.minThreshold) * 100)}%` }}
              className="bg-emerald-500 h-full transition-all"
            />
            <div
              style={{ width: `${Math.min(100 - (confirmedPax / group.minThreshold) * 100, (committedPax / group.minThreshold) * 100)}%` }}
              className="bg-brand-saffron h-full transition-all"
            />
          </div>

          {/* 3 Stages Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
              <div className="font-bold text-slate-700 flex items-center justify-between">
                <span>1. Interested</span>
                <span className="text-slate-500 font-extrabold">{interestedPax} pax</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Exploring travel route. No financial commitment.
              </div>
            </div>

            <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-brand-saffron/40 text-xs">
              <div className="font-bold text-brand-midnight flex items-center justify-between">
                <span>2. Committed</span>
                <span className="text-brand-saffronDark font-extrabold">{committedPax} pax</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Pledged intention to purchase within target budget.
              </div>
            </div>

            <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-300 text-xs">
              <div className="font-bold text-emerald-950 flex items-center justify-between">
                <span>3. Confirmed</span>
                <span className="text-emerald-700 font-extrabold">{confirmedPax} pax</span>
              </div>
              <div className="text-[11px] text-emerald-800 mt-1">
                Accepted offer, paid & tickets confirmed.
              </div>
            </div>
          </div>
        </div>

        {/* ACTIVE NEGOTIATED OFFER (IF OFFER SENT / ACTIVE) */}
        {activeOffer && (
          <div className="p-6 bg-gradient-to-r from-emerald-50 via-teal-50 to-brand-mint rounded-2xl border border-emerald-300 relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Negotiated Group Offer Active!
                </span>
                <h3 className="text-xl font-extrabold text-emerald-950 font-brand">
                  {activeOffer.title}
                </h3>
                <p className="text-xs text-slate-700 mt-1 max-w-lg">
                  {activeOffer.summaryTerms}
                </p>
                <div className="flex items-center gap-4 text-xs font-semibold text-emerald-900 mt-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    Expires: {new Date(activeOffer.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                  <span>•</span>
                  <span>Facilitation Fee: ₹{activeOffer.bookingFeePerPax}/pax</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-emerald-950 font-brand">
                    ₹{activeOffer.offerPerPaxFare.toLocaleString('en-IN')} <span className="text-xs text-slate-500 font-normal">/ pax</span>
                  </div>
                  <div className="text-xs text-emerald-700 font-bold">
                    Saves ~₹{(activeOffer.originalRetailPerPax - activeOffer.offerPerPaxFare).toLocaleString('en-IN')} per seat
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!user) {
                      navigate(`/auth?mode=login&redirect=/groups/${id}`);
                      return;
                    }
                    setSelectedOfferForCheckout(activeOffer);
                    setIsPaymentOpen(true);
                  }}
                  className="px-6 py-3 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold text-sm transition shadow-md flex items-center gap-2"
                >
                  <span>Accept Offer & Book Seat</span>
                  <ArrowRight className="w-4 h-4 text-brand-saffron" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* USER PARTICIPATION & ACTION PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Participation Actions */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-6">
          <h3 className="text-base font-extrabold text-brand-midnight font-brand">
            Your Participation in this Group
          </h3>

          {isUserJoined ? (
            <div className="p-5 bg-brand-cloud rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500">Current Registered Status:</span>
                  <div className="text-sm font-extrabold text-brand-midnight">
                    Stage {group.userParticipation?.stage} ({group.userParticipation?.passengerCount} passenger{group.userParticipation && group.userParticipation.passengerCount > 1 ? 's' : ''})
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Enrolled
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-200">
                <span>Target Cap: ₹{group.userParticipation?.maxBudgetPerPax.toLocaleString('en-IN')}/pax</span>
                {group.userParticipation?.stage !== 'CONFIRMED' && (
                  <button
                    onClick={handleLeaveGroup}
                    className="text-rose-600 hover:text-rose-800 font-bold"
                  >
                    Withdraw from Group
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Join {group.passengers?.length || 0} other travellers on this corridor. Choose your level of engagement:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedStage('INTERESTED')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    selectedStage === 'INTERESTED'
                      ? 'border-brand-teal bg-teal-50/50 ring-2 ring-brand-teal/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-extrabold text-brand-midnight text-sm">Stage 1: Express Interest</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Free exploration. Receive email/SMS updates as group approaches threshold.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStage('COMMITTED')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    selectedStage === 'COMMITTED'
                      ? 'border-brand-saffron bg-amber-50/50 ring-2 ring-brand-saffron/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-extrabold text-brand-midnight text-sm">Stage 2: Commit to Buy</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Pledge to book if carrier offer is at or below your target budget.
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Number of Seats
                  </label>
                  <select
                    value={paxCount}
                    onChange={(e) => setPaxCount(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-medium"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n} Passenger{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Max Budget / Pax (₹)
                  </label>
                  <input
                    type="number"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-medium"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={submittingAction}
                onClick={() => handleJoinAction(selectedStage)}
                className="w-full py-3 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                {submittingAction ? (
                  <span>Registering...</span>
                ) : (
                  <span>Join as {selectedStage === 'COMMITTED' ? 'Committed Passenger' : 'Interested Passenger'}</span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Transparent Privacy & Passenger Roster */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-xs font-extrabold text-brand-midnight uppercase tracking-wider">
              Sanitized Passenger List
            </h4>
            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
              <Lock className="w-3 h-3 text-brand-teal" /> Privacy Protected
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Contact emails and phone numbers are strictly private. Displaying verified traveller handles:
          </p>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {group.passengers && group.passengers.length > 0 ? (
              group.passengers.map((p, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-xl text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-brand-midnight text-white flex items-center justify-center text-[10px] font-bold">
                      {p.user.fullName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-brand-midnight">{p.user.fullName}</div>
                      <div className="text-[10px] text-slate-400">{p.user.city || 'India'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      p.stage === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800' : p.stage === 'COMMITTED' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {p.stage} ({p.passengerCount} pax)
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-400 py-3 text-center">No other passengers yet</div>
            )}
          </div>

          {/* IRCTC & Flight Policy Footnote */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            <strong>Group Status Note:</strong> Provider negotiations are executed once the committed count reaches {group.minThreshold} seats. Carrier group fares are subject to ticket availability and flight desk approval.
          </div>
        </div>
      </div>

      {/* Simulated Razorpay Checkout Modal */}
      {selectedOfferForCheckout && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          offer={selectedOfferForCheckout}
          group={group}
          initialPaxCount={group.userParticipation?.passengerCount || 1}
          onPaymentSuccess={(booking) => {
            setIsPaymentOpen(false);
            navigate(`/bookings/${booking.id}?confirmed=true`);
          }}
        />
      )}
    </div>
  );
};

