# 小程序当前快照

更新日期：2026-07-07

- 当前分支：`refactor/mp-job-expectation-shell-slim-20260707`；范围只含 `apps/mp/src/pages/jobs/expectations.vue`、`apps/mp/src/adapters/job-expectation-adapter.ts`、相关 `verify-miniapp-*` 与 `docs/tasks/mp/*`。
- 当前任务：`MP-JOB-EXPECTATION-SHELL-SLIM-01`；收缩求职期望页面壳，把新增/section/tag/readiness 文案尽量归到 adapter/view model，不改变用户可见展示或交互结果。
- 本轮收缩：页面将本地 `formFields.map()` 克隆下沉为 adapter helper `cloneJobExpectationFormFields()`，把 `showSaveUnavailable()` / `showActionUnavailable()` 合成统一 `showUnavailableToast()`；`当前期望/编辑期望/求职状态/填写边界` 标题、`新增期望` 动作和卡片 tag 文案回收到 view model。
- 行为边界：disabled/readiness 提示、边界规则展示、按钮点击 toast、求职状态/薪资方式/字段 helper 与“不会改动账号资料”的结果保持不变；不接新 API，不伪造保存/提交/删除成功，不改 API/shared-kernel/平台/企业。
- 验证结果：已通过定向 `verify-miniapp-request-boundary.ts`、`verify-miniapp-accessibility-empty-state-source.ts`，以及全量 `verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`git diff --check`。`pnpm --filter @nuanyi/mp build` 与 `build:mp-weixin` 同样失败于仓库既有问题：`[commonjs--resolver] Failed to resolve entry for package "@nuanyi/shared-kernel"`；同时仍伴随既有 Sass legacy JS API warning。当前分支未生成新的 `apps/mp/dist/build/mp-weixin` 目录，因此无可记录的新预览时间。
