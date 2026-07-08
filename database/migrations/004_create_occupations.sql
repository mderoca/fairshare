-- 004_create_occupations.sql
CREATE TABLE IF NOT EXISTS occupations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    noc_code VARCHAR(20),
    avg_salary_annual BIGINT NOT NULL,
    median_salary_annual BIGINT,
    currency VARCHAR(3) DEFAULT 'CAD',
    jurisdiction VARCHAR(100) NOT NULL,
    source VARCHAR(100),
    year INTEGER NOT NULL,
    employment_count INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(noc_code, jurisdiction, year)
);

CREATE INDEX IF NOT EXISTS idx_occupations_jurisdiction ON occupations(jurisdiction, year);
CREATE INDEX IF NOT EXISTS idx_occupations_title ON occupations(title);
