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

  // Simulate a database created before migration 004 so the upgrade path is exercised.
  await connection.query('ALTER TABLE users DROP COLUMN account_status');

  for (const migration of [
    'db/migrations/001_contact_inquiries.sql',
    'db/migrations/002_disable_implicit_plan_trials.sql',
    'db/migrations/003_restrict_license_subscription_delete.sql',
    'db/migrations/004_user_account_status.sql'
  ]) {
    await connection.query(await readFile(migration, 'utf8'));
  }

  // Migrations must be safe to re-run on an already initialized database.
  for (const migration of [
    'db/migrations/001_contact_inquiries.sql',
    'db/migrations/002_disable_implicit_plan_trials.sql',
    'db/migrations/003_restrict_license_subscription_delete.sql',
    'db/migrations/004_user_account_status.sql'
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

  const [accountStatusColumns] = await connection.query(
    "SELECT COLUMN_TYPE, COLUMN_DEFAULT FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'account_status'"
  );
  const accountStatusColumn = (accountStatusColumns as any[])[0];
  const accountStatusType = String(accountStatusColumn?.COLUMN_TYPE || '').toLowerCase();
  const accountStatusDefault = String(accountStatusColumn?.COLUMN_DEFAULT || '').replace(/^['"]+|['"]+$/g, '');
  if (!accountStatusColumn || !accountStatusType.includes('active') || !accountStatusType.includes('suspended') || accountStatusDefault !== 'active') {
    throw new Error(`users.account_status must support active/suspended and default to active (type=${accountStatusType || 'missing'}, default=${accountStatusDefault || 'missing'})`);
  }

  const [trialRows] = await connection.query(
    "SELECT COLUMN_DEFAULT FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'plans' AND COLUMN_NAME = 'trial_days'"
  );
  if (String((trialRows as any[])[0]?.COLUMN_DEFAULT) !== '0') {
    throw new Error('plans.trial_days must default to zero');
  }

  const [foreignKeys] = await connection.query(
    "SELECT DELETE_RULE FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'licenses' AND CONSTRAINT_NAME = 'fk_licenses_subscription_restrict'"
  );
  if ((foreignKeys as any[])[0]?.DELETE_RULE !== 'RESTRICT') {
    throw new Error('License subscription foreign key must use ON DELETE RESTRICT');
  }

  // Prove the FK blocks deleting a subscription that still owns a license.
  await connection.beginTransaction();
  try {
    const [userResult] = await connection.query(
      "INSERT INTO users (email, full_name, role) VALUES ('schema-check@example.invalid', 'Schema Check', 'client')"
    );
    const userId = (userResult as any).insertId;
    const [accountStatusResult] = await connection.query(
      'SELECT account_status FROM users WHERE id = ?',
      [userId]
    );
    if ((accountStatusResult as any[])[0]?.account_status !== 'active') {
      throw new Error('New user accounts must default to active');
    }
    await connection.query('UPDATE users SET account_status = "suspended" WHERE id = ?', [userId]);
    const [suspendedStatusResult] = await connection.query(
      'SELECT account_status FROM users WHERE id = ?',
      [userId]
    );
    if ((suspendedStatusResult as any[])[0]?.account_status !== 'suspended') {
      throw new Error('Client account suspension state could not be persisted');
    }

    const [productResult] = await connection.query(
      "INSERT INTO products (name, slug) VALUES ('Schema Check Product', 'schema-check-product')"
    );
    const productId = (productResult as any).insertId;
    const [planResult] = await connection.query(
      "INSERT INTO plans (product_id, name, price) VALUES (?, 'Schema Check Plan', 0)",
      [productId]
    );
    const planId = (planResult as any).insertId;
    const [subscriptionResult] = await connection.query(
      "INSERT INTO subscriptions (user_id, plan_id, status, current_period_start, current_period_end) VALUES (?, ?, 'active', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY))",
      [userId, planId]
    );
    const subscriptionId = (subscriptionResult as any).insertId;
    await connection.query(
      "INSERT INTO licenses (user_id, product_id, subscription_id, license_key, expires_at) VALUES (?, ?, ?, 'MKT-SCHEMA-CHECK-0001', DATE_ADD(NOW(), INTERVAL 30 DAY))",
      [userId, productId, subscriptionId]
    );

    let deletionBlocked = false;
    try {
      await connection.query('DELETE FROM subscriptions WHERE id = ?', [subscriptionId]);
    } catch (error) {
      if ((error as any)?.code === 'ER_ROW_IS_REFERENCED_2') deletionBlocked = true;
      else throw error;
    }
    if (!deletionBlocked) throw new Error('MariaDB allowed deletion of a subscription that still owns a license');
  } finally {
    await connection.rollback();
  }

  console.log('MariaDB schema and migrations verified: required tables, active/suspended account state, zero-day trial default, RESTRICT license FK, deletion guard and repeatable migrations.');
} finally {
  await connection.end();
}
