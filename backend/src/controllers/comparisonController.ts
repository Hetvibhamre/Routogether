import { Request, Response } from 'express';
import {
  generateModalComparison,
  generateAlternativeTravelRecommendations
} from '../services/comparisonsEngine.js';
import prisma from '../prisma.js';

export const getComparison = async (req: Request, res: Response): Promise<void> => {
  try {
    const { originCity = 'Bengaluru', destinationCity = 'Delhi', travelDate } = req.query as Record<string, string>;
    const date = travelDate || new Date().toISOString().split('T')[0];

    // Check if we have route data in DB
    const routeInfo = await prisma.transportRoute.findFirst({
      where: {
        originCity: { equals: originCity.trim() },
        destinationCity: { equals: destinationCity.trim() }
      }
    });

    const modalOptions = generateModalComparison(originCity, destinationCity, date);
    const alternativeRecommendations = generateAlternativeTravelRecommendations(originCity, destinationCity, date);

    res.json({
      route: {
        originCity,
        destinationCity,
        travelDate: date,
        popularFestivalSeason: routeInfo?.popularFestivalSeason || 'PEAK_FESTIVE',
        standardDurationHours: routeInfo?.standardDurationHours || 2.5
      },
      modalOptions,
      alternativeRecommendations,
      disclaimer: 'Note: Group discounts are subject to provider availability and negotiated terms. Never guaranteed as a baseline right.'
    });
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ error: 'Failed to generate fare comparison.' });
  }
};

