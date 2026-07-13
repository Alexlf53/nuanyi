# API-CR-04 Enterprise RBAC Migration

## 目标

将企业角色、权限码、角色权限映射的现有来源一次性迁移到 Prisma；迁移完成后旧内存/默认来源不再作为运行时授权真源。

## 已确认口径

- 现有角色和权限码按当前 shared-kernel 枚举及已存映射迁移。
- 迁移幂等，可重复执行，不覆盖管理员在 Prisma 中已保存的权限修改。
- 迁移后运行时只读 Prisma；开发 seed 只能显式运行，不能作为请求失败回退。
- 不新增登录方式、不改变 DTO、不改首次登录改密产品交互。

## 只改范围

- `apps/api/src/modules/foundation/auth/rbac-permission-source.ts`
- `apps/api/src/modules/apps/enterprise/rbac`
- `apps/api/prisma` 或 `prisma` migration/seed
- `apps/api/test`
- `docs/tasks/api`

## 验收

1. 真实 PostgreSQL 中角色、权限码、映射可重复迁移并重启后读回。
2. 运行时不再依赖内存角色映射或默认管理员回退。
3. Admin/HR/Readonly 的角色权限读写保持现有 API DTO 和结构化 401/403。
4. 迁移 contract、typecheck、build、diff check、handoff、commit、clean 全部完成。

## 约束

只做企业 RBAC source/migration；不得进入 API-CR-05 账号全链路 E2E、数据范围或其他端改动。
