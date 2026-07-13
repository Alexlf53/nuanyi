# ENTERPRISE-CR-03 Persisted Permission Consumption

## 改动

- 登录 session 消费 API 返回的 `permissions`，导航与企业 session 不再从 cookie roleCode 推导静态权限矩阵。
- RBAC client 请求统一携带 Bearer token，移除 company/account/role header 作为授权输入；保留现有 DTO 映射和 401/403 结构化错误。
- 角色页编辑与保存按钮通过 `RbacManage` 持久化权限读回决定可用性；未授权默认禁用。
- 未修改 API、shared-kernel、账号 CRUD、首次改密交互或 CR-04/05。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-persisted-permission-consumption.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`
- API health `http://127.0.0.1:3001/api/v1/health` HTTP 200。

## 风险与未完成事项

- 当前 dev API `/enterprise/roles`、`/enterprise/accounts` 未登录也返回 HTTP 200，且 health diagnostics 显示 real permission source 未配置；无法在本地证明真实 401/403 或持久化权限刷新，需集成环境 smoke。
- API 角色权限合同由 API-CR-02 提供；本轮不补本地权限码或管理员回退。

## Git 状态

- 分支：`feat/enterprise-cr-03-persisted-permission-consumption-20260713`
- 待提交：session permission 消费、RBAC Bearer、设置权限 facade、验收和 handoff。

STATUS: done
FILES: enterprise session/auth, RBAC client, settings permission facade/role board, verification and handoff
TEST: persisted permission boundary, typecheck, build, diff check, API health 200
NEXT: none
RISK: real permission backend and 401/403 smoke not configured locally
