import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { evaluateGroupMatch, MatchingCriteria } from '../services/matchingEngine.js';

export const findMatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      originCity,
      destinationCity,
      travelDate,
      dateFlexibilityDays,
      preferredTransport,
      departureTimeSlot,
      budgetPerPax,
      passengerCount
    } = req.query as Record<string, string>;

    if (!originCity || !destinationCity) {
      res.status(400).json({ error: 'Origin city and destination city are required for matching.' });
      return;
    }

    const criteria: MatchingCriteria = {
      originCity: originCity.trim(),
      destinationCity: destinationCity.trim(),
      travelDate: travelDate || new Date().toISOString().split('T')[0],
      dateFlexibilityDays: dateFlexibilityDays ? parseInt(dateFlexibilityDays, 10) : 1,
      preferredTransport: preferredTransport || 'MULTI_MODAL',
      departureTimeSlot: departureTimeSlot || 'ANY',
      budgetPerPax: budgetPerPax ? parseFloat(budgetPerPax) : undefined,
      passengerCount: passengerCount ? parseInt(passengerCount, 10) : 1
    };

    // Find all active groups on the same route
    const groups = await prisma.travelGroup.findMany({
      where: {
        originCity: { equals: criteria.originCity },
        destinationCity: { equals: criteria.destinationCity },
        status: { in: ['COLLECTING', 'THRESHOLD_REACHED', 'NEGOTIATION_INITIATED', 'QUOTE_RECEIVED', 'OFFER_SENT'] }
      },
      include: {
        passengers: true,
        creator: {
          select: {
            fullName: true,
            city: true
          }
        },
        _count: {
          select: { passengers: true }
        }
      }
    });

    const evaluatedMatches = groups.map((group) => {
      return evaluateGroupMatch(criteria, group);
    });

    // Sort by match score descending
    evaluatedMatches.sort((a, b) => b.matchScore - a.matchScore);

    // Filter into high matches and potential alternative candidates
    const strongMatches = evaluatedMatches.filter((m) => m.isEligible && m.matchScore >= 65);
    const alternativeMatches = evaluatedMatches.filter((m) => m.isEligible && m.matchScore < 65);

    res.json({
      query: criteria,
      totalGroupsScanned: groups.length,
      strongMatchesCount: strongMatches.length,
      matches: strongMatches.map((m) => {
        const committedPax = m.group.passengers
          .filter((p) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
          .reduce((sum, p) => sum + p.passengerCount, 0);

        return {
          id: m.group.id,
          groupCode: m.group.groupCode,
          title: m.group.title,
          originCity: m.group.originCity,
          destinationCity: m.group.destinationCity,
          travelDate: m.group.travelDate,
          dateFlexibilityDays: m.group.dateFlexibilityDays,
          preferredTransport: m.group.preferredTransport,
          departureTimeSlot: m.group.departureTimeSlot,
          status: m.group.status,
          minThreshold: m.group.minThreshold,
          targetBudgetPerPax: m.group.targetBudgetPerPax,
          estIndividualFare: m.group.estIndividualFare,
          estimatedGroupFare: m.group.estimatedGroupFare,
          committedPassengers: committedPax,
          progressPercent: Math.min(100, Math.round((committedPax / m.group.minThreshold) * 100)),
          matchScore: m.matchScore,
          matchReasons: m.matchReasons,
          divergenceNotes: m.divergenceNotes
        };
      }),
      alternatives: alternativeMatches.map((m) => ({
        id: m.group.id,
        groupCode: m.group.groupCode,
        title: m.group.title,
        travelDate: m.group.travelDate,
        preferredTransport: m.group.preferredTransport,
        matchScore: m.matchScore,
        matchReasons: m.matchReasons,
        divergenceNotes: m.divergenceNotes
      }))
    });
  } catch (error) {
    console.error('Find matches error:', error);
    res.status(500).json({ error: 'Failed to evaluate group matches.' });
  }
};

