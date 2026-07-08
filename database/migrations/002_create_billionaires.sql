-- 002_create_billionaires.sql
CREATE TABLE IF NOT EXISTS billionaires (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    net_worth_usd BIGINT NOT NULL,
    net_worth_date DATE NOT NULL,
    source VARCHAR(100) DEFAULT 'forbes',
    country VARCHAR(100),
    industry VARCHAR(100),
    company VARCHAR(255),
    rank INTEGER,
    year INTEGER NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(external_id, net_worth_date)
);

CREATE INDEX IF NOT EXISTS idx_billionaires_year ON billionaires(year);
CREATE INDEX IF NOT EXISTS idx_billionaires_net_worth ON billionaires(net_worth_usd DESC);
CREATE INDEX IF NOT EXISTS idx_billionaires_name ON billionaires(name);
