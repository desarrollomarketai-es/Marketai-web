-- Migration 006: link each creative resubmission to the asset that requested changes.
-- Existing assets remain unchanged and keep their own review history.
-- Run after migration 005 while connected to the target MarketAI database.

SET @marketai_revision_column_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'creative_assets'
    AND COLUMN_NAME = 'revision_of_asset_id'
);
SET @marketai_add_revision_column_sql = IF(
  @marketai_revision_column_exists = 0,
  'ALTER TABLE creative_assets ADD COLUMN revision_of_asset_id BIGINT UNSIGNED NULL AFTER campaign_id',
  'SELECT 1'
);
PREPARE marketai_add_revision_column_stmt FROM @marketai_add_revision_column_sql;
EXECUTE marketai_add_revision_column_stmt;
DEALLOCATE PREPARE marketai_add_revision_column_stmt;

SET @marketai_revision_index_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'creative_assets'
    AND INDEX_NAME = 'idx_creative_assets_revision_parent'
);
SET @marketai_add_revision_index_sql = IF(
  @marketai_revision_index_exists = 0,
  'ALTER TABLE creative_assets ADD INDEX idx_creative_assets_revision_parent (revision_of_asset_id)',
  'SELECT 1'
);
PREPARE marketai_add_revision_index_stmt FROM @marketai_add_revision_index_sql;
EXECUTE marketai_add_revision_index_stmt;
DEALLOCATE PREPARE marketai_add_revision_index_stmt;

SET @marketai_revision_fk_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'creative_assets'
    AND CONSTRAINT_NAME = 'fk_creative_assets_revision_parent'
);
SET @marketai_add_revision_fk_sql = IF(
  @marketai_revision_fk_exists = 0,
  'ALTER TABLE creative_assets ADD CONSTRAINT fk_creative_assets_revision_parent FOREIGN KEY (revision_of_asset_id) REFERENCES creative_assets(id) ON DELETE RESTRICT',
  'SELECT 1'
);
PREPARE marketai_add_revision_fk_stmt FROM @marketai_add_revision_fk_sql;
EXECUTE marketai_add_revision_fk_stmt;
DEALLOCATE PREPARE marketai_add_revision_fk_stmt;
