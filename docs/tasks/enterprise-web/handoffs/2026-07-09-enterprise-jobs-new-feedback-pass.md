# 2026-07-09 ENTERPRISE-JOBS-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成职位管理主链路一刀真实修正。

本轮主题：职位列表 -> 新建/编辑 -> 提交审核 -> 回列表继续管理

本轮实际改动：

1. 修正企业端职位列表在 API 模式下的 `publishStatus=not_published` 查询映射，不再错误收窄成只看 `draft`。
2. 继续把“待上架”这组状态留在企业端现有 client-side slice 上处理，保证草稿、待审核、驳回、审核通过未上架这些职位回到列表后不会被错误漏掉。
3. 补最小 typecheck，锁住 `published`、`offline` 仍走现有 API 状态查询，而 `not_published` 继续不向 API 伪造单一状态值。
4. 调整编辑页地址回填摘要，进入 `/jobs/[jobId]/edit` 时优先直接看到详细地址，地区信息退到辅助行，列表进编辑后的确认成本更低。
5. 标准岗位切换时，如果职位标题已经被手动改过，就只更新 `standardJobCode / standardJobName`，不再无意覆盖企业自己写过的标题。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改的是 `/jobs` 主链路运行时查询 seam。
2. 本轮未重启企业端 3002；当前不是马上验收任务。

风险：

1. `not_published` 仍是企业端本地聚合视图；若后续 API 要支持服务端等价筛选，需要单独补正式 grouped status 契约。
2. 当前修正的是列表查询真实语义，不涉及 `company/applications/interviews`。
