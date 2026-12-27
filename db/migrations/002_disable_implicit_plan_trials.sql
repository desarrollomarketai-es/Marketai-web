-- Migration 002: trial periods must be explicitly configured per plan.
-- Existing plan values are preserved; only the column default changes.
USE marketai_db;

ALTER TABLE plans
  MODIFY COLUMN trial_days INT NOT NULL DEFAULT 0;
