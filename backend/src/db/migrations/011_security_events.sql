
CREATE TABLE IF NOT EXISTS security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    event_type VARCHAR(100) NOT NULL,

    success BOOLEAN NOT NULL DEFAULT TRUE,

    ip_address VARCHAR(100),

    user_agent TEXT,

    details JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_security_events_user
ON security_events(user_id);

CREATE INDEX IF NOT EXISTS idx_security_events_type
ON security_events(event_type);

CREATE INDEX IF NOT EXISTS idx_security_events_created
ON security_events(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_events_ip
ON security_events(ip_address);
