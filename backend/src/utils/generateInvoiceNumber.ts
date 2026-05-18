import Invoice from '../models/Invoice';

/**
 * Generates a unique invoice number in format INV-YYYYMMDD-XXXX
 * where XXXX is a zero-padded sequential counter per day.
 */
const generateInvoiceNumber = async (): Promise<string> => {
  const now = new Date();
  const dateStr =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');

  const prefix = `INV-${dateStr}`;

  const lastInvoice = await Invoice.findOne({
    invoiceNumber: { $regex: `^${prefix}` },
  })
    .sort({ invoiceNumber: -1 })
    .lean();

  let sequence = 1;
  if (lastInvoice) {
    const lastSeq = parseInt(lastInvoice.invoiceNumber.split('-')[2], 10);
    sequence = lastSeq + 1;
  }

  return `${prefix}-${String(sequence).padStart(4, '0')}`;
};

export default generateInvoiceNumber;
