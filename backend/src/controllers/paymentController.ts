import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth';
import Invoice from '../models/Invoice';
import razorpayInstance from '../config/razorpay';

export const createOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { invoiceId } = req.body;

    const invoice = await Invoice.findOne({
      _id: invoiceId,
      user: req.user!.userId,
    });

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found' });
      return;
    }

    if (invoice.status === 'paid') {
      res.status(400).json({ message: 'Invoice is already paid' });
      return;
    }

    // Razorpay expects amount in paise (smallest currency unit)
    const options = {
      amount: Math.round(invoice.totalAmount * 100),
      currency: 'INR',
      receipt: invoice.invoiceNumber,
      notes: {
        invoiceId: invoice._id!.toString(),
        invoiceNumber: invoice.invoiceNumber,
      },
    };

    const order = await razorpayInstance.orders.create(options);

    invoice.razorpayOrderId = order.id;
    await invoice.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      res.status(400).json({ message: 'Payment verification failed' });
      return;
    }

    const invoice = await Invoice.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        status: 'paid',
        razorpayPaymentId: razorpay_payment_id,
      },
      { new: true }
    );

    if (!invoice) {
      res.status(404).json({ message: 'Invoice not found for this order' });
      return;
    }

    res.json({ message: 'Payment verified successfully', invoice });
  } catch (error) {
    next(error);
  }
};

/**
 * Razorpay sends webhook events for asynchronous payment status updates.
 * This acts as a fallback in case the client-side verification doesn't complete.
 */
export const handleWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET as string;
    const signature = req.headers['x-razorpay-signature'] as string;

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (expectedSignature !== signature) {
      res.status(400).json({ message: 'Invalid webhook signature' });
      return;
    }

    const event = req.body.event;

    if (event === 'payment.captured') {
      const payment = req.body.payload.payment.entity;
      const orderId = payment.order_id;

      await Invoice.findOneAndUpdate(
        { razorpayOrderId: orderId },
        {
          status: 'paid',
          razorpayPaymentId: payment.id,
        }
      );
    }

    res.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
};
