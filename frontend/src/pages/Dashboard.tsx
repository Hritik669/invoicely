import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';
import SummaryCard from '../components/SummaryCard';

interface Summary {
  total: number;
  paid: number;
  pending: number;
  overdue: number;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Summary>({
    total: 0,
    paid: 0,
    pending: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get('/invoices/summary');
        setSummary(data);
      } catch (err) {
        console.error('Failed to fetch summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return <div className="loading-screen">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <h1>Welcome back, {user?.name}</h1>
          <p className="dashboard__subtitle">
            Here's an overview of your invoices
          </p>
        </div>
        <Link to="/invoices/new" className="btn btn-primary">
          + Create Invoice
        </Link>
      </div>

      <div className="summary-grid">
        <SummaryCard title="Total Invoices" count={summary.total} variant="total" />
        <SummaryCard title="Paid" count={summary.paid} variant="paid" />
        <SummaryCard title="Pending" count={summary.pending} variant="pending" />
        <SummaryCard title="Overdue" count={summary.overdue} variant="overdue" />
      </div>

      <div className="dashboard__actions">
        <Link to="/invoices" className="btn btn-secondary">
          View All Invoices
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
