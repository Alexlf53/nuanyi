# A05 平台线索 data scope

- 日期：2026-07-10
- 分支：`feat/api-data-scope`
- 范围：`apps/api`、`docs/tasks/api`

## 任务

补齐平台线索写操作的最小 data scope：客服只能操作分配给自己的线索，主管/管理员可跨本人线索处理。

## 改动

1. 新增 `apps/api/src/modules/foundation/auth/data-scope-policy.ts`。
   - `AUTH_DATA_SCOPE_DENIED` 统一错误包络。
   - `assertPlatformLeadWriteScope()` 对 `service_staff` 校验 `assignedStaffId === session.accountId`。
2. `AdminApplicationLeadApplicationService.follow/complete` 在写操作前读取当前 lead 并执行 data scope 校验。
3. 新增 `rbac-data-scope-contract.test.ts` 覆盖：
   - 客服操作他人线索被拒绝。
   - 客服操作本人线索通过。
   - 主管跨本人线索通过。
   - 完结他人线索被拒绝。
4. 同步 `rbac-session-seam-contract.test.ts` 手动构造 helper 与显式客服账号，使 header seam 回归符合本人线索规则。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/rbac-data-scope-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
4. `pnpm --filter @nuanyi/api typecheck`
5. `pnpm --filter @nuanyi/api build`
6. `git diff --check`

## 风险

1. 当前 data scope 来源仍来自 header session + lead assignedStaffId，不是正式账号组织架构。
2. 企业 company scope、miniapp self scope 和平台审核人 scope 未在本切片扩展。

## 未完成

1. 后续 `API-D06-APPLICATION-LEAD-RUNTIME-SEED-01`。

## Git

- 当前分支：`feat/api-data-scope`
- 当前提交：本提交 `fix: enforce lead data scope`
- 工作树：提交后 clean
