# ENTERPRISE-A05 RBAC Truth Readback

## 状态

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/enterprise-a05-rbac-truth-readback-20260714`。
- Branch：`feat/enterprise-a05-rbac-truth-readback-20260714`。
- Baseline：`origin/main d265aa20 merge: complete enterprise rbac base integration`。
- 本轮将企业端 session 展示、账号页、角色页统一改为消费 API session permissions、roles 数组和 RBAC client view model；追加收口已移除旧单 `roleCode` / `roleName` fallback。

## 改动

- `enterprise-session.ts`：session 解析只接受 `roles` 数组，授权继续只消费 API 返回的 `permissions`。
- `enterprise-auth-client.ts`：登录响应校验必须包含有效 `roles` 数组，不再接受只有旧 `roleCode` 的成功形态。
- `enterprise-rbac-client.ts`：账号记录只从 API `roles` 数组映射角色展示；角色记录保留 `permissionCodes`、`menuScopeLabel`、`dataScopeLabel`、`roleStatus` 等真实读回字段。
- `accounts-management-board.tsx`：账号列表按多角色 tags 展示，摘要从读回账号 rows 计算。
- `roles-management-board.tsx`：角色摘要、数据范围、权限编辑状态均从角色读回结果和 session permissions 派生；避免 SSR 阶段读取浏览器 session。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `pnpm --filter @nuanyi/enterprise-web verify:rbac-api-readback`：通过。
- `node apps/enterprise-web/scripts/verify-enterprise-rbac-403-consumption.mjs`：通过。
- `git diff --check`：通过。
- 本地页面 smoke：`PORT=4314 pnpm --filter @nuanyi/enterprise-web start` 后，带 `roles=["enterprise_admin"]` 与 `permissions=["enterprise.rbac.manage"]` cookie 访问 `/settings/accounts`、`/settings/roles` 均 HTTP 200。
- 无权限 smoke：带 HR role 且无 `enterprise.rbac.manage` 权限访问 `/settings/accounts`，HTTP 200 并渲染无权限恢复面板。

## 风险与未完成

- 当前 `origin/main d265aa20` 的 API 仍未暴露账号角色 replace/bind/unbind endpoint；本轮不伪造绑定/解绑成功。
- 当前账号创建 API 仍是 `roleCode` 入参；企业端账号页本轮未重新开放新增/绑定/解绑交互。
- 账号角色展示依赖 API `roles` 数组；若响应缺失 `roles`，本轮不再用旧 `roleCode` / `roleName` 拼装展示。

STATUS: RBAC truth readback implemented for session display, account role display, role permission readback
FILES: enterprise session/auth client, enterprise RBAC client, accounts board, roles board, handoff
TEST: typecheck, build, rbac readback guard, 401/403 guard, settings page smoke, diff check
NEXT: wait for API account-role replace endpoint before enabling bind/unbind UI actions
RISK: account bind/unbind remains unavailable until API exposes the endpoint
