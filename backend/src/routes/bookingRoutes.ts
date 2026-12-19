import { Router } from 'express';
import {
  createBookingCheckout,
  getMyBookings,
  getBookingDetails,
  requestRefund
} from '../controllers/bookingController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/checkout', requireAuth, createBookingCheckout);
router.get('/my', requireAuth, getMyBookings);
router.get('/:id', requireAuth, getBookingDetails);
router.post('/refund', requireAuth, requestRefund);

export default router;

