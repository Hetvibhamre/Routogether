import { Router } from 'express';
import {
  createTicket,
  getUserTickets,
  getNotifications,
  markNotificationRead
} from '../controllers/supportController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/tickets', requireAuth, createTicket);
router.get('/tickets', requireAuth, getUserTickets);
router.get('/notifications', requireAuth, getNotifications);
router.patch('/notifications/:id/read', requireAuth, markNotificationRead);

export default router;

