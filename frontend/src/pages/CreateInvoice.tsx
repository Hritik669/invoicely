import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

interface LineItem {
  name: string;
  quantity: number;
  rate: number;
}

const emptyItem: LineItem = { name: '', quantity: 1, rate: 0 };

const CreateInvoice = () => {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<LineItem[]>([{ ...emptyItem }]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const lineTotal = (item: LineItem) => item.quantity * item.rate;
  const grandTotal = items.reduce((sum, item) => sum + lineTotal(item), 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/invoices', {
        clientName,
        clientEmail,
        dueDate,
        items: items.map((item) => ({
          name: item.name,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
        })),
      });
      navigate(`/invoices/${data._id}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to create invoice. Please check your inputs.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-invoice">
      <h1>Create Invoice</h1>

      {error && <div className="alert alert--error">{error}</div>}

      <form onSubmit={handleSubmit} className="invoice-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="clientName">Client Name</label>
            <input
              id="clientName"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client or company name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="clientEmail">Client Email</label>
            <input
              id="clientEmail"
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="line-items">
          <h2>Line Items</h2>
          <div className="line-items__header">
            <span>Item Name</span>
            <span>Qty</span>
            <span>Rate</span>
            <span>Total</span>
            <span></span>
          </div>

          {items.map((item, index) => (
            <div key={index} className="line-item-row">
              <input
                type="text"
                placeholder="Item description"
                value={item.name}
                onChange={(e) => updateItem(index, 'name', e.target.value)}
                required
              />
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, 'quantity', parseInt(e.target.value) || 1)
                }
                required
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.rate}
                onChange={(e) =>
                  updateItem(index, 'rate', parseFloat(e.target.value) || 0)
                }
                required
              />
              <span className="line-item-total">
                {formatCurrency(lineTotal(item))}
              </span>
              <button
                type="button"
                className="btn btn-icon btn-remove"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
              >
                &times;
              </button>
            </div>
          ))}

          <button type="button" className="btn btn-secondary" onClick={addItem}>
            + Add Line Item
          </button>
        </div>

        <div className="invoice-total">
          <span>Grand Total</span>
          <span className="invoice-total__amount">{formatCurrency(grandTotal)}</span>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;
