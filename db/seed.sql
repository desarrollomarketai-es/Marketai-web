-- MARKETAI Secure Database Seed (MariaDB 10.11 LTS / InnoDB)
-- No default weak credentials in production. Admin accounts are provisioned securely via startup script or secure hash.

USE marketai_db;

-- 1. Product: Conductores Pro
INSERT INTO products (id, name, slug, tagline, description, features, requirements, is_active)
VALUES (
    1, 
    'Conductores Pro', 
    'conductores-pro', 
    'La aplicación definitiva para conductores de plataformas de transporte', 
    'Conductores Pro ayuda a conductores de plataformas a revisar ofertas, gestionar viajes y registrar su actividad desde una experiencia Android unificada.',
    '["Detección y visualización de ofertas", "Información de origen y destino", "Gestión manual de aceptación y rechazo", "Seguimiento y finalización de viajes", "Registro de importes cobrados"]',
    '{"os": "Android 8.0 o superior", "storage": "45 MB", "permissions": "Ubicación en segundo plano, Accesibilidad"}',
    TRUE
) ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Subscription plans are intentionally not seeded with placeholder prices.
-- Create a plan from the admin catalog only after its commercial price and terms are approved.

-- Product releases are intentionally not seeded. Publish a verified APK and checksum
-- before inserting a downloadable release record.
