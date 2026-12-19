import { Router } from 'express';
import { findMatches } from '../controllers/matchingController.js';

const router = Router();

router.get('/', findMatches);

export default router;

