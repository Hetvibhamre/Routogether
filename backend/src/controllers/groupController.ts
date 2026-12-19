import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types/index.js';
import { evaluateGroupMatch } from '../services/matchingEngine.js';

const createGroupSchema = z.object({
  originCity: z.string().min(2, 'Origin city is required'),
  destinationCity: z.string().min(2, 'Destination city is required'),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid date YYYY-MM-DD required'),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  dateFlexibilityDays: z.number().int().min(0).max(3).default(0),
  preferredTransport: z.enum(['FLIGHT', 'TRAIN', 'BUS', 'PRIVATE_CHARTER', 'MULTI_MODAL']).default('MULTI_MODAL'),
  departureTimeSlot: z.enum(['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT', 'ANY']).default('ANY'),
  passengerCount: z.number().int().min(1).max(10).default(1),
  budgetPerPax: z.number().positive('Budget must be greater than 0'),
  estIndividualFare: z.number().positive().optional(),
  minThreshold: z.number().int().min(5).max(100).default(25),
  description: z.string().optional()
});

const joinGroupSchema = z.object({
  passengerCount: z.number().int().min(1).max(10).default(1),
  stage: z.enum(['INTERESTED', 'COMMITTED']),
  maxBudgetPerPax: z.number().positive('Budget must be positive'),
  flexibleDates: z.boolean().default(true),
  specialRequirements: z.string().optional()
});

// Helper to generate readable group code
function generateGroupCode(origin: string, dest: string): string {
  const o = origin.substring(0, 3).toUpperCase();
  const d = dest.substring(0, 3).toUpperCase();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RTG-${o}${d}-${rand}`;
}

export const listGroups = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      origin,
      destination,
      travelDate,
      transportMode,
      status,
      maxBudget,
      sortBy = 'progress'
    } = req.query as Record<string, string>;

    const where: any = {};

    if (origin) {
      where.originCity = { equals: origin.trim() };
    }
    if (destination) {
      where.destinationCity = { equals: destination.trim() };
    }
    if (transportMode && transportMode !== 'ALL' && transportMode !== 'MULTI_MODAL') {
      where.preferredTransport = { in: [transportMode, 'MULTI_MODAL'] };
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (maxBudget) {
      where.targetBudgetPerPax = { lte: parseFloat(maxBudget) };
    }

    const groups = await prisma.travelGroup.findMany({
      where,
      include: {
        passengers: {
          select: {
            id: true,
            stage: true,
            passengerCount: true
          }
        },
        offers: {
          where: { status: 'ACTIVE' },
          take: 1
        },
        _count: {
          select: { passengers: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Compute stages breakdown and filter by date flexibility if date is specified
    const currentUserId = req.user?.id;
    let formatted = groups.map((g) => {
      const interestedPax = g.passengers
        .filter((p) => p.stage === 'INTERESTED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      const committedPax = g.passengers
        .filter((p) => p.stage === 'COMMITTED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      const confirmedPax = g.passengers
        .filter((p) => p.stage === 'CONFIRMED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      const totalActivePax = committedPax + confirmedPax;
      const progressPercent = Math.min(100, Math.round((totalActivePax / g.minThreshold) * 100));

      const isUserJoined = currentUserId
        ? g.passengers.some((p) => p.id === currentUserId) // checking is handled via query
        : false;

      return {
        id: g.id,
        groupCode: g.groupCode,
        title: g.title,
        originCity: g.originCity,
        destinationCity: g.destinationCity,
        travelDate: g.travelDate,
        returnDate: g.returnDate,
        dateFlexibilityDays: g.dateFlexibilityDays,
        preferredTransport: g.preferredTransport,
        departureTimeSlot: g.departureTimeSlot,
        status: g.status,
        minThreshold: g.minThreshold,
        maxCapacity: g.maxCapacity,
        targetBudgetPerPax: g.targetBudgetPerPax,
        estIndividualFare: g.estIndividualFare,
        estimatedGroupFare: g.estimatedGroupFare,
        description: g.description,
        passengerStats: {
          interested: interestedPax,
          committed: committedPax,
          confirmed: confirmedPax,
          totalActive: totalActivePax,
          progressPercent
        },
        activeOffer: g.offers[0] || null,
        createdAt: g.createdAt
      };
    });

    if (travelDate) {
      // Filter by travel date taking flexibility into account
      formatted = formatted.filter((g) => {
        const d1 = new Date(travelDate);
        const d2 = new Date(g.travelDate);
        const diffDays = Math.abs(d2.getTime() - d1.getTime()) / (1000 * 3600 * 24);
        return diffDays <= (g.dateFlexibilityDays || 1);
      });
    }

    // Sort options
    if (sortBy === 'progress') {
      formatted.sort((a, b) => b.passengerStats.progressPercent - a.passengerStats.progressPercent);
    } else if (sortBy === 'cheapest') {
      formatted.sort((a, b) => (a.estimatedGroupFare || a.targetBudgetPerPax) - (b.estimatedGroupFare || b.targetBudgetPerPax));
    } else if (sortBy === 'date') {
      formatted.sort((a, b) => new Date(a.travelDate).getTime() - new Date(b.travelDate).getTime());
    } else if (sortBy === 'savings') {
      formatted.sort((a, b) => {
        const savA = a.estIndividualFare - (a.estimatedGroupFare || a.targetBudgetPerPax);
        const savB = b.estIndividualFare - (b.estimatedGroupFare || b.targetBudgetPerPax);
        return savB - savA;
      });
    }

    res.json({
      count: formatted.length,
      groups: formatted
    });
  } catch (error) {
    console.error('List groups error:', error);
    res.status(500).json({ error: 'Failed to retrieve travel groups.' });
  }
};

export const getGroupById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const group = await prisma.travelGroup.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            city: true,
            avatarUrl: true
          }
        },
        passengers: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                city: true,
                avatarUrl: true
              }
            }
          }
        },
        quotations: {
          include: {
            provider: true
          }
        },
        offers: {
          where: { status: 'ACTIVE' }
        }
      }
    });

    if (!group) {
      res.status(404).json({ error: 'Travel group not found.' });
      return;
    }

    // Breakdown passenger participation counts
    const interestedPax = group.passengers
      .filter((p: { stage: string; passengerCount: number }) => p.stage === 'INTERESTED')
      .reduce((sum: number, p: { passengerCount: number }) => sum + p.passengerCount, 0);

    const committedPax = group.passengers
      .filter((p: { stage: string; passengerCount: number }) => p.stage === 'COMMITTED')
      .reduce((sum: number, p: { passengerCount: number }) => sum + p.passengerCount, 0);

    const confirmedPax = group.passengers
      .filter((p: { stage: string; passengerCount: number }) => p.stage === 'CONFIRMED')
      .reduce((sum: number, p: { passengerCount: number }) => sum + p.passengerCount, 0);

    const totalActivePax = committedPax + confirmedPax;
    const progressPercent = Math.min(100, Math.round((totalActivePax / group.minThreshold) * 100));

    // Privacy-safe passenger display (no email/phone of others)
    const sanitizedPassengers = group.passengers.map((p: { id: string; passengerCount: number; stage: string; joinedAt: Date; user: { id: string; fullName: string; city: string | null } }) => ({
      id: p.id,
      passengerCount: p.passengerCount,
      stage: p.stage,
      joinedAt: p.joinedAt,
      user: {
        id: p.user.id,
        fullName: p.user.fullName,
        city: p.user.city
      }
    }));

    const userParticipation = req.user
      ? group.passengers.find((p) => p.userId === req.user?.id)
      : null;

    res.json({
      group: {
        id: group.id,
        groupCode: group.groupCode,
        title: group.title,
        originCity: group.originCity,
        destinationCity: group.destinationCity,
        travelDate: group.travelDate,
        returnDate: group.returnDate,
        dateFlexibilityDays: group.dateFlexibilityDays,
        preferredTransport: group.preferredTransport,
        departureTimeSlot: group.departureTimeSlot,
        status: group.status,
        minThreshold: group.minThreshold,
        maxCapacity: group.maxCapacity,
        targetBudgetPerPax: group.targetBudgetPerPax,
        estIndividualFare: group.estIndividualFare,
        estimatedGroupFare: group.estimatedGroupFare,
        description: group.description,
        creator: group.creator,
        passengers: sanitizedPassengers,
        passengerStats: {
          interested: interestedPax,
          committed: committedPax,
          confirmed: confirmedPax,
          totalActive: totalActivePax,
          progressPercent
        },
        quotations: group.quotations,
        offers: group.offers,
        userParticipation: userParticipation
          ? {
              stage: userParticipation.stage,
              passengerCount: userParticipation.passengerCount,
              maxBudgetPerPax: userParticipation.maxBudgetPerPax,
              joinedAt: userParticipation.joinedAt
            }
          : null,
        createdAt: group.createdAt
      }
    });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ error: 'Failed to retrieve travel group details.' });
  }
};

export const createGroup = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const validated = createGroupSchema.parse(req.body);

    if (validated.originCity.trim().toLowerCase() === validated.destinationCity.trim().toLowerCase()) {
      res.status(400).json({ error: 'Origin and destination cities cannot be identical.' });
      return;
    }

    // Check for existing compatible groups first
    const existingGroups = await prisma.travelGroup.findMany({
      where: {
        originCity: { equals: validated.originCity.trim() },
        destinationCity: { equals: validated.destinationCity.trim() },
        status: { in: ['COLLECTING', 'THRESHOLD_REACHED'] }
      },
      include: {
        passengers: true
      }
    });

    const compatibleMatches = existingGroups
      .map((g) => evaluateGroupMatch({
        originCity: validated.originCity,
        destinationCity: validated.destinationCity,
        travelDate: validated.travelDate,
        dateFlexibilityDays: validated.dateFlexibilityDays,
        preferredTransport: validated.preferredTransport,
        departureTimeSlot: validated.departureTimeSlot,
        budgetPerPax: validated.budgetPerPax
      }, g))
      .filter((m) => m.isEligible && m.matchScore >= 60);

    // If caller passed "forceCreate: true" or if no high match exists, create group
    const code = generateGroupCode(validated.originCity, validated.destinationCity);
    const estIndiv = validated.estIndividualFare || (validated.budgetPerPax * 1.35);
    const estGroup = Math.round(validated.budgetPerPax * 0.75);

    const title = `${validated.originCity} to ${validated.destinationCity} Collective Journey`;

    const newGroup = await prisma.travelGroup.create({
      data: {
        groupCode: code,
        title,
        originCity: validated.originCity.trim(),
        destinationCity: validated.destinationCity.trim(),
        travelDate: validated.travelDate,
        returnDate: validated.returnDate || null,
        dateFlexibilityDays: validated.dateFlexibilityDays,
        preferredTransport: validated.preferredTransport,
        departureTimeSlot: validated.departureTimeSlot,
        minThreshold: validated.minThreshold,
        targetBudgetPerPax: validated.budgetPerPax,
        estIndividualFare: estIndiv,
        estimatedGroupFare: estGroup,
        creatorId: req.user.id,
        description: validated.description || `Collective travel group for passengers travelling from ${validated.originCity} to ${validated.destinationCity}.`,
        status: 'COLLECTING',
        passengers: {
          create: {
            userId: req.user.id,
            passengerCount: validated.passengerCount,
            stage: 'COMMITTED',
            maxBudgetPerPax: validated.budgetPerPax,
            flexibleDates: validated.dateFlexibilityDays > 0,
            specialRequirements: 'Group Organizer'
          }
        }
      },
      include: {
        passengers: true
      }
    });

    // Notify subscribers who saved this route corridor
    try {
      const subscribers = await prisma.savedRoute.findMany({
        where: {
          originCity: { equals: validated.originCity.trim() },
          destinationCity: { equals: validated.destinationCity.trim() },
          userId: { not: req.user.id }
        }
      });

      if (subscribers.length > 0) {
        const notificationsData = subscribers.map((sub) => ({
          userId: sub.userId,
          title: `New Group on Your Saved Route! 🔔`,
          message: `A new collective travel group (${code}) has started collecting for ${validated.originCity} → ${validated.destinationCity} on ${validated.travelDate}.`,
          type: 'GENERAL',
          link: `/groups/${newGroup.id}`
        }));

        await prisma.notification.createMany({
          data: notificationsData
        });
      }
    } catch (notifErr) {
      console.warn('Could not dispatch saved route notifications:', notifErr);
    }

    res.status(201).json({
      message: 'Travel group created successfully!',
      group: newGroup,
      compatibleMatches: compatibleMatches.map((m) => ({
        id: m.group.id,
        groupCode: m.group.groupCode,
        title: m.group.title,
        travelDate: m.group.travelDate,
        preferredTransport: m.group.preferredTransport,
        matchScore: m.matchScore,
        matchReasons: m.matchReasons
      }))
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create group error:', error);
    res.status(500).json({ error: 'Failed to create travel group.' });
  }
};

export const joinGroup = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    const validated = joinGroupSchema.parse(req.body);

    const group = await prisma.travelGroup.findUnique({
      where: { id },
      include: {
        passengers: true
      }
    });

    if (!group) {
      res.status(404).json({ error: 'Group not found.' });
      return;
    }

    if (group.status === 'CANCELLED' || group.status === 'CLOSED') {
      res.status(400).json({ error: `Cannot join group: Status is ${group.status}.` });
      return;
    }

    // Check existing participation
    const existing = await prisma.groupPassenger.findUnique({
      where: {
        groupId_userId: {
          groupId: id,
          userId: req.user.id
        }
      }
    });

    // Atomic execution for join, passenger recalculation and threshold status transition
    const result = await prisma.$transaction(async (tx) => {
      let updatedParticipation;
      if (existing) {
        updatedParticipation = await tx.groupPassenger.update({
          where: { id: existing.id },
          data: {
            stage: validated.stage,
            passengerCount: validated.passengerCount,
            maxBudgetPerPax: validated.maxBudgetPerPax,
            flexibleDates: validated.flexibleDates,
            specialRequirements: validated.specialRequirements || existing.specialRequirements
          }
        });
      } else {
        updatedParticipation = await tx.groupPassenger.create({
          data: {
            groupId: id,
            userId: req.user!.id,
            passengerCount: validated.passengerCount,
            stage: validated.stage,
            maxBudgetPerPax: validated.maxBudgetPerPax,
            flexibleDates: validated.flexibleDates,
            specialRequirements: validated.specialRequirements || null
          }
        });
      }

      // Recalculate group committed + confirmed count inside transaction
      const allPassengers = await tx.groupPassenger.findMany({
        where: { groupId: id }
      });

      const committedAndConfirmedPax = allPassengers
        .filter((p) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      let updatedStatus = group.status;
      // 1. If threshold met and group is in COLLECTING, promote to THRESHOLD_REACHED
      if (committedAndConfirmedPax >= group.minThreshold && group.status === 'COLLECTING') {
        updatedStatus = 'THRESHOLD_REACHED';
        await tx.travelGroup.update({
          where: { id },
          data: { status: 'THRESHOLD_REACHED' }
        });

        // Notify group creator
        await tx.notification.create({
          data: {
            userId: group.creatorId,
            title: `Minimum Threshold Reached for ${group.groupCode}! 🎯`,
            message: `Your travel group has reached ${committedAndConfirmedPax}/${group.minThreshold} committed passengers. Bulk negotiation has been unlocked!`,
            type: 'THRESHOLD_MET',
            link: `/groups/${group.id}`
          }
        });
      }
      // 2. If downscaled and passenger count drops below threshold, revert to COLLECTING (if not yet quoted/offered)
      else if (committedAndConfirmedPax < group.minThreshold && group.status === 'THRESHOLD_REACHED') {
        updatedStatus = 'COLLECTING';
        await tx.travelGroup.update({
          where: { id },
          data: { status: 'COLLECTING' }
        });

        // Notify group creator of status reversion
        await tx.notification.create({
          data: {
            userId: group.creatorId,
            title: `Threshold Status Update for ${group.groupCode} ⚠️`,
            message: `Committed passengers dropped to ${committedAndConfirmedPax}/${group.minThreshold}. Group status reverted to Collecting.`,
            type: 'GROUP_UPDATE',
            link: `/groups/${group.id}`
          }
        });
      }

      return {
        updatedParticipation,
        updatedStatus,
        committedAndConfirmedPax
      };
    });

    res.json({
      message: `Successfully registered as ${validated.stage} passenger.`,
      participation: result.updatedParticipation,
      newStatus: result.updatedStatus,
      totalCommitted: result.committedAndConfirmedPax,
      threshold: group.minThreshold
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Join group error:', error);
    res.status(500).json({ error: 'Failed to join group.' });
  }
};

export const leaveGroup = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { id } = req.params;

    const participation = await prisma.groupPassenger.findUnique({
      where: {
        groupId_userId: {
          groupId: id,
          userId: req.user.id
        }
      }
    });

    if (!participation) {
      res.status(404).json({ error: 'You are not a member of this travel group.' });
      return;
    }

    if (participation.stage === 'CONFIRMED') {
      res.status(400).json({ error: 'Cannot directly leave after confirmation. Please request a cancellation or refund through support.' });
      return;
    }

    const group = await prisma.travelGroup.findUnique({
      where: { id }
    });

    if (!group) {
      res.status(404).json({ error: 'Travel group not found.' });
      return;
    }

    // Atomic leave & threshold recalculation
    const result = await prisma.$transaction(async (tx) => {
      // 1. Delete passenger record
      await tx.groupPassenger.delete({
        where: { id: participation.id }
      });

      // 2. Recalculate remaining committed & confirmed passengers
      const remainingPassengers = await tx.groupPassenger.findMany({
        where: { groupId: id }
      });

      const remainingActivePax = remainingPassengers
        .filter((p) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      let updatedStatus = group.status;
      // 3. If group was THRESHOLD_REACHED and count has dropped below minimum threshold, revert to COLLECTING
      if (group.status === 'THRESHOLD_REACHED' && remainingActivePax < group.minThreshold) {
        updatedStatus = 'COLLECTING';
        await tx.travelGroup.update({
          where: { id },
          data: { status: 'COLLECTING' }
        });

        // Notify group creator
        await tx.notification.create({
          data: {
            userId: group.creatorId,
            title: `Threshold Status Reverted for ${group.groupCode} ⚠️`,
            message: `A passenger withdrew. Committed count is now ${remainingActivePax}/${group.minThreshold}. Group status reverted to Collecting.`,
            type: 'GROUP_UPDATE',
            link: `/groups/${group.id}`
          }
        });
      }

      return {
        remainingActivePax,
        updatedStatus
      };
    });

    res.json({
      message: 'You have left the travel group.',
      groupStatus: result.updatedStatus,
      remainingCommitted: result.remainingActivePax,
      threshold: group.minThreshold
    });
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({ error: 'Failed to leave travel group.' });
  }
};

export const getMyGroups = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const createdGroups = await prisma.travelGroup.findMany({
      where: { creatorId: req.user.id },
      include: {
        passengers: true,
        offers: { where: { status: 'ACTIVE' } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const joinedParticipations = await prisma.groupPassenger.findMany({
      where: { userId: req.user.id },
      include: {
        group: {
          include: {
            passengers: true,
            offers: { where: { status: 'ACTIVE' } }
          }
        }
      },
      orderBy: { joinedAt: 'desc' }
    });

    res.json({
      createdGroups,
      joinedGroups: joinedParticipations.map((p) => ({
        participation: {
          stage: p.stage,
          passengerCount: p.passengerCount,
          maxBudgetPerPax: p.maxBudgetPerPax,
          joinedAt: p.joinedAt
        },
        group: p.group
      }))
    });
  } catch (error) {
    console.error('Get my groups error:', error);
    res.status(500).json({ error: 'Failed to fetch user groups.' });
  }
};

