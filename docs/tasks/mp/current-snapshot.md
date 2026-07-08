# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d9ed9f2c docs(lead): record api admin mp merge batch`，并包含 API miniapp application create 结构化错误包络消费 guard。
- 当前分支：`test/mp-application-create-failure-ux-smoke-20260708`。
- 当前任务：`MP-APPLICATION-CREATE-FAILURE-UX-SMOKE-01`；小程序投递 create 失败 UX smoke/guard。
- 盘点结果：`mapMiniappApplicationCreateResponse()` 已把 `success:false` 解包为 `undefined`；投递校验页只在 `canApply` 后调用 create，`finally` 释放 `submitting`，仅在 `created.value` 后展示投递成功；非 2xx request toast 使用安全中文标题。
- 本轮改动：不改 runtime，只在 `verify-miniapp-application-api-source.ts` 增加 1 条 guard：投递 create 失败不能被 `catch` 转成成功态、投递详情跳转或记录页跳转。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 首次因本机 API 3001 未启动导致真实 API preview smoke `ECONNREFUSED`，启动本机 API 后重跑通过，测试职位 `小程序预览联调职位 1783493684150` / `job-15`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 14:55:07 CST`。
