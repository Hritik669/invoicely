import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILineItem {
  name: string;
  quantity: number;
  rate: number;
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  user: Types.ObjectId;
  clientName: string;
  clientEmail: string;
  items: ILineItem[];
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid';
  dueDate: Date;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const lineItemSchema = new Schema<ILineItem>(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    rate: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    clientEmail: {
      type: String,
      required: [true, 'Client email is required'],
      lowercase: true,
      trim: true,
    },
    items: {
      type: [lineItemSchema],
      validate: {
        validator: (v: ILineItem[]) => v.length > 0,
        message: 'Invoice must have at least one line item',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid'],
      default: 'draft',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

invoiceSchema.index({ user: 1, status: 1 });

const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
export default Invoice;
