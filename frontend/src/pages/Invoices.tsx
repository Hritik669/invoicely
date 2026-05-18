import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import InvoiceCard from '../components/InvoiceCard';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  clientName: string;
  totalAmount: number;
  status: string;
  dueDate: string;
}

const statusFilters = ['all', 'draft', 'sent', 'paid'] as const;

const Invoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      setLoading(true);
      try {
        const params = activeFilter !== 'all' ? { status: activeFilter } : {};
        const { data } = await api.get('/invoices', { params });
        setInvoices(data);
      } catch (err) {
        console.error('Failed to fetch invoices:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, [activeFilter]);

  return (
    <div className="invoices-page">
      <div className="invoices-page__header">
        <h1>Invoices</h1>
        <Link to="/invoices/new" className="btn btn-primary">
          + New Invoice
        </Link>
      </div>

      <div className="filter-tabs">
        {statusFilters.map((filter) => (
          <button
            key={filter}
            className={`filter-tab ${activeFilter === filter ? 'filter-tab--active' : ''}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-screen">Loading invoices...</div>
      ) : invoices.length === 0 ? (
        <div className="empty-state">
          <p>No invoices found</p>
          <Link to="/invoices/new" className="btn btn-primary">
            Create your first invoice
          </Link>
        </div>
      ) : (
        <div className="invoices-grid">
          {invoices.map((invoice) => (
            <InvoiceCard key={invoice._id} invoice={invoice} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Invoices;
