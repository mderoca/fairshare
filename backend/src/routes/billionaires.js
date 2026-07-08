import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// GET /api/billionaires - List with pagination and search
router.get('/', async (req, res) => {
  try {
    const { limit = 20, offset = 0, year, search, country } = req.query;

    let query = 'SELECT * FROM billionaires WHERE 1=1';
    const params = [];

    if (year) {
      params.push(year);
      query += ` AND year = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND name ILIKE $${params.length}`;
    }

    if (country) {
      params.push(country);
      query += ` AND country = $${params.length}`;
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    query += ' ORDER BY net_worth_usd DESC';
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
    console.error('Error fetching billionaires:', err);
    res.status(500).json({ error: 'Failed to fetch billionaires' });
  }
});

// GET /api/billionaires/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM billionaires WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billionaire not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching billionaire:', err);
    res.status(500).json({ error: 'Failed to fetch billionaire' });
  }
});

export default router;
