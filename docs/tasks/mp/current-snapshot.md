# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `a39cf3e8 merge: mp job list refresh pagination guard`。
- 当前分支：`test/mp-application-check-ux-closeout-20260708`。
- 当前任务：`MP-APPLICATION-CHECK-UX-CLOSEOUT-01`；小程序投递校验页真实投递前置体验收尾。
- 盘点结果：详情页仍只跳 `/pages/applications/check?jobId=...`；投递校验页先读 jobId、load detail、precheck，只有 `canApply` 时才调用 `createApplication(jobId)`；重复投递走 `existingApplicationId` 查看记录；未满足条件展示安全阻断文案，不伪成功。
- 本轮改动：`check.vue` 用 `try/finally` 包住 create，确保 create 失败时释放 `submitting`、不显示“投递成功”；`verify-miniapp-application-api-source.ts` 增加 1 条 guard 锁住 canApply gate、失败释放、成功文案只在 API create 返回后出现。
- 边界：不改 API/shared-kernel/企业端/平台端；不新增状态/DTO/权限；不碰“我的”求职期望逻辑。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-api-mapper.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783483293694` / `job-8`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 12:02:29 CST`。
