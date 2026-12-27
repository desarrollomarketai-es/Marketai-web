# Baseline Technical Documentation (Phase A)

## Project Overview
MarketAI is an enterprise commercial technology platform designed to present, market, and distribute software applications, business solutions, e-commerce stores, digital marketing campaigns, and custom development.

## Core Architectural Guarantees
- **Frontend:** React 19, Vite 8, TypeScript 7, Tailwind CSS 4.
- **Backend:** Node.js, Express, modular REST API.
- **Database:** MariaDB 10.11 LTS (InnoDB, utf8mb4_unicode_ci).
- **Separation:** Strict architectural separation from NEXORA (MarketAI handles external commercial operations, clients, sales, subscriptions, licenses, and support).
- **Preserved Core:** Conductores Pro licensing contract (`/api/licenses/validate`) and secure authentication flow (`bcryptjs` + JWT) remain intact and fully operational.
