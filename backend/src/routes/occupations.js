import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// GET /api/occupations - List with filters
router.get('/', async (req, res) => {
  try {
    const { limit = 50, offset = 0, jurisdiction, year, search } = req.query;

    let query = 'SELECT * FROM occupations WHERE 1=1';
    const params = [];

    if (jurisdiction) {
      params.push(jurisdiction);
      query += ` AND jurisdiction = $${params.length}`;
    }

    if (year) {
      params.push(year);
      query += ` AND year = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND title ILIKE $${params.length}`;
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    query += ' ORDER BY avg_salary_annual DESC';
    params.push(parseInt(limit), parseInt(offset));
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);

    res.json({
      data: result.rows,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + result.rows.length < total
      }
    });
  } catch (err) {
    console.error('Error fetching occupations:', err);
    res.status(500).json({ error: 'Failed to fetch occupations' });
  }
});

// GET /api/occupations/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM occupations WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Occupation not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching occupation:', err);
    res.status(500).json({ error: 'Failed to fetch occupation' });
  }
});

export default router;
