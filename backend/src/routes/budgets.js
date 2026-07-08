import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// GET /api/budgets - List with filters
router.get('/', async (req, res) => {
  try {
    const { limit = 50, offset = 0, jurisdiction, category, fiscal_year } = req.query;

    let query = 'SELECT * FROM government_budgets WHERE 1=1';
    const params = [];

    if (jurisdiction) {
      params.push(jurisdiction);
      query += ` AND jurisdiction = $${params.length}`;
    }

    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    if (fiscal_year) {
      params.push(fiscal_year);
      query += ` AND fiscal_year = $${params.length}`;
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    query += ' ORDER BY amount_cad DESC';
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
    console.error('Error fetching budgets:', err);
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

// GET /api/budgets/categories - Get unique categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT DISTINCT category FROM government_budgets ORDER BY category'
    );
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/budgets/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM government_budgets WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching budget:', err);
    res.status(500).json({ error: 'Failed to fetch budget' });
  }
});

export default router;
