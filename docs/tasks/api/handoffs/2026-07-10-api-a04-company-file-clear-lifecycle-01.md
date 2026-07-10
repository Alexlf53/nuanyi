# API-A04-COMPANY-FILE-CLEAR-LIFECYCLE-01

日期：2026-07-10
负责人：老梁（接管 API 会话）

## 任务

补齐企业 Logo 与营业执照的显式清除、替换、完整元数据和 Prisma 重启读回语义，解除企业端 F04 删除闭环阻断。

## 改动

1. shared-kernel 的 `FileAssetDto` 增加 `fileSize/createdAt`，新增 `FileAssetPatchDto`，用 `clear/replace` 区分清除、替换与未修改。
2. 企业资料保存兼容既有首次文件提交；后续维护通过 patch 明确清除或替换，Logo 与营业执照互不影响。
3. company onboarding Prisma 仓储持久化 nullable 文件关联，按 owner/purpose 校验文件归属并读回完整元数据。
4. 新增 company onboarding Prisma schema/migration；任务、审核历史与操作日志具备真实 delegate，不再因 Prisma Client 缺 model 退回内存。
5. 企业资料 GET 改为异步读取 Prisma 当前记录，API 重启后仍从数据库恢复文件关联。

## 验证

1. `profile-company-maintenance-contract.test.ts`：通过，覆盖未修改、Logo 清除、营业执照替换与清除。
2. `company-onboarding-prisma-readback-contract.test.ts`：通过，覆盖完整元数据、重建 repository 后读回、清除关联和错误归属。
3. `file-metadata-prisma-contract.test.ts`、`enterprise-company-file-prepare-contract.test.ts`：通过。
4. `company-onboarding-current-guard.test.ts`、`company-onboarding-http-error-contract.test.ts`：通过。
5. API typecheck、shared-kernel build、API build、Prisma validate、`git diff --check`：通过。

## 运行态 / 风险

1. 当前机器没有可用 Docker daemon，且未安装 `pg_isready`，无法执行真实 PostgreSQL `prisma migrate deploy` 与 API 重启 HTTP smoke。
2. 本轮只解除数据库关联，不删除旧文件元数据或 OSS 对象，避免误删其他 owner/purpose 文件。
3. 企业端需要在 API 合入后按 `FileAssetPatchDto` 接入删除提交并回归真实读回。

## Git

分支：`feat/api-company-file-clear-lifecycle`

STATUS: needs-review
FILES: shared file contract, company onboarding application/domain/prisma, schema/migration, API tests
TEST: contracts/typecheck/build/prisma validate/diff check passed
NEXT: 企业端接入 file patch；可用 PostgreSQL 环境补 migrate deploy 与重启 smoke
RISK: 当前环境未完成真实数据库迁移和 HTTP 重启验收
