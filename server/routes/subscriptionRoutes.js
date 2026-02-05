import express from 'express';
import {
  getSubscriptions,
  getSubscription,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  parseReceiptController,
  markAsPaid,
} from '../controllers/subscriptionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getSubscriptions)
  .post(createSubscription);

router.post('/parse-receipt', parseReceiptController);

router
  .route('/:id')
  .get(getSubscription)
  .put(updateSubscription)
  .delete(deleteSubscription);

router.post('/:id/mark-paid', markAsPaid);

export default router;
