# API-CR-10 API Test Suite Split

## 实现

- 保留 `rbac-session-seam-contract.test.ts` 原入口及默认全套断言。
- 新增独立 auth/session、route-guard、authorization 三个入口，通过 suite selector 复用原有 fixture 与断言，避免复制大文件。
- 新增 suite split guard，确保三入口和原兼容入口持续存在；未改运行时代码、DTO、权限或 schema。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/rbac-auth-session-contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api exec tsx test/rbac-route-guard-contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api exec tsx test/rbac-authorization-contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-suite-split-guard.test.ts` 通过。
- 原 `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 待提交前执行。

## Git

- 分支：`feat/api-cr-10-api-test-suite-split-20260714`
- 提交后工作树应为 clean。
