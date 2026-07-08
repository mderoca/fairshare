import pg from 'pg';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env') });

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function loadBillionaires() {
  const data = JSON.parse(
    readFileSync(join(__dirname, '../seeds/billionaires.json'), 'utf-8')
  );

  console.log(`Loading ${data.length} billionaires...`);

  for (const b of data) {
    await pool.query(`
      INSERT INTO billionaires
      (external_id, name, net_worth_usd, country, industry, company, rank, year, net_worth_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_DATE)
      ON CONFLICT (external_id, net_worth_date)
      DO UPDATE SET net_worth_usd = $3, rank = $7, updated_at = CURRENT_TIMESTAMP
    `, [
      b.external_id,
      b.name,
      b.net_worth_usd,
      b.country,
      b.industry,
      b.company,
      b.rank,
      b.year
    ]);
  }

  console.log('Billionaires loaded!');
}

async function loadOccupations() {
  const data = JSON.parse(
    readFileSync(join(__dirname, '../seeds/occupations.json'), 'utf-8')
  );

  console.log(`Loading ${data.length} occupations...`);

  for (const o of data) {
    await pool.query(`
      INSERT INTO occupations
      (title, noc_code, avg_salary_annual, median_salary_annual, jurisdiction, source, year, employment_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (noc_code, jurisdiction, year)
      DO UPDATE SET
        avg_salary_annual = $3,
        median_salary_annual = $4,
        employment_count = $8,
        updated_at = CURRENT_TIMESTAMP
    `, [
      o.title,
      o.noc_code,
      o.avg_salary_annual,
      o.median_salary_annual,
      o.jurisdiction,
      o.source,
      o.year,
      o.employment_count
    ]);
  }

  console.log('Occupations loaded!');
}

async function loadBudgets() {
  const data = JSON.parse(
    readFileSync(join(__dirname, '../seeds/budgets.json'), 'utf-8')
  );

  console.log(`Loading ${data.length} budget items...`);

  for (const b of data) {
    // Check if exists first (no unique constraint on budgets)
    const existing = await pool.query(`
      SELECT id FROM government_budgets
      WHERE jurisdiction = $1 AND category = $2 AND subcategory = $3 AND fiscal_year = $4
    `, [b.jurisdiction, b.category, b.subcategory, b.fiscal_year]);

    if (existing.rows.length > 0) {
      await pool.query(`
        UPDATE government_budgets
        SET amount_cad = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `, [b.amount_cad, existing.rows[0].id]);
    } else {
      await pool.query(`
        INSERT INTO government_budgets
        (jurisdiction, jurisdiction_level, category, subcategory, amount_cad, fiscal_year, source_document)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        b.jurisdiction,
        b.jurisdiction_level,
        b.category,
        b.subcategory,
        b.amount_cad,
        b.fiscal_year,
        b.source_document
      ]);
    }
  }

  console.log('Budgets loaded!');
}

async function main() {
  console.log('Starting seed...');
  console.log('Database URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':***@'));

  try {
    await loadBillionaires();
    await loadOccupations();
    await loadBudgets();

    console.log('\nSeed completed successfully!');

    // Print summary
    const counts = await Promise.all([
      pool.query('SELECT COUNT(*) FROM billionaires'),
      pool.query('SELECT COUNT(*) FROM occupations'),
      pool.query('SELECT COUNT(*) FROM government_budgets')
    ]);

    console.log('\nDatabase summary:');
    console.log(`  Billionaires: ${counts[0].rows[0].count}`);
    console.log(`  Occupations: ${counts[1].rows[0].count}`);
    console.log(`  Budget items: ${counts[2].rows[0].count}`);

  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
