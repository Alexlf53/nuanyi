# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `4ea71a64 Merge branch 'test/mp-application-create-retry-ux-smoke-03-20260708'`。
- 当前分支：`test/mp-application-create-failure-copy-guard-04-20260708`。
- 当前任务：`MP-APPLICATION-CREATE-FAILURE-COPY-GUARD-04`；小程序投递 create 失败文案 guard。
- 盘点结果：`mapMiniappApplicationCreateResponse()` 已把 `success:false` 解包为 `undefined`；投递校验页只在 `created.value` 后展示 `投递成功`；`createMiniappApplication()` 当前 request `errorTitle` 为 `投递失败`，是离 runtime 最近的失败 toast 安全文案锚点。
- 本轮改动：不改 runtime，只在 `verify-miniapp-application-api-source.ts` 增加 1 条 guard：create request 的失败标题必须保持 `投递失败`，不能误改成成功态或“已投递”类文案。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts` 通过；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 15:27:45 CST`。
