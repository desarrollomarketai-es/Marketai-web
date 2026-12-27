import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'marketai_db',
  multipleStatements: true
});

try {
  const schema = await readFile('db/schema.sql', 'utf8');
  await connection.query(schema);

  for (const migration of [
    'db/migrations/001_contact_inquiries.sql',
    'db/migrations/002_disable_implicit_plan_trials.sql',
    'db/migrations/003_restrict_license_subscription_delete.sql'
  ]) {
    await connection.query(await readFile(migration, 'utf8'));
  }

  // Migrations must be safe to re-run on an already initialized database.
  for (const migration of [
    'db/migrations/001_contact_inquiries.sql',
    'db/migrations/002_disable_implicit_plan_trials.sql',
    'db/migrations/003_restrict_license_subscription_delete.sql'
  ]) {
    await connection.query(await readFile(migration, 'utf8'));
  }

  const [tables] = await connection.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE()"
  );
  const tableNames = new Set((tables as Array<{ TABLE_NAME: string }>).map((row) => row.TABLE_NAME));
  for (const required of ['users', 'products', 'plans', 'subscriptions', 'orders', 'licenses', 'license_devices', 'product_releases', 'support_tickets', 'contact_inquiries', 'audit_logs']) {
    if (!tableNames.has(required)) throw new Error(`Required table missing after schema/migrations: ${required}`);
  }

  const [trialRows] = await connection.query(
    "SELECT COLUMN_DEFAULT FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'plans' AND COLUMN_NAME = 'trial_days'"
  );
  if (String((trialRows as any[])[0]?.COLUMN_DEFAULT) !== '0') {
    throw new Error('plans.trial_days must default to zero');
  }

  const [foreignKeys] = await connection.query(
    "SELECT DELETE_RULE FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'licenses' AND CONSTRAINT_NAME = 'fk_licenses_subscription'"
  );
  if ((foreignKeys as any[])[0]?.DELETE_RULE !== 'RESTRICT') {
    throw new Error('License subscription foreign key must use ON DELETE RESTRICT');
  }

  console.log('MariaDB schema and migrations verified: 11 required tables, zero-day trial default, RESTRICT license FK, migrations safely repeatable.');
} finally {
  await connection.end();
}
