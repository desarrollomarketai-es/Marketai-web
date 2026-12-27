-- Migration 003: a subscription cannot be deleted while a license references it.
-- This prevents ON DELETE SET NULL from turning a subscription-bound license
-- into a standalone license and accidentally preserving access after cancellation.
-- Run while connected to the target MarketAI database.

SET @marketai_license_subscription_fk = (
  SELECT CONSTRAINT_NAME
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'licenses'
    AND COLUMN_NAME = 'subscription_id'
    AND REFERENCED_TABLE_NAME = 'subscriptions'
  LIMIT 1
);

SET @marketai_drop_license_fk_sql = IF(
  @marketai_license_subscription_fk IS NULL,
  'SELECT 1',
  CONCAT('ALTER TABLE licenses DROP FOREIGN KEY `', REPLACE(@marketai_license_subscription_fk, '`', '``'), '`')
);

PREPARE marketai_drop_license_fk_stmt FROM @marketai_drop_license_fk_sql;
EXECUTE marketai_drop_license_fk_stmt;
DEALLOCATE PREPARE marketai_drop_license_fk_stmt;

ALTER TABLE licenses
  ADD CONSTRAINT fk_licenses_subscription
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
  ON DELETE RESTRICT;
