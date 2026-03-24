import React, { useState } from 'react';
import './TransactionSearch.css';
import { searchTransactions } from '../api/blockchain.api';
import { formatAmount, formatTimestamp } from '../utils/formatters';

const TransactionSearch = () => {
  const [filters, setFilters] = useState({
    fromAddress: '',
    toAddress: '',
    minAmount: '',
    maxAmount: '',
    startDate: '',
    endDate: '',
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await searchTransactions(filters);
      setResults(res.results || []);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFilters({
      fromAddress: '',
      toAddress: '',
      minAmount: '',
      maxAmount: '',
      startDate: '',
      endDate: '',
    });
    setResults([]);
  };

  return (
    <div className="transaction-search">
      <h2 className="panel-title">Transaction Search</h2>

      <form className="form-grid" onSubmit={handleSearch}>
        <div className="form-group">
          <label>From Address</label>
          <input
            type="text"
            name="fromAddress"
            value={filters.fromAddress}
            onChange={handleChange}
            placeholder="e.g., address1"
          />
        </div>

        <div className="form-group">
          <label>To Address</label>
          <input
            type="text"
            name="toAddress"
            value={filters.toAddress}
            onChange={handleChange}
            placeholder="e.g., address2"
          />
        </div>

        <div className="form-group">
          <label>Min Amount</label>
          <input
            type="number"
            name="minAmount"
            value={filters.minAmount}
            onChange={handleChange}
            placeholder="0"
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label>Max Amount</label>
          <input
            type="number"
            name="maxAmount"
            value={filters.maxAmount}
            onChange={handleChange}
            placeholder="0"
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label>Start Date</label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-buttons">
          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button
            type="button"
            className="clear-button"
            onClick={handleClear}
            disabled={loading}
          >
            Clear
          </button>
        </div>
      </form>

      {results.length === 0 && !loading && <p className="no-results">No transactions found.</p>}

      {results.length > 0 && (
        <ul className="transactions-list">
          {results.map((tx, idx) => (
            <li key={idx} className="transaction-item">
              <div className="tx-from">
                <span className="tx-label">From:</span>
                <span className="tx-address">{tx.fromAddress || 'Mining Reward'}</span>
              </div>
              <div className="tx-arrow">→</div>
              <div className="tx-to">
                <span className="tx-label">To:</span>
                <span className="tx-address">{tx.toAddress || '—'}</span>
              </div>
              <div className="tx-amount">{formatAmount(tx.amount)}</div>
              <div className="tx-timestamp">{formatTimestamp(tx.timestamp)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TransactionSearch;
