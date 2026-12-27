# Database Architecture & MariaDB 10.11 Schema (Phase F)

## Tables & Relationships
1. `users`: Authentication accounts with roles (`client`, `admin`, `support`, `finance`).
2. `products`: Digital software catalog (`Conductores Pro`, etc.).
3. `plans`: Pricing models and trial periods.
4. `subscriptions`: Active user subscriptions and renewals.
5. `orders`: Payment orders integrated with Mercado Pago Sandbox.
6. `licenses`: Cryptographic software license keys.
7. `license_devices`: Authorized device fingerprints per license.
8. `product_releases`: Versioned binary distribution (APK).
9. `support_tickets`: Customer support inquiries.
10. `audit_logs`: Security and administrative audit trail.
