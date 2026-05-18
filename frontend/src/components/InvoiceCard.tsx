import { useNavigate } from 'react-router-dom';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  clientName: string;
  totalAmount: number;
  status: string;
  dueDate: string;
}

const InvoiceCard = ({ invoice }: { invoice: Invoice }) => {
  const navigate = useNavigate();

  const isOverdue =
    invoice.status !== 'paid' && new Date(invoice.dueDate) < new Date();

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div
      className="invoice-card"
      onClick={() => navigate(`/invoices/${invoice._id}`)}
    >
      <div className="invoice-card__header">
        <span className="invoice-card__number">{invoice.invoiceNumber}</span>
        <span
          className={`status-badge status-badge--${isOverdue ? 'overdue' : invoice.status}`}
        >
          {isOverdue ? 'Overdue' : invoice.status}
        </span>
      </div>
      <div className="invoice-card__body">
        <p className="invoice-card__client">{invoice.clientName}</p>
        <p className="invoice-card__amount">
          {formatCurrency(invoice.totalAmount)}
        </p>
      </div>
      <div className="invoice-card__footer">
        <span className="invoice-card__due">Due: {formatDate(invoice.dueDate)}</span>
      </div>
    </div>
  );
};

export default InvoiceCard;
