-- Favorited Mention Monitor — Vercel Postgres Schema
-- Run this in the Vercel Postgres query editor after adding the integration

CREATE TABLE IF NOT EXISTS mentions (
  id         SERIAL PRIMARY KEY,
  source     TEXT NOT NULL,
  url        TEXT UNIQUE,
  snippet    TEXT,
  sentiment  TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')) DEFAULT 'neutral',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mentions_created_at ON mentions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentions_source     ON mentions (source);
CREATE INDEX IF NOT EXISTS idx_mentions_sentiment  ON mentions (sentiment);
