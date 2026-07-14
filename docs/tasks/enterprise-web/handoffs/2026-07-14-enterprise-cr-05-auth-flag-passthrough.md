# ENTERPRISE-CR-05 Auth Flag Passthrough

## 改动

- 确认 `EnterpriseAuthSession`、登录响应校验和 cookie session 解析均保留 API 返回的 `mustChangePassword`。
- 新增认证标记 source guard，阻止从 `roleCode`、默认值、localStorage 或 mock 推导认证标记。
- 未新增首次改密弹窗、强制改密、跳过规则或其他业务交互。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-auth-flag-passthrough.mjs`：通过。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- API 认证标记的真实登录 readback 已由账号 PostgreSQL smoke 覆盖；本轮只收口企业端透传边界。
- 首次改密产品策略继续留给后续任务，不在本轮决定。

## Git 状态

- 分支：`feat/enterprise-cr-05-auth-flag-passthrough-20260714`
- 功能与文档提交：本轮提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: enterprise auth flag source guard, handoff
TEST: source guard, typecheck, build, diff check passed
NEXT: integration review; no product password-change interaction added
RISK: none beyond existing API/session environment configuration
