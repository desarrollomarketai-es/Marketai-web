# MarketAI — Baseline técnico y límites arquitectónicos

## Objetivo

MarketAI es la plataforma comercial externa de la empresa: sitio público, catálogo, contratación, cuentas de clientes, portal privado, soporte, suscripciones, licencias y distribución de productos digitales.

## Stack objetivo

- Frontend: React 19, Vite 8, TypeScript 7 y Tailwind CSS 4.
- Backend: Node.js 22.18+ y Express.
- Base de datos: MariaDB 10.11+ con InnoDB y utf8mb4.
- Autenticación: bcryptjs + JWT.

## Límite con NEXORA

MarketAI gestiona operaciones externas y clientes. NEXORA es un sistema interno separado para dirección, departamentos, agentes, CRM y operación empresarial. No compartir bases de datos ni credenciales de producción. La comunicación futura será mediante APIs/eventos autenticados.

## Contratos que deben preservarse

- Validación de licencias de Conductores Pro: `POST /api/licenses/validate`.
- Autenticación de clientes y personal.
- Portal cliente y soporte.

La existencia de una ruta o módulo en el repositorio no prueba que esté completo. Cada contrato debe verificarse con pruebas reales antes de declarar una función operativa.

## Estado de Mercado Pago

La integración real está pendiente del despliegue en VPS y de las credenciales oficiales. Las rutas de creación de preferencia y webhook están temporalmente deshabilitadas para evitar cobros simulados o aprobaciones no verificadas.
