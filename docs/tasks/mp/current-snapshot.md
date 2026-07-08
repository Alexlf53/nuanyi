# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `0ebbc751 merge: mp demo guard slim`。
- 当前分支：`feat/mp-job-detail-apply-readiness-closeout-20260708`。
- 当前任务：`MP-JOB-DETAIL-APPLY-READINESS-CLOSEOUT-01`；职位详情页真实功能收尾盘点与申请入口 readiness guard。
- 盘点结果：详情页已从 `loadJobDetailWithState()` 按 `id/jobId` 拉真实详情，不依赖列表缓存；mapper 已为职位名、企业名、薪资、城市/地址、经验/学历、福利/标签、工作时间、发布时间、企业说明、招聘人数、距离等字段提供安全占位；404/网络失败走 `RuntimeState`；底部动作为 `查看投递条件` + `返回职位首页`，页面说明“当前页面不会直接提交投递”。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 补最小 guard，锁住详情页展示 `statusText`、`workTime`、`benefitText`、`workAddress` 等 adapter 字段，并禁止 `立即投递/申请成功/投递成功/沟通成功` 等伪成功文案。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO；不接正式投递接口，不伪造申请/沟通成功；职位详情不依赖求职期望过滤，求职期望入口仍只在“我的”。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783477433032` / `job-31`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 10:24:18 CST`。
