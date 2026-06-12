const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

// GET /analytics/status - status distribution
router.get('/status', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT status, COUNT(*) AS count
       FROM job_applications
       WHERE user_id = $1
       GROUP BY status
       ORDER BY status`,
      [req.user.id]
    );

    const data = result.rows.map((row) => ({
      status: row.status,
      count: parseInt(row.count),
    }));

    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /analytics/time-series - applications per month
// optional query params: months (default 12)
router.get('/time-series', async (req, res) => {
  try {
    const months = Math.min(Math.max(parseInt(req.query.months) || 12, 1), 60);

    const result = await pool.query(
      `SELECT TO_CHAR(date_trunc('month', created_at), 'YYYY-MM') AS month,
              COUNT(*) AS count
       FROM job_applications
       WHERE user_id = $1
         AND created_at >= date_trunc('month', NOW()) - INTERVAL '${months} months'
       GROUP BY month
       ORDER BY month`,
      [req.user.id]
    );

    const data = result.rows.map((row) => ({
      month: row.month,
      count: parseInt(row.count),
    }));

    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
