import React, { useState, useEffect } from 'react';
import api from '../api/client';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState({ company: '', role: '', status: 'Applied', notes: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (editing) {
      setForm({
        company: editing.company,
        role: editing.role,
        status: editing.status,
        notes: editing.notes || '',
      });
    } else {
      setForm({ company: '', role: '', status: 'Applied', notes: '' });
    }
  }, [editing]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/applications/${editing.id}`, form);
      } else {
        await api.post('/applications', form);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    }
  };

  return (
    <div className="card">
      <h3>{editing ? 'Edit Application' : 'New Application'}</h3>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-grid">
          <div>
            <label>Company</label>
            <input
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label>Role</label>
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              style={{ width: '100%' }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="full">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              style={{ width: '100%' }}
            />
          </div>
        </div>
        <button type="submit">{editing ? 'Update' : 'Add Application'}</button>
        {editing && (
          <button type="button" onClick={onCancel} style={{ marginLeft: 8, background: '#6b7280' }}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}
