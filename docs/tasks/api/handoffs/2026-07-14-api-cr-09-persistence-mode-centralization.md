# API-CR-09 Persistence Mode Centralization

## 实现

- 新增 foundation persistence mode seam，统一解析 `auto`/`memory`/`prisma` 与 DATABASE_URL 配置状态。
- job posting 与 resume-lead persistence provider 改用 foundation seam，保留原 Prisma/in-memory fallback 和错误语义。
- 兼容原有 domain resolver 导出，避免 DTO、权限和业务结果变化。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/persistence-mode.contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 待提交前执行。

## Git

- 分支：`feat/api-cr-09-persistence-mode-centralization-20260714`
- 提交后工作树应为 clean。
- 本轮不进入 CR-10。
