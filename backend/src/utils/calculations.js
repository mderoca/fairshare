import { pool } from '../config/database.js';

// USD to CAD exchange rate (approximate)
const USD_TO_CAD = 1.35;

export async function calculateComparison(config) {
  const { type } = config;

  switch (type) {
    case 'wealth_vs_salaries':
      return calculateWealthVsSalaries(config);
    case 'tax_revenue_allocation':
      return calculateTaxRevenueAllocation(config);
    case 'wealth_vs_budget':
      return calculateWealthVsBudget(config);
    default:
      throw new Error(`Unknown comparison type: ${type}`);
  }
}

async function calculateWealthVsSalaries(config) {
  const { billionaire_id, occupation_id } = config;

  const [billionaireResult, occupationResult] = await Promise.all([
    pool.query('SELECT * FROM billionaires WHERE id = $1', [billionaire_id]),
    pool.query('SELECT * FROM occupations WHERE id = $1', [occupation_id])
  ]);

  if (!billionaireResult.rows[0]) {
    throw new Error('Billionaire not found');
  }
  if (!occupationResult.rows[0]) {
    throw new Error('Occupation not found');
  }

  const billionaire = billionaireResult.rows[0];
  const occupation = occupationResult.rows[0];

  const wealth = billionaire.net_worth_usd;
  const salary = occupation.avg_salary_annual / 100; // cents to dollars

  // Convert wealth to same currency as salary if needed
  const wealthInSalaryCurrency = occupation.currency === 'CAD'
    ? wealth * USD_TO_CAD
    : wealth;

  const yearsOfSalary = Math.floor(wealthInSalaryCurrency / salary);
  const workersForOneYear = Math.floor(wealthInSalaryCurrency / salary);
  const employmentCount = occupation.employment_count || 1;
  const yearsAllWorkersPaid = Math.floor(wealthInSalaryCurrency / (salary * employmentCount));

  // Calculate how many hours they'd need to work
  const hoursPerYear = 2080; // 40 hrs/week * 52 weeks
  const hourlyRate = salary / hoursPerYear;
  const hoursToEarnWealth = Math.floor(wealthInSalaryCurrency / hourlyRate);
  const yearsToEarnWealth = Math.floor(hoursToEarnWealth / hoursPerYear);

  return {
    billionaire: {
      id: billionaire.id,
      name: billionaire.name,
      net_worth_usd: wealth,
      country: billionaire.country,
      company: billionaire.company
    },
    occupation: {
      id: occupation.id,
      title: occupation.title,
      avg_salary_annual: salary,
      jurisdiction: occupation.jurisdiction,
      employment_count: employmentCount
    },
    calculations: {
      years_of_single_salary: yearsOfSalary,
      workers_paid_for_one_year: workersForOneYear,
      years_all_workers_paid: yearsAllWorkersPaid,
      hours_to_earn_wealth: hoursToEarnWealth,
      years_working_to_match: yearsToEarnWealth
    },
    narrative: generateWealthVsSalaryNarrative(billionaire, occupation, yearsOfSalary, yearsAllWorkersPaid)
  };
}

function generateWealthVsSalaryNarrative(billionaire, occupation, yearsOfSalary, yearsAllWorkersPaid) {
  const wealthB = (billionaire.net_worth_usd / 1e9).toFixed(1);

  let narrative = `${billionaire.name}'s wealth of $${wealthB}B equals ${yearsOfSalary.toLocaleString()} years of a ${occupation.title}'s salary.`;

  if (occupation.employment_count && yearsAllWorkersPaid > 0) {
    narrative += ` That could pay every ${occupation.title} in ${occupation.jurisdiction} for ${yearsAllWorkersPaid.toLocaleString()} years.`;
  }

  // Add some context
  if (yearsOfSalary > 10000) {
    const sinceYear = new Date().getFullYear() - yearsOfSalary;
    if (sinceYear < 0) {
      narrative += ` That's more years than since the last Ice Age.`;
    } else if (sinceYear < 1000) {
      narrative += ` You'd have to start working before the year ${sinceYear} to earn that much.`;
    }
  }

  return narrative;
}

async function calculateTaxRevenueAllocation(config) {
  const { billionaire_id, tax_rate = 0.4, budget_category } = config;

  const [billionaireResult, budgetResult] = await Promise.all([
    pool.query('SELECT * FROM billionaires WHERE id = $1', [billionaire_id]),
    pool.query('SELECT * FROM government_budgets WHERE category = $1 LIMIT 1', [budget_category])
  ]);

  if (!billionaireResult.rows[0]) {
    throw new Error('Billionaire not found');
  }

  const billionaire = billionaireResult.rows[0];
  const budget = budgetResult.rows[0];

  const wealth = billionaire.net_worth_usd;
  const taxRevenue = wealth * tax_rate;
  const taxRevenueCAD = taxRevenue * USD_TO_CAD;

  let yearsFunded = null;
  let budgetInfo = null;

  if (budget) {
    const budgetAmount = budget.amount_cad / 100; // cents to dollars
    yearsFunded = taxRevenueCAD / budgetAmount;
    budgetInfo = {
      category: budget.category,
      jurisdiction: budget.jurisdiction,
      amount_cad: budgetAmount,
      fiscal_year: budget.fiscal_year
    };
  }

  return {
    billionaire: {
      id: billionaire.id,
      name: billionaire.name,
      net_worth_usd: wealth
    },
    budget: budgetInfo,
    calculations: {
      tax_rate: tax_rate,
      tax_revenue_usd: taxRevenue,
      tax_revenue_cad: taxRevenueCAD,
      years_of_budget_funded: yearsFunded
    },
    narrative: generateTaxNarrative(billionaire, budget, tax_rate, taxRevenueCAD, yearsFunded)
  };
}

function generateTaxNarrative(billionaire, budget, taxRate, taxRevenueCAD, yearsFunded) {
  const taxB = (taxRevenueCAD / 1e9).toFixed(1);
  const taxPercent = (taxRate * 100).toFixed(0);

  let narrative = `Taxing ${billionaire.name}'s wealth at ${taxPercent}% would generate $${taxB}B CAD.`;

  if (budget && yearsFunded) {
    narrative += ` That's enough to fund ${budget.jurisdiction}'s ${budget.category} budget for ${yearsFunded.toFixed(1)} years.`;
  }

  return narrative;
}

async function calculateWealthVsBudget(config) {
  const { billionaire_id, budget_ids } = config;

  const [billionaireResult, budgetsResult] = await Promise.all([
    pool.query('SELECT * FROM billionaires WHERE id = $1', [billionaire_id]),
    pool.query('SELECT * FROM government_budgets WHERE id = ANY($1)', [budget_ids || []])
  ]);

  if (!billionaireResult.rows[0]) {
    throw new Error('Billionaire not found');
  }

  const billionaire = billionaireResult.rows[0];
  const budgets = budgetsResult.rows;

  const wealth = billionaire.net_worth_usd;
  const wealthCAD = wealth * USD_TO_CAD;
  const totalBudget = budgets.reduce((sum, b) => sum + (b.amount_cad / 100), 0);

  return {
    billionaire: {
      id: billionaire.id,
      name: billionaire.name,
      net_worth_usd: wealth
    },
    budgets: budgets.map(b => ({
      id: b.id,
      category: b.category,
      amount_cad: b.amount_cad / 100
    })),
    calculations: {
      wealth_cad: wealthCAD,
      total_budget: totalBudget,
      times_budget: totalBudget > 0 ? wealthCAD / totalBudget : 0
    }
  };
}

export default { calculateComparison };
