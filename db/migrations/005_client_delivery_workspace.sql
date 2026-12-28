-- Migration 005: client delivery workspace for Agency and online-store services.
-- This migration creates data structures only. It does not expose unfinished UI/API
-- or fabricate campaign metrics, creative approvals, or store progress.

CREATE TABLE IF NOT EXISTS client_projects (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    client_user_id INT NOT NULL,
    service_type ENUM('meta_ads', 'online_store', 'custom_software', 'other') NOT NULL,
    name VARCHAR(180) NOT NULL,
    description TEXT NULL,
    status ENUM('intake', 'in_progress', 'waiting_client', 'paused', 'completed', 'cancelled') NOT NULL DEFAULT 'intake',
    start_date DATE NULL,
    target_date DATE NULL,
    created_by INT NULL,
    updated_by INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_client_projects_client FOREIGN KEY (client_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_client_projects_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_client_projects_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_client_projects_client_status (client_user_id, status, updated_at),
    INDEX idx_client_projects_service_status (service_type, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marketing_campaigns (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT UNSIGNED NOT NULL,
    provider ENUM('meta') NOT NULL DEFAULT 'meta',
    external_campaign_id VARCHAR(120) NULL,
    name VARCHAR(180) NOT NULL,
    objective VARCHAR(100) NULL,
    status ENUM('draft', 'scheduled', 'active', 'paused', 'completed', 'archived') NOT NULL DEFAULT 'draft',
    starts_on DATE NULL,
    ends_on DATE NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_marketing_campaigns_project FOREIGN KEY (project_id) REFERENCES client_projects(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_marketing_campaign_provider_external (provider, external_campaign_id),
    INDEX idx_marketing_campaign_project_status (project_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS campaign_metric_snapshots (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT UNSIGNED NOT NULL,
    report_date DATE NOT NULL,
    source ENUM('meta_api', 'manual_import') NOT NULL,
    currency CHAR(3) NULL,
    spend DECIMAL(14, 2) NULL,
    impressions BIGINT UNSIGNED NULL,
    reach BIGINT UNSIGNED NULL,
    clicks BIGINT UNSIGNED NULL,
    leads BIGINT UNSIGNED NULL,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_campaign_metrics_campaign FOREIGN KEY (campaign_id) REFERENCES marketing_campaigns(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_campaign_metric_day_source (campaign_id, report_date, source),
    INDEX idx_campaign_metric_date (report_date, campaign_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS creative_assets (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT UNSIGNED NOT NULL,
    campaign_id BIGINT UNSIGNED NULL,
    uploaded_by INT NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    storage_key VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT UNSIGNED NOT NULL,
    checksum_sha256 CHAR(64) NULL,
    status ENUM('uploaded', 'in_review', 'approved', 'changes_requested', 'rejected') NOT NULL DEFAULT 'uploaded',
    client_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_creative_assets_project FOREIGN KEY (project_id) REFERENCES client_projects(id) ON DELETE RESTRICT,
    CONSTRAINT fk_creative_assets_campaign FOREIGN KEY (campaign_id) REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
    CONSTRAINT fk_creative_assets_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE RESTRICT,
    UNIQUE KEY uk_creative_assets_storage_key (storage_key),
    INDEX idx_creative_assets_project_status (project_id, status, created_at),
    INDEX idx_creative_assets_campaign (campaign_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS creative_reviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    asset_id BIGINT UNSIGNED NOT NULL,
    reviewer_user_id INT NOT NULL,
    decision ENUM('approved', 'changes_requested', 'rejected') NOT NULL,
    comment TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_creative_reviews_asset FOREIGN KEY (asset_id) REFERENCES creative_assets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_creative_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_creative_reviews_asset_created (asset_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
