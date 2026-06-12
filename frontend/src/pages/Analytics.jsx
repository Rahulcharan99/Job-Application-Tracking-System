import React, { useState, useEffect } from 'react';
import api from '../api/client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = {
  Applied: '#1e40af',
  Interview: '#92400e',
  Offer: '#065f46',
  Rejected: '#991b1b',
};

export default function Analytics() {
  const [statusData, setStatusData] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [statusRes, timeRes] = await Promise.all([
          api.get('/analytics/status'),
          api.get('/analytics/time-series', { params: { months: 12 } }),
        ]);
        setStatusData(statusRes.data.data);
        setTimeSeriesData(timeRes.data.data);
      } catch (err) {
        setError('Failed to load analytics');
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="container">
      <h1>Analytics</h1>
      {error && <div className="error">{error}</div>}

      <div className="charts-row">
        <div className="card">
          <h3>Status Distribution</h3>
          {statusData.length === 0 ? (
            <p>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.status} fill={COLORS[entry.status] || '#888'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3>Applications Per Month</h3>
          {timeSeriesData.length === 0 ? (
            <p>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
