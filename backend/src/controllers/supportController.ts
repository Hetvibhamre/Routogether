import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types/index.js';

const createTicketSchema = z.object({
  category: z.enum(['BOOKING', 'REFUND', 'GROUP_QUERY', 'COMPLAINT', 'OTHER']),
  subject: z.string().min(5),
  message: z.string().min(10),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  groupId: z.string().uuid().optional()
});

function generateTicketNumber(): string {
  return `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
}

export const createTicket = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const validated = createTicketSchema.parse(req.body);

    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber: generateTicketNumber(),
        userId: req.user.id,
        groupId: validated.groupId || null,
        category: validated.category,
        subject: validated.subject,
        message: validated.message,
        priority: validated.priority,
        status: 'OPEN'
      }
    });

    res.status(201).json({
      message: 'Support ticket submitted successfully. Our operations team will respond promptly.',
      ticket
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create ticket error:', error);
    res.status(500).json({ error: 'Failed to submit ticket.' });
  }
};

export const getUserTickets = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const tickets = await prisma.supportTicket.findMany({
      where: { userId: req.user.id },
      include: { group: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ tickets });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({ error: 'Failed to get tickets.' });
  }
};

export const getAdminTickets = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const tickets = await prisma.supportTicket.findMany({
      include: {
        user: { select: { fullName: true, email: true, phone: true } },
        group: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ tickets });
  } catch (error) {
    console.error('Admin tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets.' });
  }
};

export const updateTicketStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, adminResponse } = req.body;

    const updated = await prisma.supportTicket.update({
      where: { id },
      data: {
        status: status || undefined,
        adminResponse: adminResponse || undefined
      }
    });

    res.json({
      message: 'Ticket updated successfully',
      ticket: updated
    });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ error: 'Failed to update ticket.' });
  }
};

export const getNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 30
    });

    res.json({ notifications });
  } catch (error) {
    console.error('Notifications error:', error);
    res.status(500).json({ error: 'Failed to retrieve notifications.' });
  }
};

export const markNotificationRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { id } = req.params;
    await prisma.notification.updateMany({
      where: { id, userId: req.user.id },
      data: { isRead: true }
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
};

