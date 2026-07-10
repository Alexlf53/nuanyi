# ENTERPRISE-A05 Role Permission Readback

## 改动

- 企业账号、角色页面通过 `enterprise-rbac-client` 获取 header session seam，不再读取 mock role/session。
- client 映射既有企业 RBAC API DTO，角色保存只发送 `permissionCodes`。
- 账号 API 读取失败展示空表和错误提示，不再回退本地账号数据。

## 验证

- `pnpm --filter @nuanyi/enterprise-web verify:rbac-api-readback`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`

## 风险

- 仍使用现有 header session seam；真实登录与账号管理写操作不在本轮范围。

STATUS: done
FILES: enterprise-rbac-client.ts, accounts-management-board.tsx, roles-management-board.tsx
TEST: source verification, typecheck, build, diff check passed
NEXT: none
RISK: real login remains out of scope
