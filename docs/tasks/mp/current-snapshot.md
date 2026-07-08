# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `97987913 merge: mp job application guard slim`。
- 当前分支：`refactor/mp-ponytail-job-verify-slim-20260708`。
- 当前任务：`MP-PONYTAIL-JOB-VERIFY-SLIM-04`；小程序 job/application verify 重复 guard 瘦身。
- 盘点结果：`verify-miniapp-application-record-source.ts` 中单独 `onShow` 检查已被完整 `onShow` refresh 检查覆盖，`statusText: '已投递'` mapper 检查重复出现；`verify-miniapp-application-api-source.ts` 的 canApply/create/finally 安全 guard 必须保留。
- 本轮改动：不改 runtime，只删除上述 2 条重复断言；相关 job/application/coverage guard 统计 `748 -> 746`，净减 2 行。
- 边界：不改 API/shared-kernel/企业端/平台端，不删除 canApply/create/finally 投递安全 guard；职位/投递关键边界仍由现有 guard 覆盖。
- 验证结果：定向 `verify-miniapp-application-record-source.ts`、`verify-miniapp-coverage-source.ts`、`verify-miniapp-application-api-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783486393915` / `job-12`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 12:55:17 CST`。
