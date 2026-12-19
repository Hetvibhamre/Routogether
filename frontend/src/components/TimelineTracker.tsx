import React from 'react';
import { 
  PlusCircle, Users, Target, MessageSquare, 
  FileText, Sparkles, CheckCircle2, AlertTriangle, XCircle 
} from 'lucide-react';

interface TimelineTrackerProps {
  currentStatus: string;
}

export const TimelineTracker: React.FC<TimelineTrackerProps> = ({ currentStatus }) => {
  const steps = [
    { key: 'CREATED', label: 'Created', icon: PlusCircle, desc: 'Group initiated by organizer' },
    { key: 'COLLECTING', label: 'Collecting', icon: Users, desc: 'Gathering interested & committed travellers' },
    { key: 'THRESHOLD_REACHED', label: 'Threshold Met', icon: Target, desc: 'Passenger threshold reached to unlock negotiation' },
    { key: 'NEGOTIATION_INITIATED', label: 'Negotiating', icon: MessageSquare, desc: 'Bulk desk enquiry sent to airline/bus operators' },
    { key: 'QUOTE_RECEIVED', label: 'Quote Received', icon: FileText, desc: 'Carrier provided formal bulk pricing' },
    { key: 'OFFER_SENT', label: 'Offer Active', icon: Sparkles, desc: 'Negotiated offer published to passengers' },
    { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2, desc: 'Seats booked & carrier PNR issued' }
  ];

  const statusOrder: Record<string, number> = {
    CREATED: 0,
    COLLECTING: 1,
    THRESHOLD_REACHED: 2,
    NEGOTIATION_INITIATED: 3,
    QUOTE_RECEIVED: 4,
    OFFER_SENT: 5,
    BOOKING_IN_PROGRESS: 5,
    CONFIRMED: 6,
    CLOSED: 6,
    CANCELLED: -1
  };

  const currentIndex = statusOrder[currentStatus] ?? 1;
  const isCancelled = currentStatus === 'CANCELLED';

  if (isCancelled) {
    return (
      <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-800">
        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
        <div>
          <strong className="block text-sm">Group Cancelled</strong>
          This collective journey was concluded or cancelled before reaching the final booking stage.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-4 px-2">
      <div className="flex items-center justify-between relative">
        {/* Horizontal background track line */}
        <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-1 bg-slate-200 -z-0" />
        
        {/* Active progress fill */}
        <div 
          className="absolute top-1/2 left-4 -translate-y-1/2 h-1 bg-brand-teal transition-all duration-500 -z-0"
          style={{ width: `${Math.min(100, Math.max(0, (currentIndex / (steps.length - 1)) * 100))}%` }}
        />

        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10 group">
              <div 
                className={`w-9 h-9 rounded-full flex items-center justify-center transition shadow-sm ${
                  isCurrent
                    ? 'bg-brand-saffron text-brand-midnight ring-4 ring-brand-saffron/30 scale-110 font-bold'
                    : isDone
                    ? 'bg-brand-teal text-white'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <span className={`text-[10px] sm:text-xs font-bold mt-2 text-center whitespace-nowrap hidden sm:block ${
                isCurrent 
                  ? 'text-brand-saffronDark font-extrabold' 
                  : isDone 
                  ? 'text-brand-midnight' 
                  : 'text-slate-600'
              }`}>
                {step.label}
              </span>

              {/* Tooltip on hover */}
              <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-slate-900 text-white text-[10px] px-2.5 py-1 rounded-md shadow-lg whitespace-nowrap z-20">
                {step.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

