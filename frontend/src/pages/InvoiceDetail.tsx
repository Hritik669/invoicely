import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface LineItem {
  name: string;
  quantity: number;
  rate: number;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  items: LineItem[];
  totalAmount: number;
  status: string;
  dueDate: string;
  createdAt: string;
}

const InvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInvoice = useCallback(async () => {
    try {
      const { data } = await api.get(`/invoices/${id}`);
      setInvoice(data);
    } catch {
      navigate('/invoices');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchInvoice();
  }, [fetchInvoice]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const handleMarkSent = async () => {
    setActionLoading(true);
    try {
      const { data } = await api.patch(`/invoices/${id}/status`, {
        status: 'sent',
      });
      setInvoice(data);
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    setActionLoading(true);
    try {
      await api.delete(`/invoices/${id}`);
      navigate('/invoices');
    } catch (err) {
      console.error('Failed to delete invoice:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayNow = async () => {
    setActionLoading(true);
    try {
      const { data } = await api.post('/payments/create-order', {
        invoiceId: id,
      });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Invoicely',
        description: `Payment for ${invoice?.invoiceNumber}`,
        order_id: data.orderId,
        handler: async (response: any) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await fetchInvoice();
          } catch (err) {
            console.error('Payment verification failed:', err);
          }
        },
        prefill: {
          email: invoice?.clientEmail,
        },
        theme: {
          color: '#4F46E5',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error('Failed to initiate payment:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading invoice...</div>;
  }

  if (!invoice) return null;

  const isOverdue =
    invoice.status !== 'paid' && new Date(invoice.dueDate) < new Date();

  return (
    <div className="invoice-detail">
      <div className="invoice-detail__header">
        <div>
          <h1>{invoice.invoiceNumber}</h1>
          <span
            className={`status-badge status-badge--${isOverdue ? 'overdue' : invoice.status}`}
          >
            {isOverdue ? 'Overdue' : invoice.status}
          </span>
        </div>
        <div className="invoice-detail__actions">
          {invoice.status === 'draft' && (
            <>
              <button
                className="btn btn-secondary"
                onClick={handleMarkSent}
                disabled={actionLoading}
              >
                Mark as Sent
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={actionLoading}
              >
                Delete
              </button>
            </>
          )}
          {invoice.status === 'sent' && (
            <button
              className="btn btn-primary"
              onClick={handlePayNow}
              disabled={actionLoading}
            >
              Pay Now
            </button>
          )}
          {invoice.status === 'paid' && (
            <span className="paid-label">Payment Complete</span>
          )}
        </div>
      </div>

      <div className="invoice-detail__info">
        <div className="info-group">
          <h3>Bill To</h3>
          <p className="info-value">{invoice.clientName}</p>
          <p className="info-sub">{invoice.clientEmail}</p>
        </div>
        <div className="info-group">
          <h3>Invoice Date</h3>
          <p className="info-value">{formatDate(invoice.createdAt)}</p>
        </div>
        <div className="info-group">
          <h3>Due Date</h3>
          <p className={`info-value ${isOverdue ? 'text-danger' : ''}`}>
            {formatDate(invoice.dueDate)}
          </p>
        </div>
      </div>

      <table className="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>{formatCurrency(item.rate)}</td>
              <td>{formatCurrency(item.quantity * item.rate)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total</td>
            <td className="total-cell">{formatCurrency(invoice.totalAmount)}</td>
          </tr>
        </tfoot>
      </table>

      <button className="btn btn-secondary" onClick={() => navigate('/invoices')}>
        Back to Invoices
      </button>
    </div>
  );
};

export default InvoiceDetail;
