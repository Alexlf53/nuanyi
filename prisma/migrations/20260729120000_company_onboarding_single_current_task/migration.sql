WITH ranked_tasks AS (
  SELECT
    "id",
    "companyId",
    FIRST_VALUE("id") OVER (
      PARTITION BY "companyId"
      ORDER BY "latestUpdatedAt" DESC, "id" DESC
    ) AS current_task_id,
    ROW_NUMBER() OVER (
      PARTITION BY "companyId"
      ORDER BY "latestUpdatedAt" DESC, "id" DESC
    ) AS row_number
  FROM "company_onboarding_audit_tasks"
)
UPDATE "company_onboarding_audit_histories" AS history
SET "auditTaskId" = ranked_tasks.current_task_id
FROM ranked_tasks
WHERE history."auditTaskId" = ranked_tasks."id"
  AND ranked_tasks.row_number > 1;

WITH ranked_tasks AS (
  SELECT
    "id",
    FIRST_VALUE("id") OVER (
      PARTITION BY "companyId"
      ORDER BY "latestUpdatedAt" DESC, "id" DESC
    ) AS current_task_id,
    ROW_NUMBER() OVER (
      PARTITION BY "companyId"
      ORDER BY "latestUpdatedAt" DESC, "id" DESC
    ) AS row_number
  FROM "company_onboarding_audit_tasks"
)
UPDATE "company_onboarding_operation_logs" AS operation_log
SET "auditTaskId" = ranked_tasks.current_task_id
FROM ranked_tasks
WHERE operation_log."auditTaskId" = ranked_tasks."id"
  AND ranked_tasks.row_number > 1;

WITH ranked_tasks AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (
      PARTITION BY "companyId"
      ORDER BY "latestUpdatedAt" DESC, "id" DESC
    ) AS row_number
  FROM "company_onboarding_audit_tasks"
)
DELETE FROM "company_onboarding_audit_tasks" AS task
USING ranked_tasks
WHERE task."id" = ranked_tasks."id"
  AND ranked_tasks.row_number > 1;

CREATE UNIQUE INDEX "company_onboarding_audit_tasks_companyId_key"
ON "company_onboarding_audit_tasks"("companyId");
