import { Router } from 'express';
import { saveRoute, getMySavedRoutes, deleteSavedRoute } from '../controllers/savedRouteController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', saveRoute);
router.get('/', getMySavedRoutes);
router.delete('/:id', deleteSavedRoute);

export default router;

