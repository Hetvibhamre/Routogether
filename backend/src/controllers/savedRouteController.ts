import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types/index.js';

const saveRouteSchema = z.object({
  originCity: z.string().min(2, 'Origin city is required'),
  destinationCity: z.string().min(2, 'Destination city is required'),
  preferredMode: z.enum(['FLIGHT', 'TRAIN', 'BUS', 'PRIVATE_CHARTER', 'ANY']).default('ANY'),
  alertThresholdPax: z.number().int().min(5).max(100).default(20)
});

export const saveRoute = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const validated = saveRouteSchema.parse(req.body);

    if (validated.originCity.trim().toLowerCase() === validated.destinationCity.trim().toLowerCase()) {
      res.status(400).json({ error: 'Origin and destination cities cannot be identical.' });
      return;
    }

    const saved = await prisma.savedRoute.upsert({
      where: {
        userId_originCity_destinationCity: {
          userId: req.user.id,
          originCity: validated.originCity.trim(),
          destinationCity: validated.destinationCity.trim()
        }
      },
      create: {
        userId: req.user.id,
        originCity: validated.originCity.trim(),
        destinationCity: validated.destinationCity.trim(),
        preferredMode: validated.preferredMode,
        alertThresholdPax: validated.alertThresholdPax
      },
      update: {
        preferredMode: validated.preferredMode,
        alertThresholdPax: validated.alertThresholdPax
      }
    });

    res.status(201).json({
      message: `Route alert saved for ${saved.originCity} → ${saved.destinationCity}. You will receive in-app demand alerts when collective groups form on this corridor.`,
      savedRoute: saved
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Save route error:', error);
    res.status(500).json({ error: 'Failed to save route preference.' });
  }
};

export const getMySavedRoutes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const routes = await prisma.savedRoute.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ routes });
  } catch (error) {
    console.error('Get saved routes error:', error);
    res.status(500).json({ error: 'Failed to fetch saved routes.' });
  }
};

export const deleteSavedRoute = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { id } = req.params;

    const route = await prisma.savedRoute.findUnique({
      where: { id }
    });

    if (!route || route.userId !== req.user.id) {
      res.status(404).json({ error: 'Saved route not found or unauthorized.' });
      return;
    }

    await prisma.savedRoute.delete({
      where: { id }
    });

    res.json({ message: 'Saved route preference removed successfully.' });
  } catch (error) {
    console.error('Delete saved route error:', error);
    res.status(500).json({ error: 'Failed to delete saved route.' });
  }
};

