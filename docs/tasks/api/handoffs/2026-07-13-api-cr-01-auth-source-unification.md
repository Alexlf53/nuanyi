# API-CR-01 Auth Source Unification

## 本轮改动

- 企业员工创建写入 Prisma `auth_accounts`，保存角色码、固定初始密码哈希与 `mustChangePassword=true`。
- 企业密码登录、验证码改密和 session 保存/读取复用同一 Prisma auth source；改密同时持久化 `mustChangePassword=false`。
- 新增真实 PostgreSQL HTTP contract，覆盖创建员工、初始密码登录、改密、应用重启后的旧密码失败与新密码登录。
- CR 追加修复：仅 enterprise 改密写入 Prisma；RoutePermissionGuard 异步从 Prisma session 读取重启前签发的 bearer token；账号创建增加 `enterprise.accountSettings.manage` metadata。
- CR 再修复：账号创建直接消费 guard 写入的 enterprise `requestContext`，不再在 guard 通过后以同步 header session 二次解析；重启后的持久化 Bearer token 可创建员工。
- 最终 CR 修复：real enterprise session 按持久化 `roleCode` 复用 shared-kernel Admin/HR/Readonly 权限预设；合同覆盖 Admin token 201、HR token 403 与无 token 401。
- migration 对已存在的 `auth_accounts` 以 `ADD COLUMN IF NOT EXISTS` 补齐字段，并让 `auth_sessions` 创建及索引可重复应用。

## 验证

- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/enterprise-auth-prisma-source-runtime-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- PostgreSQL target contract 在重启后的 real session 模式验证 Admin 201、HR 403、无 token 401。
- 使用 `prisma db execute` 在 `cr01_existing` 验证旧表补列及重复应用，在 `cr01_empty` 验证空 schema 建表。

## 范围与风险

- 未实现首次登录弹窗、强制改密拦截、业务接口限制、角色授权解析或 RBAC CRUD。
- admin 与 miniapp 仍使用既有演示认证路径；企业账号运行时真源为 Prisma。
- 本轮完成后停在 API-CR-01，等待 CR。

## Git 状态

- 分支：`fix/api-cr-auth-source-unification-20260713`
- 基线：`33482117`
- 提交前工作树应为 clean。
