import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceUrl = process.env.DATABASE_URL;
if (!sourceUrl) throw new Error('DATABASE_URL is required');

const databaseName = `nuanyi_upgrade_${randomUUID().replace(/-/g, '')}`;
const adminUrl = new URL(sourceUrl);
adminUrl.pathname = '/postgres';
const testUrl = new URL(sourceUrl);
testUrl.pathname = `/${databaseName}`;
const migrationsRoot = join(dirname(fileURLToPath(import.meta.url)), '../../../prisma/migrations');

function execute(url: URL, sql: string) {
  execFileSync('pnpm', ['exec', 'prisma', 'db', 'execute', '--url', url.toString(), '--stdin'], {
    cwd: join(dirname(fileURLToPath(import.meta.url)), '..'),
    input: sql,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
}

function applyMigrations(url: URL, predicate: (name: string) => boolean) {
  for (const name of readdirSync(migrationsRoot).sort().filter(predicate)) {
    execute(url, readFileSync(join(migrationsRoot, name, 'migration.sql'), 'utf8'));
  }
}

function assertUpgradeRows(url: URL) {
  execute(url, `
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM "miniapp_job_expectations" expectation
        JOIN "job_catalog_leaves" leaf ON leaf.id = expectation."jobCatalogLeafId"
        WHERE expectation.id = 'legacy-code'
          AND expectation."standardJobCode" = leaf.id
          AND expectation."standardJobName" = leaf.name
          AND expectation."jobCatalogLevel1Name" = leaf."level1Name"
          AND expectation."jobCatalogLevel2Name" = leaf."level2Name"
      ) THEN RAISE EXCEPTION 'legacy code mapping failed'; END IF;
      IF NOT EXISTS (
        SELECT 1 FROM "miniapp_job_expectations" expectation
        JOIN "job_catalog_leaves" leaf ON leaf.id = expectation."jobCatalogLeafId"
        WHERE expectation.id = 'legacy-name'
          AND expectation."standardJobCode" IS NULL
          AND expectation."standardJobName" = leaf.name
          AND expectation."jobCatalogLevel1Name" = leaf."level1Name"
          AND expectation."jobCatalogLevel2Name" = leaf."level2Name"
      ) THEN RAISE EXCEPTION 'legacy name mapping failed'; END IF;
      IF EXISTS (SELECT 1 FROM "miniapp_job_expectations" WHERE id = 'legacy-missing') THEN
        RAISE EXCEPTION 'unmapped legacy row was retained';
      END IF;
      IF (SELECT count(*) FROM pg_constraint WHERE conname = 'miniapp_job_expectations_jobCatalogLeafId_fkey') <> 1 THEN
        RAISE EXCEPTION 'catalog foreign key count is invalid';
      END IF;
    END $$;
  `);
}

try {
  execute(adminUrl, `CREATE DATABASE "${databaseName}"`);
  applyMigrations(testUrl, (name) => name <= '20260724120000_miniapp_job_expectation_standard_job_catalog');
  execute(testUrl, `
    INSERT INTO "miniapp_job_expectations" ("id", "userId", "title", "standardJobCode", "standardJobName", "cities", "industries", "updatedAt")
    SELECT 'legacy-code', 'legacy', name, id, NULL, ARRAY[]::TEXT[], ARRAY[]::TEXT[], CURRENT_TIMESTAMP
    FROM "job_catalog_leaves" ORDER BY id LIMIT 1;
    INSERT INTO "miniapp_job_expectations" ("id", "userId", "title", "standardJobCode", "standardJobName", "cities", "industries", "updatedAt")
    SELECT 'legacy-name', 'legacy', name, NULL, name, ARRAY[]::TEXT[], ARRAY[]::TEXT[], CURRENT_TIMESTAMP
    FROM "job_catalog_leaves" ORDER BY id OFFSET 1 LIMIT 1;
    INSERT INTO "miniapp_job_expectations" ("id", "userId", "title", "standardJobCode", "standardJobName", "cities", "industries", "updatedAt")
    VALUES ('legacy-missing', 'legacy', 'missing', NULL, 'missing', ARRAY[]::TEXT[], ARRAY[]::TEXT[], CURRENT_TIMESTAMP);
  `);
  applyMigrations(testUrl, (name) => name >= '20260727090000_miniapp_job_expectation_structured_contract');
  assertUpgradeRows(testUrl);

  const freshName = `${databaseName}_fresh`;
  const freshUrl = new URL(sourceUrl);
  freshUrl.pathname = `/${freshName}`;
  try {
    execute(adminUrl, `CREATE DATABASE "${freshName}"`);
    applyMigrations(freshUrl, () => true);
    execute(freshUrl, `DO $$ BEGIN
      IF (SELECT count(*) FROM pg_constraint WHERE conname = 'miniapp_job_expectations_jobCatalogLeafId_fkey') <> 1 THEN
        RAISE EXCEPTION 'fresh deploy foreign key count is invalid';
      END IF;
    END $$;`);
  } finally {
    execute(adminUrl, `DROP DATABASE IF EXISTS "${freshName}" WITH (FORCE)`);
  }
  console.log('miniapp job catalog upgrade and fresh deploy passed');
} finally {
  execute(adminUrl, `DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
}
