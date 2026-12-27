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

-- 2. Subscription Plan for Conductores Pro
INSERT INTO plans (id, product_id, name, description, price, currency, billing_interval, trial_days, is_active)
VALUES (
    1,
    1,
    'Plan Mensual Pro',
    'Acceso completo a todas las funciones profesionales de Conductores Pro con 7 días de prueba gratis.',
    3500.00,
    'ARS',
    'monthly',
    7,
    TRUE
) ON DUPLICATE KEY UPDATE price=VALUES(price);

-- Product releases are intentionally not seeded. Publish a verified APK and checksum
-- before inserting a downloadable release record.
