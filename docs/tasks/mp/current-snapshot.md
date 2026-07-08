# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d78ab42a Merge branch 'test/mp-application-create-failure-copy-smoke-02-20260708'`。
- 当前分支：`test/mp-application-create-retry-ux-smoke-03-20260708`。
- 当前任务：`MP-APPLICATION-CREATE-RETRY-UX-SMOKE-03`；小程序投递 create 失败重试 UX smoke。
- 盘点结果：`mapMiniappApplicationCreateResponse()` 已把 `success:false` 解包为 `undefined`；投递校验页只在 `canApply` 后调用 create，`finally` 释放 `submitting`，仅在 `created.value` 后展示投递成功；主按钮文案会回到 `确认投递`，且 disabled 条件只绑定 `loading/submitting/!canApply`，失败后可继续重试。
- 本轮改动：不改 runtime，只在 `verify-miniapp-application-api-source.ts` 增加 1 条 guard：create 失败释放 `submitting` 后，主按钮 disabled 条件必须一并解除，不能卡死为不可点。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts` 通过；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 15:21:21 CST`。
