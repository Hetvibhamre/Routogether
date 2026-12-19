import { Router } from 'express';
import {
  listGroups,
  getGroupById,
  createGroup,
  joinGroup,
  leaveGroup,
  getMyGroups
} from '../controllers/groupController.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listGroups);
router.get('/my/all', requireAuth, getMyGroups);
router.get('/:id', optionalAuth, getGroupById);
router.post('/', requireAuth, createGroup);
router.post('/:id/join', requireAuth, joinGroup);
router.post('/:id/leave', requireAuth, leaveGroup);

export default router;

