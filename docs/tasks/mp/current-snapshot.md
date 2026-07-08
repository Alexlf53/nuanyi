# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `b570578f merge: mp job verify guard slim`，并包含 API `19c4028d`、企业端 `93a59cec`。
- 当前分支：`refactor/mp-job-verify-slim-05-20260708`。
- 当前任务：`MP-JOB-VERIFY-PONYTAIL-SLIM-05`；小程序 job/application 三个 verify 文件重复断言瘦身。
- 盘点结果：`verify-miniapp-application-record-source.ts` 中 `openCreatedApplicationDetail` 裸函数名检查已被“create 成功后用 API-created applicationId 导航详情”覆盖，`detailSource /onLoad/` 裸检查已被详情加载/刷新链路检查覆盖；`verify-miniapp-job-api-source.ts` 与 `verify-miniapp-application-api-source.ts` 的四条硬边界不删。
- 本轮改动：不改 runtime，只删除上述 2 条重复断言；目标 3 文件统计 `269 -> 267`，净减 2 行。
- 边界：不改 API/shared-kernel/企业端/平台端；保留职位详情不展示未发布/下架、投递只在 canApply 后 create、create 失败释放 submitting 且不假成功、职位列表不依赖本地标准岗位 catalog。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783487311211` / `job-13`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 13:09:36 CST`。
