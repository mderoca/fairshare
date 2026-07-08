import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pg from 'pg';
import { nanoid } from 'nanoid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();

// Database connection
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// ============ BILLIONAIRES ============
app.get('/api/billionaires', async (req, res) => {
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

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ' ORDER BY net_worth_usd DESC';
    params.push(parseInt(limit), parseInt(offset));
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    res.json({ data: result.rows, pagination: { total, limit: parseInt(limit), offset: parseInt(offset) } });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: 'Failed to fetch billionaires' });
  }
});

app.get('/api/billionaires/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM billionaires WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch billionaire' });
  }
});

// ============ OCCUPATIONS ============
app.get('/api/occupations', async (req, res) => {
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

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*)');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ' ORDER BY avg_salary_annual DESC';
    params.push(parseInt(limit), parseInt(offset));
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    res.json({ data: result.rows, pagination: { total, limit: parseInt(limit), offset: parseInt(offset) } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch occupations' });
  }
});

app.get('/api/occupations/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM occupations WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch occupation' });
  }
});

// ============ BUDGETS ============
app.get('/api/budgets', async (req, res) => {
  try {
    const { limit = 50, offset = 0, jurisdiction, category } = req.query;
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

    query += ' ORDER BY amount_cad DESC';
    params.push(parseInt(limit), parseInt(offset));
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

// ============ COMPARISONS ============
const USD_TO_CAD = 1.35;

async function calculateComparison(config) {
  const { type, billionaire_id, occupation_id, tax_rate = 0.4 } = config;

  const [billionaireResult, occupationResult] = await Promise.all([
    pool.query('SELECT * FROM billionaires WHERE id = $1', [billionaire_id]),
    pool.query('SELECT * FROM occupations WHERE id = $1', [occupation_id])
  ]);

  const billionaire = billionaireResult.rows[0];
  const occupation = occupationResult.rows[0];

  if (!billionaire || !occupation) {
    throw new Error('Billionaire or occupation not found');
  }

  const wealth = BigInt(billionaire.net_worth_usd);
  const salary = Number(occupation.avg_salary_annual) / 100;
  const wealthNum = Number(wealth);

  const yearsOfSalary = Math.floor(wealthNum / salary);
  const workersForOneYear = Math.floor(wealthNum / salary);
  const employmentCount = occupation.employment_count || 1;
  const yearsAllWorkersPaid = Math.floor(wealthNum / (salary * employmentCount));

  const narrative = `${billionaire.name}'s wealth of $${(wealthNum / 1e9).toFixed(1)}B equals ${yearsOfSalary.toLocaleString()} years of a ${occupation.title}'s salary. That could pay every ${occupation.title} in ${occupation.jurisdiction} for ${yearsAllWorkersPaid.toLocaleString()} years.`;

  return {
    billionaire: { id: billionaire.id, name: billionaire.name, net_worth_usd: wealthNum, company: billionaire.company },
    occupation: { id: occupation.id, title: occupation.title, avg_salary_annual: salary, jurisdiction: occupation.jurisdiction, employment_count: employmentCount },
    calculations: { years_of_single_salary: yearsOfSalary, workers_paid_for_one_year: workersForOneYear, years_all_workers_paid: yearsAllWorkersPaid },
    narrative
  };
}

app.post('/api/comparisons', async (req, res) => {
  try {
    const { config, title } = req.body;
    if (!config || !config.type) {
      return res.status(400).json({ error: 'Config with type is required' });
    }

    const shareSlug = nanoid(10);
    const result = await calculateComparison(config);

    const dbResult = await pool.query(`
      INSERT INTO comparisons (config, title, share_slug, result_cache)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [JSON.stringify(config), title || 'Comparison', shareSlug, JSON.stringify(result)]);

    res.status(201).json({ ...dbResult.rows[0], result });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message || 'Failed to create comparison' });
  }
});

app.get('/api/comparisons/:slug', async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE comparisons SET view_count = view_count + 1
      WHERE share_slug = $1 RETURNING *
    `, [req.params.slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Comparison not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comparison' });
  }
});

app.post('/api/comparisons/calculate', async (req, res) => {
  try {
    const { config } = req.body;
    const result = await calculateComparison(config);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ AUTH ============
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(`
      INSERT INTO users (email, password_hash, display_name)
      VALUES ($1, $2, $3)
      RETURNING id, email, display_name, role
    `, [email, passwordHash, displayName || email.split('@')[0]]);

    const token = jwt.sign({ userId: result.rows[0].id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user: result.rows[0], token });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, result.rows[0].password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: result.rows[0].id }, JWT_SECRET, { expiresIn: '7d' });
    const { password_hash, ...user } = result.rows[0];
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

export default app;
