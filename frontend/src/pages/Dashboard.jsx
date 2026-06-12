import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import ApplicationForm from '../components/ApplicationForm.jsx';

const STATUSES = ['', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [filters, setFilters] = useState({ company: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (filters.company) params.company = filters.company;
      if (filters.role) params.role = filters.role;
      if (filters.status) params.status = filters.status;

      const res = await api.get('/applications', { params });
      setData(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      fetchData();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const handleSaved = () => {
    setEditing(null);
    fetchData();
  };

  return (
    <div className="container">
      <h1>Job Applications</h1>

      <ApplicationForm
        editing={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />

      <div className="card">
        <h3>Applications</h3>
        <div className="filters">
          <div>
            <label>Company</label>
            <input
              value={filters.company}
              onChange={(e) => handleFilterChange('company', e.target.value)}
              placeholder="Search company..."
            />
          </div>
          <div>
            <label>Role</label>
            <input
              value={filters.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
              placeholder="Search role..."
            />
          </div>
          <div>
            <label>Status</label>
            <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s || 'All'}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="error">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr><td colSpan={6}>No applications found.</td></tr>
                )}
                {data.map((app) => (
                  <tr key={app.id}>
                    <td>{app.company}</td>
                    <td>{app.role}</td>
                    <td><span className={`status-badge status-${app.status}`}>{app.status}</span></td>
                    <td>{app.notes}</td>
                    <td>{new Date(app.created_at).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => setEditing(app)} style={{ marginRight: 6 }}>Edit</button>
                      <button onClick={() => handleDelete(app.id)} style={{ background: '#dc2626' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</span>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
