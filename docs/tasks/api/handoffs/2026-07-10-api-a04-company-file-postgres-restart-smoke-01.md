# API-A04-COMPANY-FILE-POSTGRES-RESTART-SMOKE-01

## 任务

在真实 PostgreSQL 上验收已合入的企业文件生命周期：首次保存、Logo 清除、营业执照替换与 API 重启后 Prisma 读回。

## 环境与数据

1. 数据库：`postgresql://nuanyi:***@127.0.0.1:5432/nuanyi_mvp`，11 个 migration 已同步。
2. API：`http://127.0.0.1:4315/api/v1`，使用 `DATABASE_URL` 启动。
3. 测试企业：`company-a04-pg-smoke-20260710`；统一社会信用代码：`91330100SMOKE00001`；账号：`13800138333`。
4. 保留测试企业及其文件元数据，未执行任何清理操作。

## 验收结果

1. `prisma migrate deploy` 返回无待应用 migration，`prisma migrate status` 返回数据库 schema 已同步。
2. 首次 `PUT /enterprise/company/profile` 保存 logo `file-a04-pg-logo-v1-20260710` 与营业执照 `file-a04-pg-license-v1-20260710`，HTTP 200；首次 GET 读回两项文件。
3. 使用 `logoFilePatch: { action: 'clear' }` 后 HTTP 200，GET 返回 `logoFile=null`，且营业执照保持 v1。
4. 使用 `businessLicenseFilePatch: { action: 'replace', file: ...v2 }` 后 HTTP 200，GET 返回 `businessLicenseFile.fileId=file-a04-pg-license-v2-20260710`、`fileSize=4096`。
5. 停止并重启 `4315` API 后，health 返回 200；`/enterprise/company-onboarding`、`/enterprise/company/onboarding`、`/enterprise/company/profile` 三个 GET 均读回 `logoFile=null` 与营业执照 v2。

## 验证

1. `pnpm --filter @nuanyi/api typecheck` 通过。
2. `pnpm --filter @nuanyi/api build` 通过。
3. `git diff --check` 通过。

## 边界与风险

1. 未修改 A04 runtime、shared-kernel、Prisma schema 或 migration；未发现实现缺陷。
2. 本轮只验证数据库关联清除，不删除旧 `files` 元数据或 OSS 对象，符合 A04 当前边界。

STATUS: done
FILES: `current-task.json`, `task-handoff.md`, `2026-07-10-api-a04-company-file-postgres-restart-smoke-01.md`
TEST: migrate deploy/status、API health、首次保存、Logo 清除、营业执照替换、重启后三条 GET、typecheck、build、diff check 均通过
NEXT: 待组长派发下一条 API runtime 主线
RISK: 测试企业数据与历史 file metadata 按要求保留；未做旧文件物理/逻辑删除
