# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `83878498 merge: mp job certification guard slim`。
- 当前分支：`fix/mp-job-detail-apply-readiness-closeout-20260708`。
- 当前任务：`MP-JOB-DETAIL-APPLY-READINESS-PONYTAIL-CLOSEOUT-02`；职位详情页申请入口真实收尾盘点与最小 guard。
- 盘点结果：详情页仍展示 `查看投递条件`，不会出现 `立即投递/投递成功/申请成功/已提交投递` 等假成功；点击后用 adapter job id 跳转 `/pages/applications/check?jobId=...`。投递校验页用同一 `jobId` 读取职位详情、调用 `precheckApplication(jobId)`，符合条件后通过 `createApplication(jobId)` 走正式 `/api/v1/miniapp/applications` seam；成功文案只来自 API create 结果之后的校验页。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 补 2 条最小 source guard，锁住详情页传 `job.value.id` 和校验页保持 `jobId` 贯穿 read/precheck/create。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO；不恢复职位页求职期望 tab，求职期望仍只在“我的”；详情页字段仍来自 adapter/view model。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783479698584` / `job-34`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 11:02:12 CST`。
