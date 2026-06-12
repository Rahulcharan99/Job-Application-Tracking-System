const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');

const router = express.Router();

const VALID_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// GET /applications - list with pagination & filtering
// query params: page, limit, company, role, status, sortBy, sortOrder
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const { company, role, status } = req.query;

    const sortableColumns = ['created_at', 'company', 'role', 'status', 'id'];
    const sortBy = sortableColumns.includes(req.query.sortBy) ? req.query.sortBy : 'created_at';
    const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const conditions = ['user_id = $1'];
    const values = [req.user.id];
    let idx = 2;

    if (company) {
      conditions.push(`company ILIKE $${idx}`);
      values.push(`%${company}%`);
      idx++;
    }
    if (role) {
      conditions.push(`role ILIKE $${idx}`);
      values.push(`%${role}%`);
      idx++;
    }
    if (status) {
      conditions.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*) FROM job_applications ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);

    const dataQuery = `
      SELECT id, company, role, status, notes, created_at
      FROM job_applications
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${idx} OFFSET $${idx + 1}
    `;
    values.push(limit, offset);

    const dataResult = await pool.query(dataQuery, values);

    res.json({
      data: dataResult.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /applications/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, company, role, status, notes, created_at FROM job_applications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /applications - create
router.post(
  '/',
  [
    body('company').notEmpty().withMessage('Company is required'),
    body('role').notEmpty().withMessage('Role is required'),
    body('status')
      .optional()
      .isIn(VALID_STATUSES)
      .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}`),
    body('notes').optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { company, role, status = 'Applied', notes = '' } = req.body;

    try {
      const result = await pool.query(
        `INSERT INTO job_applications (user_id, company, role, status, notes)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, company, role, status, notes, created_at`,
        [req.user.id, company, role, status, notes]
      );

      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// PUT /applications/:id - update
router.put(
  '/:id',
  [
    body('company').optional().notEmpty(),
    body('role').optional().notEmpty(),
    body('status').optional().isIn(VALID_STATUSES),
    body('notes').optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { company, role, status, notes } = req.body;

    try {
      const existing = await pool.query(
        'SELECT * FROM job_applications WHERE id = $1 AND user_id = $2',
        [req.params.id, req.user.id]
      );

      if (existing.rows.length === 0) {
        return res.status(404).json({ error: 'Application not found' });
      }

      const current = existing.rows[0];

      const result = await pool.query(
        `UPDATE job_applications
         SET company = $1, role = $2, status = $3, notes = $4
         WHERE id = $5 AND user_id = $6
         RETURNING id, company, role, status, notes, created_at`,
        [
          company ?? current.company,
          role ?? current.role,
          status ?? current.status,
          notes ?? current.notes,
          req.params.id,
          req.user.id,
        ]
      );

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// DELETE /applications/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM job_applications WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json({ message: 'Application deleted', id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
