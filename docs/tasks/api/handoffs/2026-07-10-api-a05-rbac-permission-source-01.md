# A05 RBAC 权限来源持久化

- 日期：2026-07-10
- 分支：`feat/api-rbac-permission-source`
- 范围：`packages/shared-kernel`、`apps/api`、`prisma`、`docs/tasks/api`

## 任务

实现角色、权限码、角色权限映射的 Prisma 持久化来源；保留 header session seam。本轮不推进 runtime enforcement 和 data scope，它们按后续独立任务继续。

## 改动

1. `packages/shared-kernel/src/permissions/index.ts`
   - 新增企业只读角色枚举与企业角色权限预设。
   - 新增平台/企业角色元信息定义，作为 RBAC 默认契约来源。
2. `prisma/schema.prisma` + `prisma/migrations/20260710170000_rbac_permission_source/migration.sql`
   - 新增 `rbac_permissions`、`rbac_roles`、`rbac_role_permissions`。
3. `apps/api/src/modules/foundation/auth/rbac-permission-source.ts`
   - 新增 RBAC permission source port。
   - 无 `DATABASE_URL` 时继续使用内存默认来源。
   - 有 `DATABASE_URL` 时使用 Prisma 来源，并按 shared-kernel 默认定义 upsert 权限码/角色，保存角色权限映射。
4. 平台/企业 RBAC 设置服务改为从 `RBAC_PERMISSION_SOURCE` 读写。
5. 保留 `HeaderSessionAdapter` 和现有 session seam；未把请求权限解析切到 DB。
6. 新增真实 PostgreSQL contract：保存平台角色权限后，重启 Nest app 仍可从 Prisma 来源读回。

## 验证

1. `DATABASE_URL=<local PostgreSQL URL> pnpm prisma migrate deploy --schema prisma/schema.prisma`
2. `DATABASE_URL=<local PostgreSQL URL> pnpm --filter @nuanyi/api exec tsx test/rbac-permission-source-prisma-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/rbac-mainline-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
5. `pnpm --filter @nuanyi/api exec tsx test/operation-log-query-contract.test.ts`
6. `pnpm --filter @nuanyi/api typecheck`
7. `pnpm --filter @nuanyi/api build`
8. `git diff --check`

## 风险

1. Enterprise permission definitions 当前沿用 code 作为 name/description，后续可补更友好的展示元信息。
2. Runtime enforcement 仍读 header session 中的权限预设；DB 权限来源接入运行时在 `API-A05-RBAC-RUNTIME-ENFORCEMENT-01` 处理。

## 未完成

1. `API-A05-RBAC-RUNTIME-ENFORCEMENT-01`
2. `API-A05-DATA-SCOPE-01`

## Git

- 当前分支：`feat/api-rbac-permission-source`
- 当前提交：本提交 `feat: persist rbac permission source`
- 工作树：提交后 clean
