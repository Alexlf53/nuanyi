# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `66a0c8cb merge: standard job code draft seam`。
- 当前分支：`test/mp-standard-job-code-read-consumption-guard-20260708`。
- 当前任务：标准岗位编码主线配套巡检；小程序端只读消费排查。
- 盘点结果：`apps/mp` 当前没有直接引用 `standardJobCode` / `standardJobName`；职位列表/详情/投递校验仍只消费既有职位 view model，不把标准岗位字段当成展示、筛选或可见性条件。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 增加 1 条 guard：小程序职位/投递 runtime 路径不得直接暴露或消费 `standardJobCode` / `standardJobName`。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts` 通过；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 16:08:12 CST`。
