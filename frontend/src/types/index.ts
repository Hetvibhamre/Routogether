export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ADMIN' | 'OPS_MANAGER';
  phone?: string;
  city?: string;
  avatarUrl?: string;
  profile?: {
    bio?: string;
    preferredTransport?: string;
    travelFrequency?: string;
    emergencyContact?: string;
    verifiedIdentity?: boolean;
  };
  stats?: {
    joinedGroupsCount: number;
    createdGroupsCount: number;
    confirmedBookingsCount: number;
    unreadNotificationsCount: number;
  };
}

export interface TravelGroup {
  id: string;
  groupCode: string;
  title: string;
  originCity: string;
  destinationCity: string;
  travelDate: string;
  returnDate?: string | null;
  dateFlexibilityDays: number;
  preferredTransport: 'FLIGHT' | 'TRAIN' | 'BUS' | 'PRIVATE_CHARTER' | 'MULTI_MODAL';
  departureTimeSlot: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT' | 'ANY';
  status: 
    | 'CREATED'
    | 'COLLECTING'
    | 'THRESHOLD_REACHED'
    | 'NEGOTIATION_INITIATED'
    | 'QUOTE_RECEIVED'
    | 'OFFER_SENT'
    | 'BOOKING_IN_PROGRESS'
    | 'CONFIRMED'
    | 'CLOSED'
    | 'CANCELLED';
  minThreshold: number;
  maxCapacity: number;
  targetBudgetPerPax: number;
  estIndividualFare: number;
  estimatedGroupFare?: number;
  description?: string;
  cancellationReason?: string;
  creator?: {
    id: string;
    fullName: string;
    city?: string;
  };
  passengerStats: {
    interested: number;
    committed: number;
    confirmed: number;
    totalActive: number;
    progressPercent: number;
  };
  passengers?: Array<{
    id: string;
    passengerCount: number;
    stage: 'INTERESTED' | 'COMMITTED' | 'CONFIRMED';
    joinedAt: string;
    user: {
      id: string;
      fullName: string;
      city?: string;
    };
  }>;
  quotations?: ProviderQuotation[];
  offers?: GroupOffer[];
  activeOffer?: GroupOffer | null;
  userParticipation?: {
    stage: 'INTERESTED' | 'COMMITTED' | 'CONFIRMED';
    passengerCount: number;
    maxBudgetPerPax: number;
    joinedAt: string;
  } | null;
  createdAt: string;
}

export interface TransportProvider {
  id: string;
  name: string;
  code: string;
  category: 'FLIGHT' | 'BUS' | 'TRAIN_PARTNER' | 'PRIVATE_CHARTER';
  contactEmail: string;
  contactPhone: string;
  routesServed: string;
  supportedMinGroupSize: number;
  rating: number;
  status: 'ACTIVE' | 'INACTIVE';
  verified: boolean;
  _count?: { quotations: number };
}

export interface ProviderQuotation {
  id: string;
  groupId: string;
  providerId: string;
  provider: TransportProvider;
  transportMode: string;
  totalQuotedFare: number;
  perPaxFare: number;
  seatsAllocated: number;
  taxesAndFees: number;
  cancellationPolicy: string;
  baggageDetails?: string;
  validUntil: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  termsConditions?: string;
  createdAt: string;
}

export interface GroupOffer {
  id: string;
  groupId: string;
  quotationId: string;
  title: string;
  offerPerPaxFare: number;
  originalRetailPerPax: number;
  bookingFeePerPax: number;
  expiresAt: string;
  status: 'ACTIVE' | 'ACCEPTED' | 'EXPIRED' | 'WITHDRAWN';
  summaryTerms: string;
  quotation?: ProviderQuotation;
}

export interface Booking {
  id: string;
  bookingReference: string;
  groupId: string;
  userId: string;
  offerId?: string;
  group?: TravelGroup;
  offer?: GroupOffer;
  passengerCount: number;
  baseAmount: number;
  bookingFee: number;
  totalPaid: number;
  status: 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED' | 'REFUNDED';
  ticketDetailsJson?: string;
  createdAt: string;
  payments?: Array<{
    id: string;
    paymentGateway: string;
    gatewayPaymentId?: string;
    amount: number;
    status: string;
    paymentMethod: string;
    paidAt: string;
  }>;
  refunds?: Array<{
    id: string;
    amount: number;
    reason: string;
    status: string;
    processedAt?: string;
  }>;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  groupId?: string;
  category: 'BOOKING' | 'REFUND' | 'GROUP_QUERY' | 'COMPLAINT' | 'OTHER';
  subject: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  adminResponse?: string;
  createdAt: string;
  group?: TravelGroup;
  user?: {
    fullName: string;
    email: string;
    phone?: string;
  };
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

