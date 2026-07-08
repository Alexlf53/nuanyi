# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `4cd9058a docs(lead): record enterprise admin api merge batch`，并包含 API miniapp application create 结构化错误包络。
- 当前分支：`test/mp-application-http-error-copy-consumption-guard-20260708`。
- 当前任务：`MP-APPLICATION-HTTP-ERROR-COPY-CONSUMPTION-GUARD-01`；小程序投递 create 结构化错误消费边界 guard。
- 盘点结果：`mapMiniappApplicationCreateResponse()` 已把 `success:false` 解包为 `undefined`；投递校验页仅在 `created.value` 后展示投递成功；非 2xx request toast 使用安全中文标题。
- 本轮改动：不改 runtime，只在 `verify-miniapp-application-api-source.ts` 增加 2 条 guard：create mapper 必须把结构化失败包络变成 `undefined`，投递相关页面不得展示 `MINIAPP_APPLICATION_*`、`statusCode`、`debug/token/dto` 等工程词。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-job-api-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783491702171` / `job-35`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 14:22:46 CST`。
