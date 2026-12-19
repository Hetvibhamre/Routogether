import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types/index.js';

const quotationSchema = z.object({
  groupId: z.string().uuid(),
  providerId: z.string().uuid(),
  transportMode: z.string(),
  totalQuotedFare: z.number().positive(),
  perPaxFare: z.number().positive(),
  seatsAllocated: z.number().int().positive(),
  taxesAndFees: z.number().nonnegative().default(0),
  cancellationPolicy: z.string().min(5),
  baggageDetails: z.string().optional(),
  validUntilDays: z.number().int().min(1).max(30).default(3),
  termsConditions: z.string().optional()
});

const publishOfferSchema = z.object({
  groupId: z.string().uuid(),
  quotationId: z.string().uuid(),
  title: z.string().min(3),
  offerPerPaxFare: z.number().positive(),
  originalRetailPerPax: z.number().positive(),
  bookingFeePerPax: z.number().nonnegative().default(199),
  validDays: z.number().int().min(1).max(14).default(3),
  summaryTerms: z.string().min(5)
});

const mergeGroupsSchema = z.object({
  targetGroupId: z.string().uuid(),
  sourceGroupId: z.string().uuid(),
  reason: z.string().min(5)
});

export const getAdminOverview = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [
      totalUsers,
      totalGroups,
      passengers,
      activeQuotes,
      bookings,
      providers,
      routes
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.travelGroup.findMany({
        include: {
          passengers: true
        }
      }),
      prisma.groupPassenger.findMany(),
      prisma.providerQuotation.count({ where: { status: 'PENDING' } }),
      prisma.booking.findMany({
        include: { offer: true }
      }),
      prisma.transportProvider.count(),
      prisma.transportRoute.findMany()
    ]);

    const interestedPaxCount = passengers
      .filter((p) => p.stage === 'INTERESTED')
      .reduce((sum, p) => sum + p.passengerCount, 0);

    const committedPaxCount = passengers
      .filter((p) => p.stage === 'COMMITTED')
      .reduce((sum, p) => sum + p.passengerCount, 0);

    const confirmedPaxCount = passengers
      .filter((p) => p.stage === 'CONFIRMED')
      .reduce((sum, p) => sum + p.passengerCount, 0);

    const readyForNegotiationGroups = totalGroups.filter((g) => {
      const activeCount = g.passengers
        .filter((p) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
        .reduce((sum, p) => sum + p.passengerCount, 0);
      return activeCount >= g.minThreshold || g.status === 'THRESHOLD_REACHED' || g.status === 'NEGOTIATION_INITIATED';
    }).length;

    // Financials
    const totalBookingFeeRevenue = bookings
      .filter((b) => b.status === 'CONFIRMED')
      .reduce((sum, b) => sum + b.bookingFee, 0);

    const totalGrossBookings = bookings
      .filter((b) => b.status === 'CONFIRMED')
      .reduce((sum, b) => sum + b.totalPaid, 0);

    // Savings Calculation
    const estimatedPassengerSavings = bookings
      .filter((b) => b.status === 'CONFIRMED' && b.offer)
      .reduce((sum, b) => {
        const retail = b.offer?.originalRetailPerPax || 0;
        const groupFare = b.offer?.offerPerPaxFare || 0;
        return sum + Math.max(0, (retail - groupFare) * b.passengerCount);
      }, 0);

    // Transportation distribution
    const transportDistribution: Record<string, number> = {};
    totalGroups.forEach((g) => {
      transportDistribution[g.preferredTransport] = (transportDistribution[g.preferredTransport] || 0) + 1;
    });

    // Route popularity
    const routeCounts: Record<string, number> = {};
    totalGroups.forEach((g) => {
      const key = `${g.originCity} → ${g.destinationCity}`;
      routeCounts[key] = (routeCounts[key] || 0) + 1;
    });

    const popularRoutes = Object.entries(routeCounts)
      .map(([route, count]) => ({ route, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      metrics: {
        totalCustomers: totalUsers,
        activeGroups: totalGroups.filter((g) => g.status !== 'CANCELLED' && g.status !== 'CLOSED').length,
        totalGroupsCount: totalGroups.length,
        interestedPassengers: interestedPaxCount,
        committedPassengers: committedPaxCount,
        confirmedPassengers: confirmedPaxCount,
        groupsReadyForNegotiation: readyForNegotiationGroups,
        activeQuotations: activeQuotes,
        confirmedBookings: bookings.filter((b) => b.status === 'CONFIRMED').length,
        totalBookingFeeRevenue,
        totalGrossBookings,
        estimatedPassengerSavings,
        activeProviders: providers
      },
      charts: {
        transportDistribution,
        popularRoutes,
        conversionRate: totalGroups.length > 0
          ? Math.round((bookings.filter((b) => b.status === 'CONFIRMED').length / totalGroups.length) * 100)
          : 0
      }
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Failed to generate admin overview.' });
  }
};

export const updateGroupStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, cancellationReason, minThreshold } = req.body;

    const group = await prisma.travelGroup.findUnique({
      where: { id }
    });

    if (!group) {
      res.status(404).json({ error: 'Group not found.' });
      return;
    }

    const updated = await prisma.travelGroup.update({
      where: { id },
      data: {
        status: status || undefined,
        cancellationReason: cancellationReason || undefined,
        minThreshold: minThreshold ? parseInt(minThreshold, 10) : undefined
      }
    });

    // Record audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          adminId: req.user.id,
          action: 'UPDATE_GROUP_STATUS',
          entityType: 'GROUP',
          entityId: id,
          detailsJson: JSON.stringify({ oldStatus: group.status, newStatus: status, reason: cancellationReason })
        }
      });
    }

    res.json({
      message: 'Group updated successfully',
      group: updated
    });
  } catch (error) {
    console.error('Update group status error:', error);
    res.status(500).json({ error: 'Failed to update group status.' });
  }
};

export const mergeGroups = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validated = mergeGroupsSchema.parse(req.body);

    const [targetGroup, sourceGroup] = await Promise.all([
      prisma.travelGroup.findUnique({
        where: { id: validated.targetGroupId },
        include: { passengers: true, offers: { where: { status: 'ACTIVE' } } }
      }),
      prisma.travelGroup.findUnique({
        where: { id: validated.sourceGroupId },
        include: { passengers: true, offers: { where: { status: 'ACTIVE' } } }
      })
    ]);

    if (!targetGroup || !sourceGroup) {
      res.status(404).json({ error: 'Target or Source group not found.' });
      return;
    }

    if (
      targetGroup.originCity.toLowerCase() !== sourceGroup.originCity.toLowerCase() ||
      targetGroup.destinationCity.toLowerCase() !== sourceGroup.destinationCity.toLowerCase()
    ) {
      res.status(400).json({ error: 'Cannot merge groups with different origin or destination corridors.' });
      return;
    }

    // Business Rule: Disallow merging if either group is already locked in booking or has active live offers
    const blockedStatuses = ['OFFER_SENT', 'BOOKING_IN_PROGRESS', 'CONFIRMED', 'CLOSED', 'CANCELLED'];
    if (blockedStatuses.includes(sourceGroup.status)) {
      res.status(400).json({
        error: `Cannot merge: Source group is already in status '${sourceGroup.status}'. Merging is only allowed in early stages.`
      });
      return;
    }

    if (sourceGroup.offers.length > 0 || targetGroup.offers.length > 0) {
      res.status(400).json({
        error: 'Cannot merge groups with active published offers. Please withdraw active offers first to prevent booking conflicts.'
      });
      return;
    }

    // Merge passengers from source into target with transactional integrity & duplicate aggregation
    let totalMovedCount = 0;
    let duplicateUsersCombined = 0;

    await prisma.$transaction(async (tx) => {
      for (const p of sourceGroup.passengers) {
        const existingInTarget = targetGroup.passengers.find((tp) => tp.userId === p.userId);
        if (!existingInTarget) {
          await tx.groupPassenger.create({
            data: {
              groupId: targetGroup.id,
              userId: p.userId,
              passengerCount: p.passengerCount,
              stage: p.stage,
              maxBudgetPerPax: p.maxBudgetPerPax,
              flexibleDates: p.flexibleDates,
              specialRequirements: `Merged from ${sourceGroup.groupCode}`
            }
          });
          totalMovedCount += p.passengerCount;
        } else {
          // User already exists in target group: accurately combine their seat allocations
          // Choose higher commitment stage if one was COMMITTED and other was INTERESTED
          const combinedStage = (existingInTarget.stage === 'CONFIRMED' || p.stage === 'CONFIRMED')
            ? 'CONFIRMED'
            : (existingInTarget.stage === 'COMMITTED' || p.stage === 'COMMITTED')
              ? 'COMMITTED'
              : 'INTERESTED';

          await tx.groupPassenger.update({
            where: { id: existingInTarget.id },
            data: {
              passengerCount: existingInTarget.passengerCount + p.passengerCount,
              stage: combinedStage,
              specialRequirements: `${existingInTarget.specialRequirements || ''} | Merged +${p.passengerCount} pax from ${sourceGroup.groupCode}`.trim()
            }
          });
          totalMovedCount += p.passengerCount;
          duplicateUsersCombined++;
        }
      }

      // Close source group
      await tx.travelGroup.update({
        where: { id: sourceGroup.id },
        data: {
          status: 'CLOSED',
          cancellationReason: `Merged into ${targetGroup.groupCode} (${validated.reason})`
        }
      });

      // Recalculate target group's active committed pax to check if threshold reached after merge
      const allTargetPax = await tx.groupPassenger.findMany({
        where: { groupId: targetGroup.id }
      });
      const targetActivePax = allTargetPax
        .filter((p) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
        .reduce((sum, p) => sum + p.passengerCount, 0);

      if (targetActivePax >= targetGroup.minThreshold && targetGroup.status === 'COLLECTING') {
        await tx.travelGroup.update({
          where: { id: targetGroup.id },
          data: { status: 'THRESHOLD_REACHED' }
        });
      }

      // Record immutable Audit Log
      if (req.user) {
        await tx.auditLog.create({
          data: {
            adminId: req.user.id,
            action: 'MERGE_GROUPS',
            entityType: 'GROUP',
            entityId: targetGroup.id,
            detailsJson: JSON.stringify({
              target: targetGroup.groupCode,
              source: sourceGroup.groupCode,
              sourcePassengersMoved: sourceGroup.passengers.length,
              totalSeatsCombined: totalMovedCount,
              duplicateUsersCombined,
              newTargetActivePax: targetActivePax,
              reason: validated.reason
            })
          }
        });
      }
    });

    res.json({
      message: `Successfully merged group ${sourceGroup.groupCode} into ${targetGroup.groupCode}. Combined ${totalMovedCount} seat(s) across ${sourceGroup.passengers.length} traveler profile(s).`,
      duplicateUsersCombined,
      totalSeatsCombined: totalMovedCount
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Merge groups error:', error);
    res.status(500).json({ error: 'Failed to merge travel groups.' });
  }
};

export const recordQuotation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validated = quotationSchema.parse(req.body);

    const validUntilDate = new Date();
    validUntilDate.setDate(validUntilDate.getDate() + validated.validUntilDays);

    const quotation = await prisma.providerQuotation.create({
      data: {
        groupId: validated.groupId,
        providerId: validated.providerId,
        transportMode: validated.transportMode,
        totalQuotedFare: validated.totalQuotedFare,
        perPaxFare: validated.perPaxFare,
        seatsAllocated: validated.seatsAllocated,
        taxesAndFees: validated.taxesAndFees,
        cancellationPolicy: validated.cancellationPolicy,
        baggageDetails: validated.baggageDetails || null,
        validUntil: validUntilDate,
        termsConditions: validated.termsConditions || null,
        status: 'PENDING'
      },
      include: {
        provider: true,
        group: true
      }
    });

    // Update group status to QUOTE_RECEIVED
    await prisma.travelGroup.update({
      where: { id: validated.groupId },
      data: { status: 'QUOTE_RECEIVED', estimatedGroupFare: validated.perPaxFare }
    });

    res.status(201).json({
      message: 'Provider quotation recorded successfully.',
      quotation
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Record quotation error:', error);
    res.status(500).json({ error: 'Failed to record provider quotation.' });
  }
};

export const publishGroupOffer = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validated = publishOfferSchema.parse(req.body);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + validated.validDays);

    const offer = await prisma.groupOffer.create({
      data: {
        groupId: validated.groupId,
        quotationId: validated.quotationId,
        title: validated.title,
        offerPerPaxFare: validated.offerPerPaxFare,
        originalRetailPerPax: validated.originalRetailPerPax,
        bookingFeePerPax: validated.bookingFeePerPax,
        expiresAt,
        status: 'ACTIVE',
        summaryTerms: validated.summaryTerms
      },
      include: {
        group: {
          include: { passengers: true }
        }
      }
    });

    // Update group status to OFFER_SENT
    await prisma.travelGroup.update({
      where: { id: validated.groupId },
      data: { status: 'OFFER_SENT' }
    });

    // Dispatch notifications to all committed & interested passengers!
    const passengerUserIds = offer.group.passengers.map((p) => p.userId);
    const notificationsData = passengerUserIds.map((userId) => ({
      userId,
      title: `Negotiated Offer Available for ${offer.group.groupCode}! 🎉`,
      message: `${offer.title} is now active at ₹${offer.offerPerPaxFare.toLocaleString('en-IN')}/seat (Savings: ₹${(offer.originalRetailPerPax - offer.offerPerPaxFare).toLocaleString('en-IN')}). Offer expires in ${validated.validDays} days.`,
      type: 'OFFER_AVAILABLE',
      link: `/groups/${offer.group.id}`
    }));

    await prisma.notification.createMany({
      data: notificationsData
    });

    res.status(201).json({
      message: `Offer published and dispatched to ${passengerUserIds.length} passenger(s)!`,
      offer
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Publish offer error:', error);
    res.status(500).json({ error: 'Failed to publish group offer.' });
  }
};

export const listProviders = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const providers = await prisma.transportProvider.findMany({
      include: {
        _count: {
          select: { quotations: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json({ providers });
  } catch (error) {
    console.error('List providers error:', error);
    res.status(500).json({ error: 'Failed to list transport providers.' });
  }
};

export const createProvider = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      code: z.string().min(2),
      category: z.enum(['FLIGHT', 'BUS', 'TRAIN_PARTNER', 'PRIVATE_CHARTER']),
      contactEmail: z.string().email(),
      contactPhone: z.string(),
      routesServed: z.string().default('All Major Indian Metros'),
      supportedMinGroupSize: z.number().int().default(15)
    });

    const validated = schema.parse(req.body);

    const provider = await prisma.transportProvider.create({
      data: validated
    });

    res.status(201).json({
      message: 'Provider added successfully',
      provider
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create provider error:', error);
    res.status(500).json({ error: 'Failed to create provider.' });
  }
};

export const getAuditLogs = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        admin: {
          select: { fullName: true, email: true }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: 50
    });
    res.json({ logs });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
};

export const generateCarrierEnquiry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { providerId } = req.body;

    const group = await prisma.travelGroup.findUnique({
      where: { id },
      include: {
        passengers: {
          include: {
            user: {
              select: { fullName: true, city: true }
            }
          }
        }
      }
    });

    if (!group) {
      res.status(404).json({ error: 'Travel group not found.' });
      return;
    }

    const provider = providerId 
      ? await prisma.transportProvider.findUnique({ where: { id: providerId } })
      : null;

    const committedPax = group.passengers
      .filter((p: { stage: string; passengerCount: number }) => p.stage === 'COMMITTED' || p.stage === 'CONFIRMED')
      .reduce((sum: number, p: { passengerCount: number }) => sum + p.passengerCount, 0);

    const rfpDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const targetProviderName = provider ? provider.name : 'Authorized Carrier Group Desk';

    const rfpText = `================================================================================
ROUTOGETHER TRAVEL TECHNOLOGIES PVT. LTD.
OFFICIAL GROUP BOOKING & CAPACITY RESERVATION ENQUIRY (RFP)
Reference: ${group.groupCode} | Date: ${rfpDate}
================================================================================

To:
Group Sales & Commercial Charter Division
${targetProviderName}

Subject: Request for Group Fare Quotation — ${group.originCity} to ${group.destinationCity}

Dear Partner,

Routogether has aggregated verified passenger demand for the following domestic travel corridor:

1. CORRIDOR DETAILS:
   - Origin City: ${group.originCity}
   - Destination City: ${group.destinationCity}
   - Requested Travel Date: ${group.travelDate}
   - Date Flexibility: ±${group.dateFlexibilityDays} day(s)
   - Preferred Departure Window: ${group.departureTimeSlot}
   - Transport Category: ${group.preferredTransport}

2. PASSENGER MANIFEST & VOLUME:
   - Current Verified Committed Passengers: ${committedPax} Seats
   - Minimum Threshold Requirement: ${group.minThreshold} Seats
   - Maximum Capacity Block: ${group.maxCapacity} Seats

3. COMMERCIAL TARGET:
   - Passenger Target Budget Ceiling: ₹${group.targetBudgetPerPax.toLocaleString('en-IN')} per seat (inclusive of taxes)
   - Indicative Baseline Solo Fare: ₹${group.estIndividualFare.toLocaleString('en-IN')}

4. PROCUREMENT REQUIREMENTS:
   - Quotation Validity: Minimum 72 hours
   - Standard festive baggage allowance (15kg check-in + 7kg cabin for air / 2 bags for bus)
   - Block PNR issuance terms upon settlement

Please furnish your formal group quotation including net per-pax fare, applicable GST/carrier surcharges, and seat release deadlines by return communication.

Authorized Signatory,
Vikramaditya Singhania / Ananya Deshmukh
Commercial Group Operations Desk
ROUTOGETHER Platform
Email: procurement@routogether.com | Tel: +91 11 4982 0000
================================================================================`;

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          adminId: req.user.id,
          action: 'GENERATE_CARRIER_ENQUIRY',
          entityType: 'GROUP',
          entityId: group.id,
          detailsJson: JSON.stringify({ provider: targetProviderName, committedPax })
        }
      });
    }

    res.json({
      groupCode: group.groupCode,
      targetProvider: targetProviderName,
      committedPax,
      rfpText
    });
  } catch (error) {
    console.error('Carrier enquiry generation error:', error);
    res.status(500).json({ error: 'Failed to generate carrier enquiry.' });
  }
};


