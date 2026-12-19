import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types/index.js';

const checkoutSchema = z.object({
  groupId: z.string().uuid(),
  offerId: z.string().uuid(),
  passengerCount: z.number().int().min(1).max(10).default(1),
  paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING']).default('UPI'),
  passengerDetails: z.array(z.object({
    fullName: z.string().min(2),
    age: z.number().int().min(1).max(120),
    gender: z.string()
  })).optional()
});

const refundRequestSchema = z.object({
  bookingId: z.string().uuid(),
  reason: z.string().min(5, 'Reason must be at least 5 characters')
});

function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'RTG-';
  for (let i = 0; i < 6; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export const createBookingCheckout = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const validated = checkoutSchema.parse(req.body);

    const group = await prisma.travelGroup.findUnique({
      where: { id: validated.groupId }
    });

    if (!group) {
      res.status(404).json({ error: 'Travel group not found.' });
      return;
    }

    const offer = await prisma.groupOffer.findUnique({
      where: { id: validated.offerId },
      include: { quotation: { include: { provider: true } } }
    });

    if (!offer || offer.status !== 'ACTIVE') {
      res.status(400).json({ error: 'This group offer has expired or is no longer available.' });
      return;
    }

    // Check expiry
    if (new Date(offer.expiresAt) < new Date()) {
      res.status(400).json({ error: 'This negotiated quotation offer has expired.' });
      return;
    }

    const baseAmount = offer.offerPerPaxFare * validated.passengerCount;
    const bookingFee = offer.bookingFeePerPax * validated.passengerCount;
    const totalPaid = baseAmount + bookingFee;

    const bookingRef = generateBookingReference();

    // Use a Prisma transaction to ensure atomicity and enforce inventory quota
    const result = await prisma.$transaction(async (tx) => {
      // 0. Enforce seat quota limit (prevent race condition overselling)
      const existingConfirmedBookings = await tx.booking.findMany({
        where: {
          offerId: offer.id,
          status: 'CONFIRMED'
        },
        select: { passengerCount: true }
      });

      const currentTotalBooked = existingConfirmedBookings.reduce((sum, b) => sum + b.passengerCount, 0);
      const allocatedSeats = offer.quotation.seatsAllocated;

      if (currentTotalBooked + validated.passengerCount > allocatedSeats) {
        throw new Error(
          `Insufficient seats remaining. Available: ${Math.max(0, allocatedSeats - currentTotalBooked)}, Requested: ${validated.passengerCount}.`
        );
      }

      // 1. Create Booking
      const booking = await tx.booking.create({
        data: {
          bookingReference: bookingRef,
          groupId: group.id,
          userId: req.user!.id,
          offerId: offer.id,
          passengerCount: validated.passengerCount,
          baseAmount,
          bookingFee,
          totalPaid,
          status: 'CONFIRMED',
          ticketDetailsJson: JSON.stringify({
            pnr: `6E${Math.floor(100000 + Math.random() * 900000)}`,
            providerName: offer.quotation.provider.name,
            transportMode: offer.quotation.transportMode,
            allocatedSeats: Array.from({ length: validated.passengerCount }, (_, i) => `Seat ${12 + i}${String.fromCharCode(65 + i)}`),
            travelDate: group.travelDate,
            originCity: group.originCity,
            destinationCity: group.destinationCity,
            passengers: validated.passengerDetails || [{ fullName: req.user!.fullName, age: 28, gender: 'Adult' }]
          })
        }
      });

      // 2. Create Payment Record (Simulated Razorpay / Production Gateway)
      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          paymentGateway: 'SIMULATED_RAZORPAY',
          gatewayPaymentId: `pay_sim_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
          gatewayOrderId: `order_sim_${Date.now()}`,
          amount: totalPaid,
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod: validated.paymentMethod,
          paidAt: new Date()
        }
      });

      // 3. Upgrade passenger stage to CONFIRMED
      await tx.groupPassenger.upsert({
        where: {
          groupId_userId: {
            groupId: group.id,
            userId: req.user!.id
          }
        },
        create: {
          groupId: group.id,
          userId: req.user!.id,
          passengerCount: validated.passengerCount,
          stage: 'CONFIRMED',
          maxBudgetPerPax: offer.offerPerPaxFare
        },
        update: {
          stage: 'CONFIRMED',
          passengerCount: validated.passengerCount
        }
      });

      // 4. Create Notification
      await tx.notification.create({
        data: {
          userId: req.user!.id,
          title: `Booking Confirmed! 🎟️ Ref: ${bookingRef}`,
          message: `Your collective travel booking for ${group.originCity} → ${group.destinationCity} has been confirmed at the negotiated rate of ₹${offer.offerPerPaxFare.toLocaleString('en-IN')}/pax.`,
          type: 'BOOKING_CONFIRMED',
          link: `/bookings/${booking.id}`
        }
      });

      return { booking, payment };
    });

    res.status(201).json({
      message: 'Booking successfully confirmed via verified simulated payment environment.',
      booking: result.booking,
      payment: result.payment,
      isSimulatedGateway: true,
      simulationNotice: 'Simulated Payment Gateway: No real credit card or bank funds were deducted. Live provider ticket issuance simulated successfully.'
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Booking checkout error:', error);
    res.status(500).json({ error: 'Failed to process booking transaction.' });
  }
};

export const getMyBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        group: true,
        offer: {
          include: {
            quotation: {
              include: { provider: true }
            }
          }
        },
        payments: true,
        refunds: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ bookings });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ error: 'Failed to retrieve bookings.' });
  }
};

export const getBookingDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        group: true,
        offer: {
          include: {
            quotation: {
              include: { provider: true }
            }
          }
        },
        payments: true,
        refunds: true
      }
    });

    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    // Security check: Customer can only view their own bookings
    if (req.user.role === 'CUSTOMER' && booking.userId !== req.user.id) {
      res.status(403).json({ error: 'Access denied: You cannot view bookings of another user.' });
      return;
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Failed to retrieve booking.' });
  }
};

export const requestRefund = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const validated = refundRequestSchema.parse(req.body);

    const booking = await prisma.booking.findUnique({
      where: { id: validated.bookingId },
      include: { payments: true }
    });

    if (!booking || (booking.userId !== req.user.id && req.user.role !== 'ADMIN')) {
      res.status(404).json({ error: 'Booking not found or unauthorized.' });
      return;
    }

    if (booking.status === 'REFUNDED') {
      res.status(400).json({ error: 'This booking has already been refunded.' });
      return;
    }

    const successfulPayment = booking.payments.find((p) => p.status === 'SUCCESS');

    const refund = await prisma.refund.create({
      data: {
        bookingId: booking.id,
        paymentId: successfulPayment?.id || null,
        amount: booking.totalPaid,
        reason: validated.reason,
        status: 'PROCESSED',
        processedAt: new Date()
      }
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'REFUNDED' }
    });

    // Notify user
    await prisma.notification.create({
      data: {
        userId: booking.userId,
        title: `Refund Processed: ₹${booking.totalPaid.toLocaleString('en-IN')}`,
        message: `Your cancellation & refund for booking ${booking.bookingReference} has been processed successfully under provider policy.`,
        type: 'GENERAL',
        link: `/bookings/${booking.id}`
      }
    });

    res.json({
      message: 'Refund requested and processed successfully under standard terms.',
      refund
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Refund error:', error);
    res.status(500).json({ error: 'Failed to process refund request.' });
  }
};

