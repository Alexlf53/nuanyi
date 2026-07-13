# API-CR-02 Enterprise Runtime Role Resolution

## 本轮改动

- `RuntimeAuthSessionSource` 注入现有 `PrismaRbacPermissionSource`，按 `session -> role mapping -> permissions -> requestContext` 解析企业权限。
- 企业 Admin、HR、Readonly 使用持久化角色权限映射；未知 role、缺失权限映射和跨企业 token 不创建 requestContext，保持结构化 401/403 边界。
- real session 的同步 `resolveEnterprise()` 明确返回 `AUTH_ENTERPRISE_SESSION_ASYNC_REQUIRED`，不会绕过持久化 mapping 生成管理员权限；guard 使用异步解析路径。
- 企业角色保存 controller/application service 直接消费 guard 的 enterprise `requestContext`，不再因同步二次解析导致真实 Admin token 401。
- 保留现有 `RequireRoutePermission` 元数据和三端 DTO；未扩展全量路由、数据范围或前端。

## 验证

- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/enterprise-auth-prisma-source-runtime-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

合同覆盖重启后的 Admin token 创建成功、HR token 结构化 403、无 token 401、未知 role 401 和跨企业 token 401。
合同同时断言 real adapter 同步解析路径不会返回管理员上下文。
角色保存合同覆盖 Admin 持久化 token 200、HR token 结构化 403 和无 token 401。

## 范围与风险

- 只实现 CR-02 角色解析边界，未读取或实施 CR-03 至 CR-05。
- 权限来源复用 foundation Prisma RBAC source 与 shared-kernel 角色/权限定义；未复制 Aegis Java/Spring runtime。

## Git 状态

- 分支：`feat/api-cr-02-enterprise-runtime-role-resolution-20260713`
- 基线：`886b4f37`（main 上的 CR-02 调度提交）
- 提交前工作树应为 clean。
