import React, { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, AlertCircle, CreditCard, Smartphone, Building, Loader2 } from 'lucide-react';
import { GroupOffer, TravelGroup } from '../types/index.js';
import { api } from '../services/api.js';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer: GroupOffer;
  group: TravelGroup;
  initialPaxCount?: number;
  onPaymentSuccess: (booking: any) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  offer,
  group,
  initialPaxCount = 1,
  onPaymentSuccess
}) => {
  const [paxCount, setPaxCount] = useState<number>(initialPaxCount);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [upiId, setUpiId] = useState('traveller@okhdfcbank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const baseFare = offer.offerPerPaxFare * paxCount;
  const bookingFee = offer.bookingFeePerPax * paxCount;
  const totalAmount = baseFare + bookingFee;
  const savings = Math.max(0, (offer.originalRetailPerPax - offer.offerPerPaxFare) * paxCount);

  const handleSimulatePayment = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      // Simulate realistic network gateway handshake delay
      await new Promise((r) => setTimeout(r, 1200));

      const res = await api.checkoutBooking({
        groupId: group.id,
        offerId: offer.id,
        passengerCount: paxCount,
        paymentMethod,
        passengerDetails: Array.from({ length: paxCount }, (_, i) => ({
          fullName: `Passenger ${i + 1}`,
          age: 26 + i,
          gender: i % 2 === 0 ? 'Male' : 'Female'
        }))
      });

      onPaymentSuccess(res.booking);
    } catch (err: any) {
      setError(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="bg-brand-midnight text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-saffron/20 text-brand-saffron text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Razorpay Test Simulation
          </div>

          <h3 className="text-xl font-extrabold font-brand">
            Confirm Group Booking
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            {group.originCity} → {group.destinationCity} ({new Date(group.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Passenger Count Selector */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <div className="text-xs font-bold text-brand-midnight">Tickets to Book</div>
              <div className="text-[11px] text-slate-500">Negotiated seat allocation</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaxCount((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center shadow-sm"
              >
                -
              </button>
              <span className="w-8 text-center font-extrabold text-brand-midnight">{paxCount}</span>
              <button
                type="button"
                onClick={() => setPaxCount((p) => Math.min(6, p + 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center shadow-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Fare Summary Breakdown */}
          <div className="p-4 bg-brand-cloud rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Negotiated Base Fare ({paxCount} × ₹{offer.offerPerPaxFare.toLocaleString('en-IN')})</span>
              <span className="font-semibold text-brand-midnight">₹{baseFare.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Routogether Facilitation Fee (₹{offer.bookingFeePerPax} / pax)</span>
              <span className="font-semibold text-brand-midnight">₹{bookingFee.toLocaleString('en-IN')}</span>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold pt-1 border-t border-slate-200">
                <span>You Save Collective Amount:</span>
                <span>-₹{savings.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-brand-midnight pt-2 border-t border-slate-300">
              <span>Total Payable</span>
              <span className="text-brand-saffronDark text-base">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Test Payment Instrument
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'UPI'
                    ? 'border-brand-saffron bg-amber-50/50 text-brand-midnight ring-2 ring-brand-saffron/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-4 h-4 text-brand-saffron" />
                <span>UPI (Instant)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'CARD'
                    ? 'border-brand-saffron bg-amber-50/50 text-brand-midnight ring-2 ring-brand-saffron/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4 text-brand-teal" />
                <span>Test Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('NETBANKING')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                  paymentMethod === 'NETBANKING'
                    ? 'border-brand-saffron bg-amber-50/50 text-brand-midnight ring-2 ring-brand-saffron/20'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Building className="w-4 h-4 text-sky-600" />
                <span>Netbanking</span>
              </button>
            </div>

            {paymentMethod === 'UPI' && (
              <div className="mt-3">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-saffron focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Test virtual payment address prefilled</span>
              </div>
            )}
          </div>

          {/* Sandbox Notice Banner */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Demonstration Environment:</strong> Clicking Pay will simulate instant payment success via Razorpay sandbox and automatically issue a validated ticket with PNR. No real money will be charged.
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-6 pt-0 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSimulatePayment}
            disabled={isProcessing}
            className="px-6 py-2.5 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold text-sm transition shadow-md flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing Gateway...</span>
              </>
            ) : (
              <span>Pay ₹{totalAmount.toLocaleString('en-IN')} & Confirm</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

