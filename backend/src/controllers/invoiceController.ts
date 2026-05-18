import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import Invoice, { ILineItem } from '../models/Invoice';
import generateInvoiceNumber from '../utils/generateInvoiceNumber';

const calculateTotal = (items: ILineItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity * item.rate, 0);

export const createInvoice = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { clientName, clientEmail, items, dueDate, status } = req.body;
    const invoiceNumber = await generateInvoiceNumber();
    const totalAmount = calculateTotal(items);

    const invoice = await Invoice.create({
      invoiceNumber,
      user: req.user!.userId,
      clientName,
      clientEmail,
      items,
      totalAmount,
      dueDate,
      status: status || 'draft',
    });

    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
};

export const getInvoices = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.query;
    const filter: Record<string, unknown> = { user: req.user!.userId };

    if (status && ['draft', 'sent', 'paid'].includes(status as string)) {
      filter.status = status;
    }

    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    next(error);
  }
};

export const getInvoiceSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const now = new Date();

    const [total, paid, draft, sent, overdue] = await Promise.all([
      Invoice.countDocuments({ user: userId }),
      Invoice.countDocuments({ user: userId, status: 'paid' }),
      Invoice.countDocuments({ user: userId, status: 'draft' }),
      Invoice.countDocuments({ user: userId, status: 'sent' }),
      Invoice.countDocuments({
        user: userId,
        status: { $in: ['draft', 'sent'] },
        dueDate: { $lt: now },
      }),
    ]);

    res.json({
      total,
      paid,
      pending: draft + sent,
      overdue,
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user!.userId,
    });

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

export const updateInvoice = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user!.userId,
    });

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    if (invoice.status !== 'draft') {
      res.status(400).json({ message: 'Only draft invoices can be edited' });
      return;
    }

    const { clientName, clientEmail, items, dueDate } = req.body;

    if (clientName) invoice.clientName = clientName;
    if (clientEmail) invoice.clientEmail = clientEmail;
    if (dueDate) invoice.dueDate = dueDate;
    if (items) {
      invoice.items = items;
      invoice.totalAmount = calculateTotal(items);
    }

    await invoice.save();
    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

export const updateInvoiceStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.body;

    if (!status || !['draft', 'sent', 'paid'].includes(status)) {
      res.status(400).json({ message: 'Invalid status value' });
      return;
    }

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, user: req.user!.userId },
      { status },
      { new: true }
    );

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

export const deleteInvoice = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user!.userId,
    });

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    if (invoice.status !== 'draft') {
      res
        .status(400)
        .json({ message: 'Only draft invoices can be deleted' });
      return;
    }

    await Invoice.deleteOne({ _id: invoice._id });
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    next(error);
  }
};
