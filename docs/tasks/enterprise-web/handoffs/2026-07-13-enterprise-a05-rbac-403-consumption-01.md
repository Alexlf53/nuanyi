# ENTERPRISE-A05 RBAC 401/403 Consumption

## 改动

- 新增企业端共享结构化 API 错误边界，401 映射为重新登录，403/权限或数据范围 code 映射为安全的权限不足反馈。
- 角色账号、职位和企业资料 adapter 复用该边界，不再各自解析 HTTP error body。
- 受保护页、账号列表和角色列表提供“重新登录 / 返回工作台”恢复入口；未引入 mock role/session 或本地成功状态。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-rbac-403-consumption.mjs`
- `pnpm --filter @nuanyi/api exec tsx ../enterprise-web/scripts/acceptance/enterprise-rbac-403-consumption.ts`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `curl -I http://127.0.0.1:3000/login`
- `git diff --check`

## 服务

- 企业端已启动于 `http://127.0.0.1:3002`，`GET /login` 返回 HTTP 200。

## 风险

- 当前仍为 header session seam；本轮只消费 API 结构化错误，不改变认证或权限数据来源。

STATUS: done
FILES: enterprise API error boundary, protected recovery actions, RBAC/job/company adapters, verification and handoff files
TEST: source boundary, typecheck, build, login HTTP check, diff check
NEXT: none
RISK: production session source remains outside this task
