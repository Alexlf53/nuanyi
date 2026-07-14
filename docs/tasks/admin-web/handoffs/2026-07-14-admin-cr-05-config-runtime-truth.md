# ADMIN-CR-05 Config Runtime Truth

## 改动

- 配置页移除静态 `configRows` 样例及“查看/配置”假动作，不再把 UI mock 当成配置中心读回。
- 在正式配置 API/DTO 契约缺失期间，页面展示明确的“系统配置 API 尚未接入”边界；查询、导出、新增和筛选控件均禁用，不伪造成功或本地 fallback。
- 新增 `admin-config-runtime-truth.typecheck.ts` source guard，锁定无 mock、无直接 fetch/伪造 API、正式不可用提示和禁用操作。
- 未修改 API、shared-kernel、业务状态或其他页面。

## 验证

- `node .../tsx scripts/source-guards/admin-config-runtime-truth.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## Git

- 分支：`fix/admin-cr-05-config-runtime-truth-20260714`。
- 基线：`main@d258fc06`。
- 运行时代码提交：`15478b92 fix: stop fake admin config runtime`。
- 文档修正：本段修正单独提交；提交后工作树 clean。

## 阻塞与下一步

- 正式系统配置 API、DTO 和权限契约尚未提供；本轮保持 stop line，待契约落地后再接入真实列表/读写。
