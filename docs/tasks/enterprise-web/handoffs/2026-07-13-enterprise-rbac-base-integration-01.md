# ENTERPRISE-RBAC-BASE-INTEGRATION-01

## 改动

- 企业 shell 的账号管理能力显隐直接使用 `session.permissions` / `RbacManage` permission code。
- `roleCode` 仅用于展示管理员、HR、只读成员标签，不参与菜单、路由或按钮授权。
- session 映射明确保留 API permissions 作为授权真源；角色页 API 读回失败时清空旧权限数据并显示正式错误态。
- 企业导航和 route protection 已保持既有 shared-kernel `hasEnterprisePermission` 与 Bearer/401/403 边界，未改 API、shared-kernel、DTO 或其他业务页面。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-persisted-permission-consumption.mjs`：通过。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 本轮未新增 API smoke；真实 401/403 仍依赖集成环境 API 权限源。
- 角色页其他业务动作保持既有范围，不扩展到账号 CRUD 或状态机。

## Git 状态

- 分支：`feat/enterprise-rbac-base-integration-20260713`
- 功能提交：`d64941ad`。
- 文档提交：本轮文档提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: enterprise shell, enterprise session, roles management board, handoff
TEST: source guard, typecheck, build, diff check passed
NEXT: integration review and real API 401/403 smoke
RISK: API permission source smoke remains environment-dependent
