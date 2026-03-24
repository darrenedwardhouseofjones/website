-- New World Alliances PostgreSQL Initialization Script
-- This script runs when the PostgreSQL container is first created

-- Ensure the database exists (already created by POSTGRES_DB env var)
-- Add any initial setup or extensions here

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for additional cryptographic functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create a simple health check table
CREATE TABLE IF NOT EXISTS health_check (
    id SERIAL PRIMARY KEY,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert a health check record
INSERT INTO health_check (checked_at) VALUES (NOW());

-- Grant permissions to the application user
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO nwa;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO nwa;

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'New World Alliances database initialized successfully';
END
$$;
