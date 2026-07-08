-- 005_create_comparisons.sql
CREATE TABLE IF NOT EXISTS comparisons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    share_slug VARCHAR(50) UNIQUE,
    title VARCHAR(255),
    config JSONB NOT NULL,
    result_cache JSONB,
    view_count INTEGER DEFAULT 0,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comparisons_user ON comparisons(user_id);
CREATE INDEX IF NOT EXISTS idx_comparisons_slug ON comparisons(share_slug);
CREATE INDEX IF NOT EXISTS idx_comparisons_public ON comparisons(is_public, created_at DESC);

-- Helper view for common queries
CREATE OR REPLACE VIEW v_comparison_data AS
SELECT
    c.id,
    c.title,
    c.share_slug,
    c.config,
    c.result_cache,
    c.view_count,
    c.created_at,
    u.display_name as creator_name
FROM comparisons c
LEFT JOIN users u ON c.user_id = u.id
WHERE c.is_public = true;
