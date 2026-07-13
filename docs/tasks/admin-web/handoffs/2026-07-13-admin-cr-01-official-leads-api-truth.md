# ADMIN-CR-01 Official Leads API Truth

## 任务

企业入驻与残障注册官网线索默认只使用 API 数据；读取或写入失败时不再回退 mock 或伪造成功。

## 改动

- `official-leads-api.ts` 删除 API 失败后的 mock 回退，列表、详情、分配、跟进和完单错误直接抛回页面。
- 三类写操作成功后统一 GET 详情读回，再返回给页面刷新列表和详情状态。
- 新增可执行回归，覆盖企业/残障列表 API 映射、读取失败拒绝、写入失败拒绝，以及写成功后的详情读回。
- 原 mock 模块未删除，但默认运行时不再引用；未新增开发开关。

## 验证

- `pnpm --filter @nuanyi/api exec tsx ../admin-web/scripts/acceptance/official-leads-api-truth.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过（仅构建 worktree 依赖，未改共享包）。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- 本 worktree 平台端 `http://127.0.0.1:3015/leads/company-onboarding`、`/leads/disability-registration`：均为 HTTP 200。

## 风险与未完成事项

- 非阻断：本轮回归在 client/fetch 边界模拟 API 成功与失败，未启动 API；页面错误状态由既有 `OfficialLeadsPage` 消费 rejected promise。
- 无默认 mock 回退；本地演示如需 mock，必须在后续任务增加显式开发开关，不能恢复自动 fallback。

## Git

- 分支：`fix/admin-cr-official-leads-api-truth-20260713`。
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-cr-official-leads-api-truth-20260713`。
- rebase 基线：`main@89e69b51`。
- 运行时代码提交：`1558ffc4 fix: remove official leads mock fallback`。
- 文档提交：本次 handoff 修正提交（以最终 `git log -1` 为准）。
- Git 状态：最终提交后工作树 clean。
