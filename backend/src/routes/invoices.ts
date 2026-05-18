import { Router } from 'express';
import authenticate from '../middleware/auth';
import {
  createInvoice,
  getInvoices,
  getInvoiceSummary,
  getInvoiceById,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
} from '../controllers/invoiceController';
import { invoiceRules, handleValidationErrors } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/summary', getInvoiceSummary);
router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.post('/', invoiceRules, handleValidationErrors, createInvoice);
router.patch('/:id', updateInvoice);
router.patch('/:id/status', updateInvoiceStatus);
router.delete('/:id', deleteInvoice);

export default router;
