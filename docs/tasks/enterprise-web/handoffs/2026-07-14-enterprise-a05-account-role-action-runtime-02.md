# ENTERPRISE-A05 Account Role Action Runtime 02

## 状态

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/enterprise-a05-account-role-action-runtime-r2-20260714`
- Branch：`feat/enterprise-a05-account-role-action-runtime-r2-20260714`
- Baseline：`main 65e474e1 feat: align enterprise account role binding with runtime source`
- 本轮只接企业账号页运行时：账号角色列表真实读回、绑定角色、解绑角色、失败提示

## 本轮改动

- `enterprise-rbac-client.ts`
  - 账号列表改为消费 API `roles[]` 真源，不再把 `roleName` / `scopeLabel` 当页面角色展示真源。
  - 接入 `GET /api/v1/enterprise/accounts/:accountId/roles`。
  - 接入 `PUT /api/v1/enterprise/accounts/:accountId/roles`，请求体按真实契约写入 `{ roleIds }`。
  - 401/403 继续走正式错误态；角色不存在、停用角色不允许绑定等业务失败优先透传 API `error.message`。
- `accounts-management-board.tsx`
  - 账号列表改为多角色 tag 展示。
  - 复用现有“编辑”入口打开角色绑定弹窗。
  - 支持绑定角色和清空后保存解绑角色。
  - 失败提示直接显示真实 API / 权限错误，不伪造绑定成功。
- `verify-enterprise-account-role-action-runtime.mjs`
  - 校验 source guard：真实 `/accounts/:accountId/roles` endpoint、`roleIds` 写口、解绑入口和多角色读回已接入。

## 边界

- 不改 API、平台端、账号启停、重置密码、首次改密或完整多角色设计。
- 不把旧 `roleCode` / `roleName` fallback 带回账号角色展示。
- 页面仍只通过现有 client/adapter，不在 TSX 里直接 `fetch`。
- 当前 API 写口仍限制 `roleIds` 为 0 或 1 个；前端按真实约束做单选写入。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `node apps/enterprise-web/scripts/verify-enterprise-account-role-action-runtime.mjs`
- `git diff --check`

## 风险与后续

- 真实页面 smoke 仍需依赖已部署 `65e474e1` 契约的 API 环境，本轮未伪造联调通过。
- 若后续 API 把账号角色写口扩成真正多选，需要再单独调整弹窗控件和校验，不在本轮范围。

STATUS: enterprise account role runtime connected to latest account-role API contract
FILES: enterprise account board, enterprise rbac client, account role runtime guard, handoff
TEST: enterprise-web typecheck/build, account role runtime guard, git diff --check
NEXT: run real `/settings/accounts` smoke against deployed runtime-source API for bind/unbind success and 401/403 paths
RISK: UI currently follows API single-select write constraint; future true multi-role write would need a separate UI pass
