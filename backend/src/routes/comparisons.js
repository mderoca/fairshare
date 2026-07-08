import { Router } from 'express';
import { pool } from '../config/database.js';
import { nanoid } from 'nanoid';
import { calculateComparison } from '../utils/calculations.js';

const router = Router();

// POST /api/comparisons - Create new comparison
router.post('/', async (req, res) => {
  try {
    const { config, title } = req.body;

    if (!config || !config.type) {
      return res.status(400).json({ error: 'Config with type is required' });
    }

    const shareSlug = nanoid(10);

    // Calculate and cache result
    const result = await calculateComparison(config);

    const query = `
      INSERT INTO comparisons (config, title, share_slug, result_cache)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const dbResult = await pool.query(query, [
      JSON.stringify(config),
      title || result.narrative?.substring(0, 100) || 'Untitled Comparison',
      shareSlug,
      JSON.stringify(result)
    ]);

    res.status(201).json({
      ...dbResult.rows[0],
      result: result
    });
  } catch (err) {
    console.error('Error creating comparison:', err);
    res.status(500).json({ error: err.message || 'Failed to create comparison' });
  }
});

// GET /api/comparisons/:slug - Get by share slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    // Increment view count and return
    const result = await pool.query(`
      UPDATE comparisons
      SET view_count = view_count + 1
      WHERE share_slug = $1
      RETURNING *
    `, [slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Comparison not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching comparison:', err);
    res.status(500).json({ error: 'Failed to fetch comparison' });
  }
});

// GET /api/comparisons - List recent public comparisons
router.get('/', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const result = await pool.query(`
      SELECT * FROM comparisons
      WHERE is_public = true
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `, [parseInt(limit), parseInt(offset)]);

    res.json({
      data: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (err) {
    console.error('Error fetching comparisons:', err);
    res.status(500).json({ error: 'Failed to fetch comparisons' });
  }
});

// POST /api/comparisons/calculate - Calculate without saving
router.post('/calculate', async (req, res) => {
  try {
    const { config } = req.body;

    if (!config || !config.type) {
      return res.status(400).json({ error: 'Config with type is required' });
    }

    const result = await calculateComparison(config);
    res.json(result);
  } catch (err) {
    console.error('Error calculating comparison:', err);
    res.status(500).json({ error: err.message || 'Failed to calculate comparison' });
  }
});

export default router;
