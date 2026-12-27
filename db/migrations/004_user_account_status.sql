-- Migration 004: allow administrators to suspend client accounts safely.
-- Existing users are active by default; admin/support/finance roles are not
-- targeted by the administrative suspension endpoint.
SET @marketai_account_status_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'users'
    AND COLUMN_NAME = 'account_status'
);
SET @marketai_add_account_status_sql = IF(
  @marketai_account_status_exists = 0,
  "ALTER TABLE users ADD COLUMN account_status ENUM('active', 'suspended') NOT NULL DEFAULT 'active' AFTER role",
  'SELECT 1'
);
PREPARE marketai_add_account_status_stmt FROM @marketai_add_account_status_sql;
EXECUTE marketai_add_account_status_stmt;
DEALLOCATE PREPARE marketai_add_account_status_stmt;
