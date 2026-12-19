import { TravelGroup, GroupPassenger } from '@prisma/client';

export interface MatchingCriteria {
  originCity: string;
  destinationCity: string;
  travelDate: string; // YYYY-MM-DD
  dateFlexibilityDays?: number; // 0, 1, 2, 3
  preferredTransport?: string; // FLIGHT, TRAIN, BUS, PRIVATE_CHARTER, MULTI_MODAL
  departureTimeSlot?: string; // MORNING, AFTERNOON, EVENING, NIGHT, ANY
  budgetPerPax?: number;
  passengerCount?: number;
}

export interface MatchResult {
  group: TravelGroup & {
    passengers: GroupPassenger[];
    creator?: { fullName: string; city: string | null };
    _count?: { passengers: number };
  };
  matchScore: number; // 0 - 100
  isEligible: boolean;
  matchReasons: string[];
  divergenceNotes: string[];
}

/**
 * Calculates date difference in absolute calendar days
 */
function daysDiff(dateStr1: string, dateStr2: string): number {
  const d1 = new Date(dateStr1);
  const d2 = new Date(dateStr2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Evaluates how well a user's criteria matches an existing travel group.
 * Follows strict startup-grade transparent matching rules:
 * - Mandatory: Route (origin & destination) must match exactly (case-insensitive).
 * - Date: Overlap must be within user or group's specified flexibility.
 * - Transport: Exact or compatible (e.g. MULTI_MODAL matches any).
 * - Departure slot: Exact match, adjacent slot, or ANY.
 * - Budget: Target group budget within passenger budget threshold.
 */
export function evaluateGroupMatch(
  criteria: MatchingCriteria,
  group: TravelGroup & { passengers: GroupPassenger[]; creator?: { fullName: string; city: string | null }; _count?: { passengers: number } }
): MatchResult {
  const matchReasons: string[] = [];
  const divergenceNotes: string[] = [];
  
  // 1. Mandatory Route Check
  const originMatches = group.originCity.trim().toLowerCase() === criteria.originCity.trim().toLowerCase();
  const destMatches = group.destinationCity.trim().toLowerCase() === criteria.destinationCity.trim().toLowerCase();

  if (!originMatches || !destMatches) {
    return {
      group,
      matchScore: 0,
      isEligible: false,
      matchReasons: [],
      divergenceNotes: ['Origin or destination route does not align']
    };
  }

  matchReasons.push(`Exact route alignment: ${group.originCity} → ${group.destinationCity}`);

  // 2. Date Comparison & Flexibility
  const userFlex = criteria.dateFlexibilityDays ?? 0;
  const groupFlex = group.dateFlexibilityDays ?? 0;
  const allowedFlex = Math.max(userFlex, groupFlex);
  const diffDays = daysDiff(criteria.travelDate, group.travelDate);

  let dateScore = 0;
  if (diffDays === 0) {
    dateScore = 40; // Full weight
    matchReasons.push(`Exact travel date match (${group.travelDate})`);
  } else if (diffDays <= allowedFlex) {
    dateScore = Math.max(15, 35 - diffDays * 10);
    matchReasons.push(`Travel date is within ${diffDays} day(s) flexibility window (${group.travelDate})`);
  } else {
    divergenceNotes.push(`Travel dates differ by ${diffDays} days (outside allowed ±${allowedFlex} days flex)`);
    return {
      group,
      matchScore: 20,
      isEligible: false,
      matchReasons,
      divergenceNotes
    };
  }

  // 3. Transport Mode Preference (Weight: 25 points)
  let transportScore = 0;
  const userTransport = (criteria.preferredTransport || 'MULTI_MODAL').toUpperCase();
  const groupTransport = group.preferredTransport.toUpperCase();

  if (userTransport === 'MULTI_MODAL' || groupTransport === 'MULTI_MODAL' || userTransport === groupTransport) {
    transportScore = 25;
    matchReasons.push(`Transport mode compatible (${group.preferredTransport})`);
  } else {
    transportScore = 8;
    divergenceNotes.push(`Preferred transport differs (${userTransport} vs ${groupTransport})`);
  }

  // 4. Departure Time Slot (Weight: 15 points)
  let timeScore = 0;
  const userSlot = (criteria.departureTimeSlot || 'ANY').toUpperCase();
  const groupSlot = group.departureTimeSlot.toUpperCase();

  if (userSlot === 'ANY' || groupSlot === 'ANY' || userSlot === groupSlot) {
    timeScore = 15;
    matchReasons.push(`Departure time preference matches (${group.departureTimeSlot})`);
  } else {
    timeScore = 5;
    divergenceNotes.push(`Different departure time preference (${userSlot} vs ${groupSlot})`);
  }

  // 5. Budget Compatibility (Weight: 20 points)
  let budgetScore = 0;
  if (criteria.budgetPerPax && criteria.budgetPerPax > 0) {
    const groupTargetFare = group.estimatedGroupFare || group.targetBudgetPerPax;
    if (criteria.budgetPerPax >= groupTargetFare) {
      budgetScore = 20;
      matchReasons.push(`Group target fare (₹${Math.round(groupTargetFare).toLocaleString('en-IN')}) is within your budget (₹${Math.round(criteria.budgetPerPax).toLocaleString('en-IN')})`);
    } else {
      const budgetGap = (groupTargetFare - criteria.budgetPerPax) / criteria.budgetPerPax;
      if (budgetGap <= 0.15) {
        budgetScore = 12;
        matchReasons.push(`Group fare is close to your target budget (within 15%)`);
      } else {
        budgetScore = 4;
        divergenceNotes.push(`Group target fare (₹${Math.round(groupTargetFare).toLocaleString('en-IN')}) exceeds your budget`);
      }
    }
  } else {
    budgetScore = 18; // Default neutral if no budget limit specified
    matchReasons.push('No restrictive budget cap specified');
  }

  const totalScore = Math.min(100, Math.round(dateScore + transportScore + timeScore + budgetScore));
  const isEligible = totalScore >= 55;

  return {
    group,
    matchScore: totalScore,
    isEligible,
    matchReasons,
    divergenceNotes
  };
}

