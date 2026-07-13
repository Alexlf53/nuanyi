# API-CR-04 Enterprise RBAC Migration

## 本轮改动

- 新增幂等 Prisma migration，迁移 shared-kernel 平台/企业角色、权限码和 role-permission 映射；冲突只保留既有权限修改。
- 移除 `PrismaRbacPermissionSource` 请求时 `ensureDefaults()` 写入，运行时只读 Prisma；开发内存 source 未作为数据库运行时回退。
- 更新 Prisma source contract，覆盖 migration 后角色权限读回、修改保留与重启读回。

## 验证

- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec prisma migrate deploy --schema ../../prisma/schema.prisma`
- 重复执行同一 `prisma migrate deploy`：无 pending migrations。
- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp ./node_modules/.bin/tsx apps/api/test/rbac-permission-source-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

## 范围与风险

- 只实现 CR-04 企业 RBAC source/migration；未进入 CR-05。
- 未修改 DTO、登录方式或首次改密交互；角色权限修改仍通过现有 API。

## Git 状态

- 分支：`feat/api-cr-04-enterprise-rbac-migration-20260713`
- 基线：`fc1845b6`
- 功能提交：`f22e351e`
- `f22e351e` 提交后执行 `git status --short --branch`，输出仅为 `## feat/api-cr-04-enterprise-rbac-migration-20260713`，无未提交改动。
- 本轮 handoff 修正提交后再次确认工作树 clean。
