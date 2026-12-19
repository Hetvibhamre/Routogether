import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { 
  Ticket, CheckCircle2, ArrowRight, Printer, AlertCircle, 
  ShieldCheck, RefreshCw, Plane, Bus, Train, Calendar, User 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

export const BookingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isNewConfirmation = searchParams.get('confirmed') === 'true';

  const [booking, setBooking] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refund state
  const [refundReason, setRefundReason] = useState('');
  const [refundSubmitting, setRefundSubmitting] = useState(false);
  const [refundNotice, setRefundNotice] = useState<string | null>(null);

  const fetchBooking = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.getBookingDetails(id);
      setBooking(res.booking);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve booking.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setRefundSubmitting(true);
    try {
      const res = await api.requestRefund({
        bookingId: id,
        reason: refundReason
      });
      setRefundNotice(res.message);
      await fetchBooking();
    } catch (err: any) {
      alert(err.message || 'Refund processing failed');
    } finally {
      setRefundSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full animate-spin mb-3" />
        <div className="text-sm font-bold text-brand-midnight">Loading Booking & Ticket Records...</div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-brand-midnight">Booking Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">{error || 'Booking reference could not be verified.'}</p>
        <Link to="/dashboard" className="mt-4 inline-block px-4 py-2 bg-brand-midnight text-white text-xs rounded-xl font-bold">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const ticketData = booking.ticketDetailsJson ? JSON.parse(booking.ticketDetailsJson) : {};

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {isNewConfirmation && (
        <div className="p-6 bg-emerald-50 border border-emerald-300 rounded-3xl text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base font-brand">Booking Confirmed!</h3>
              <p className="text-xs text-emerald-800">
                Your group tickets have been issued under collective reference <strong>{booking.bookingReference}</strong>.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-white text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold hover:bg-emerald-100 self-start sm:self-auto"
          >
            My Dashboard
          </Link>
        </div>
      )}

      {/* Main E-Ticket Display Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated overflow-hidden">
        {/* Top Header */}
        <div className="bg-brand-midnight text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-saffron bg-brand-saffron/20 px-2.5 py-0.5 rounded-full">
                ROUTOGETHER E-TICKET
              </span>
              <span className="text-xs text-emerald-300 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-brand">
              {booking.group?.originCity} → {booking.group?.destinationCity}
            </h1>
            <div className="text-xs text-slate-300 mt-0.5">
              Ref: <span className="font-mono font-bold text-white">{booking.bookingReference}</span>
            </div>
          </div>

          <div className="text-right self-start sm:self-auto">
            <div className="text-xs text-slate-400">Total Settled</div>
            <div className="text-2xl font-extrabold text-white font-brand">
              ₹{booking.totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-brand-mint font-medium">{booking.passengerCount} Seats Reserved</div>
          </div>
        </div>

        {/* E-Ticket Core Details */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* PNR Banner */}
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-emerald-700">Airline / Carrier PNR</div>
              <div className="text-2xl font-mono font-extrabold text-emerald-950">
                {ticketData.pnr || '6E-CONFIRMED'}
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="text-slate-500">Carrier:</span>
              <div className="font-bold text-brand-midnight">{ticketData.providerName || 'Airline Network'}</div>
            </div>
          </div>

          {/* Passenger Roster */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Passenger Seat Assignments
            </h4>
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl p-2">
              {ticketData.passengers?.map((p: any, idx: number) => (
                <div key={idx} className="py-2 px-3 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold text-brand-midnight">{p.fullName}</span>
                    <span className="text-slate-400">({p.gender}, {p.age} yrs)</span>
                  </div>
                  <span className="font-mono font-bold text-brand-teal">
                    {ticketData.allocatedSeats?.[idx] || `Seat ${12 + idx}A`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Schedule Breakdown */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-brand-cloud p-4 rounded-2xl">
            <div>
              <span className="text-slate-400 font-semibold">Travel Date:</span>
              <div className="font-bold text-brand-midnight mt-0.5">{booking.group?.travelDate}</div>
            </div>
            <div>
              <span className="text-slate-400 font-semibold">Payment Status:</span>
              <div className="font-bold text-emerald-700 mt-0.5">Paid via Simulated Gateway</div>
            </div>
          </div>

          {/* Actions: Print or Refund */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Print Boarding Voucher</span>
            </button>

            {booking.status === 'CONFIRMED' && (
              <form onSubmit={handleRefund} className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  required
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Reason for cancellation..."
                  className="px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={refundSubmitting}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200"
                >
                  {refundSubmitting ? 'Processing...' : 'Request Refund'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

