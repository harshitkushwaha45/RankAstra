import { Router } from 'express';
import {
  getPyqFigure,
  getPyqIndex,
  getPyqItem,
  getPyqOverviewStats,
  getPyqSessionStatus,
  loginPyqAccess,
  logoutPyqAccess,
  registerPyqAccess,
  submitPyqAnswer,
} from '../controllers/pyqController.js';
import {
  adminApproveRegistration,
  adminGetOverview,
  adminLogin,
  adminLogout,
  adminRejectRegistration,
  adminRevokeRegistration,
  adminStatus,
} from '../controllers/pyqAdminController.js';
import {
  adminCreateArticle,
  adminDeleteArticle,
  adminListArticles,
} from '../controllers/articleController.js';
import {
  adminListEnquiries,
  adminUpdateEnquiryStatus,
} from '../controllers/enquiryController.js';
import { requirePyqAdmin, requirePyqSession } from '../middleware/pyqAuth.js';
import { pyqAuthRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public summary stats (counts only, zero private content)
router.get('/overview', getPyqOverviewStats);

// Student registration & access-code authentication
router.post('/register', pyqAuthRateLimiter, registerPyqAccess);
router.post('/login', pyqAuthRateLimiter, loginPyqAccess);
router.post('/logout', logoutPyqAccess);
router.get('/status', getPyqSessionStatus);

// Guest 300-question sample endpoints
router.get('/free/index', getPyqIndex('free'));
router.get('/free/items/:id', getPyqItem('free'));
router.post('/free/items/:id/answer', submitPyqAnswer('free'));
router.get('/free/figures/:filename', getPyqFigure('free'));

// Protected 3,657-question full bank endpoints
router.get('/full/index', requirePyqSession, getPyqIndex('full'));
router.get('/full/items/:id', requirePyqSession, getPyqItem('full'));
router.post('/full/items/:id/answer', requirePyqSession, submitPyqAnswer('full'));
router.get('/full/figures/:filename', requirePyqSession, getPyqFigure('full'));

// Protected admin payment verification & access code lifecycle
router.post('/admin/login', pyqAuthRateLimiter, adminLogin);
router.post('/admin/logout', adminLogout);
router.get('/admin/status', adminStatus);
router.get('/admin/overview', requirePyqAdmin, adminGetOverview);
router.post('/admin/registrations/:id/approve', requirePyqAdmin, adminApproveRegistration);
router.post('/admin/registrations/:id/reject', requirePyqAdmin, adminRejectRegistration);
router.post('/admin/registrations/:id/revoke', requirePyqAdmin, adminRevokeRegistration);

// Protected article publishing desk (shares PYQ admin session & /api/pyq/admin cookie scope)
router.get('/admin/articles', requirePyqAdmin, adminListArticles);
router.post('/admin/articles', requirePyqAdmin, adminCreateArticle);
router.delete('/admin/articles/:id', requirePyqAdmin, adminDeleteArticle);

// Protected mentorship direct enrollments & enquiry desk
router.get('/admin/enquiries', requirePyqAdmin, adminListEnquiries);
router.post('/admin/enquiries/:id/status', requirePyqAdmin, adminUpdateEnquiryStatus);

export default router;
