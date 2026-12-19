export interface ModalComparisonOption {
  mode: 'FLIGHT' | 'TRAIN' | 'BUS' | 'PRIVATE_CHARTER';
  modeLabel: string;
  providerOrType: string;
  durationFormatted: string;
  durationHours: number;
  individualRetailFare: number;
  potentialGroupFare: number;
  savingsPercentage: number;
  groupDiscountFeasibility: 'HIGH' | 'MEDIUM' | 'PROCEDURAL_ONLY' | 'CHARTER_DISCOUNT';
  notes: string;
  isNegotiable: boolean;
  operatorExamples: string[];
}

export interface AlternativeRecommendation {
  type: 'DATE_SHIFT' | 'MODE_SWITCH' | 'CONNECTING_HUB' | 'COMPATIBLE_GROUP';
  title: string;
  description: string;
  estimatedCost: number;
  estimatedSavings: number;
  durationText: string;
  recommendationScore: number;
  details: {
    origin: string;
    destination: string;
    viaHub?: string;
    suggestedDate?: string;
    targetMode?: string;
    groupId?: string;
  };
}

export function generateModalComparison(
  originCity: string,
  destinationCity: string,
  baseDate: string
): ModalComparisonOption[] {
  // Modeled based on realistic Indian intercity transport pricing structures
  const flightRetail = 7800;
  const flightGroup = 5400; // ~30% bulk negotiated
  const trainRetail = 2650; // 2nd AC / Vande Bharat
  const trainGroup = 2650;  // Indian Railways official rules - no bulk ticket price cuts, but coordinated booking
  const busRetail = 1850;   // AC Multi-Axle Sleeper
  const busGroup = 1350;    // ~27% bulk negotiated
  const charterRetail = 3200; // Per-seat cost of standard shared tempo/fleet
  const charterGroup = 2100; // Direct vehicle contract per passenger

  return [
    {
      mode: 'FLIGHT',
      modeLabel: 'Domestic Flight',
      providerOrType: 'Commercial Airlines (IndiGo, Air India, Akasa Air)',
      durationFormatted: '2h 15m - 2h 45m',
      durationHours: 2.5,
      individualRetailFare: flightRetail,
      potentialGroupFare: flightGroup,
      savingsPercentage: Math.round(((flightRetail - flightGroup) / flightRetail) * 100),
      groupDiscountFeasibility: 'HIGH',
      notes: 'Group desk bulk rates unlock when group reaches 25+ verified passengers on common flight block.',
      isNegotiable: true,
      operatorExamples: ['IndiGo 6E Group Desk', 'Air India Commercial', 'Akasa Air Group Bookings']
    },
    {
      mode: 'TRAIN',
      modeLabel: 'Intercity Rail / Vande Bharat',
      providerOrType: 'IRCTC / Indian Railways Authorized Network',
      durationFormatted: '11h 30m - 14h 00m',
      durationHours: 12.5,
      individualRetailFare: trainRetail,
      potentialGroupFare: trainGroup,
      savingsPercentage: 0,
      groupDiscountFeasibility: 'PROCEDURAL_ONLY',
      notes: 'Indian Railways fares are statutorily regulated. Group benefits include coordinated berth allocations and bulk PNR facilitation rather than ticket price cuts.',
      isNegotiable: false,
      operatorExamples: ['Vande Bharat Express', 'Rajdhani / Duronto', 'Superfast Express']
    },
    {
      mode: 'BUS',
      modeLabel: 'Intercity Premium AC Sleeper',
      providerOrType: 'Verified Fleet Partners (Zingbus, Intrcity, VRL)',
      durationFormatted: '12h 00m - 15h 30m',
      durationHours: 13.5,
      individualRetailFare: busRetail,
      potentialGroupFare: busGroup,
      savingsPercentage: Math.round(((busRetail - busGroup) / busRetail) * 100),
      groupDiscountFeasibility: 'HIGH',
      notes: 'Private bus operators offer direct charter rates or 20-30% seat blocks for groups of 15+ passengers.',
      isNegotiable: true,
      operatorExamples: ['Zingbus Premium', 'IntrCity SmartBus', 'VRL Travels', 'Orange Tours']
    },
    {
      mode: 'PRIVATE_CHARTER',
      modeLabel: 'Dedicated Tempo / Fleet Charter',
      providerOrType: 'Shared 17-26 Seater Luxury Tempo Traveller',
      durationFormatted: '10h 30m - 13h 00m',
      durationHours: 11.5,
      individualRetailFare: charterRetail,
      potentialGroupFare: charterGroup,
      savingsPercentage: Math.round(((charterRetail - charterGroup) / charterRetail) * 100),
      groupDiscountFeasibility: 'CHARTER_DISCOUNT',
      notes: 'Vehicle chartered as a single unit divided equally across confirmed passengers with door-to-door or common pickup.',
      isNegotiable: true,
      operatorExamples: ['Urban Fleet Network', 'Intercity Shuttles', 'Regional Tour Fleets']
    }
  ];
}

export function generateAlternativeTravelRecommendations(
  originCity: string,
  destinationCity: string,
  travelDate: string
): AlternativeRecommendation[] {
  const baseDateObj = new Date(travelDate);
  const minusOneDate = new Date(baseDateObj);
  minusOneDate.setDate(minusOneDate.getDate() - 1);
  const plusOneDate = new Date(baseDateObj);
  plusOneDate.setDate(plusOneDate.getDate() + 1);

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  return [
    {
      type: 'DATE_SHIFT',
      title: 'Shift Departure by -1 Day (Off-Peak Window)',
      description: `Travel on ${formatDate(minusOneDate)} instead of peak festival eve. Airfares and sleeper coaches drop significantly before the rush peak.`,
      estimatedCost: 4800,
      estimatedSavings: 3000,
      durationText: 'Same travel duration',
      recommendationScore: 92,
      details: {
        origin: originCity,
        destination: destinationCity,
        suggestedDate: formatDate(minusOneDate)
      }
    },
    {
      type: 'MODE_SWITCH',
      title: 'Switch to Premium Overnight Sleeper Bus',
      description: `While flights on this route face extreme surge pricing, luxury AC sleeper coaches with verified partners offer confirmed berths with zero flight surge.`,
      estimatedCost: 1450,
      estimatedSavings: 6350,
      durationText: 'Overnight (~12-14 hrs)',
      recommendationScore: 88,
      details: {
        origin: originCity,
        destination: destinationCity,
        targetMode: 'BUS'
      }
    },
    {
      type: 'CONNECTING_HUB',
      title: 'Connecting Hub Smart Route',
      description: `Take a high-frequency flight/train to an intermediate transit hub, then complete the journey via express Vande Bharat or interstate cab. Avoids direct route surge.`,
      estimatedCost: 5200,
      estimatedSavings: 2600,
      durationText: '~6-8 hrs total',
      recommendationScore: 82,
      details: {
        origin: originCity,
        destination: destinationCity,
        viaHub: 'Regional Transit Corridor'
      }
    }
  ];
}

