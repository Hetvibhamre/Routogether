import { Router } from 'express';
import {
  getAdminOverview,
  updateGroupStatus,
  mergeGroups,
  recordQuotation,
  publishGroupOffer,
  listProviders,
  createProvider,
  getAuditLogs,
  generateCarrierEnquiry
} from '../controllers/adminController.js';
import { getAdminTickets, updateTicketStatus } from '../controllers/supportController.js';
import { requireAuth, requireOpsOrAdmin } from '../middleware/auth.js';

const router = Router();

// Protect all admin routes with authentication and staff role checks
router.use(requireAuth, requireOpsOrAdmin);

router.get('/overview', getAdminOverview);
router.patch('/groups/:id/status', updateGroupStatus);
router.post('/groups/:id/enquiry', generateCarrierEnquiry);
router.post('/groups/merge', mergeGroups);

// Bulk Negotiation & Quotation routes
router.post('/quotations', recordQuotation);
router.post('/offers/publish', publishGroupOffer);

// Providers
router.get('/providers', listProviders);
router.post('/providers', createProvider);

// Support & Audits
router.get('/tickets', getAdminTickets);
router.patch('/tickets/:id', updateTicketStatus);
router.get('/audit-logs', getAuditLogs);

export default router;

