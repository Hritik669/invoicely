import { Router } from 'express';
import authenticate from '../middleware/auth';
import {
  createOrder,
  verifyPayment,
  handleWebhook,
} from '../controllers/paymentController';

const router = Router();

router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/webhook', handleWebhook);

export default router;
