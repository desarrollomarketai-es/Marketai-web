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
    'Conductores Pro optimiza tus rutas, calcula ganancias netas en tiempo real, alerta sobre zonas de alta demanda y protege tu cuenta con herramientas avanzadas de telemetría y seguridad para Uber, Cabify y Didi.',
    '["Optimización de rutas con IA", "Cálculo de ganancias netas y comisiones", "Alertas de zonas de alta demanda", "Control automático de velocidad y descanso", "Soporte prioritario 24/7"]',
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

-- 3. Initial Product Release
INSERT INTO product_releases (id, product_id, version_number, changelog, file_path, file_size, is_latest)
VALUES (
    1,
    1,
    'v2.4.0',
    'Lanzamiento oficial versión 2.4.0. Mejoras de estabilidad en GPS y optimización de batería.',
    '/downloads/conductores-pro-v2.4.0.apk',
    18450000,
    TRUE
) ON DUPLICATE KEY UPDATE version_number=VALUES(version_number);
