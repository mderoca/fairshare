-- 003_create_budgets.sql
CREATE TABLE IF NOT EXISTS government_budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jurisdiction VARCHAR(100) NOT NULL,
    jurisdiction_level VARCHAR(50),
    category VARCHAR(255) NOT NULL,
    subcategory VARCHAR(255),
    amount_cad BIGINT NOT NULL,
    amount_usd BIGINT,
    fiscal_year VARCHAR(20) NOT NULL,
    source_url TEXT,
    source_document VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_budgets_jurisdiction ON government_budgets(jurisdiction, fiscal_year);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON government_budgets(category);
