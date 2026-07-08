# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `a39cf3e8 merge: mp job list refresh pagination guard`。
- 当前分支：`refactor/mp-ponytail-job-application-guard-slim-20260708`。
- 当前任务：`MP-PONYTAIL-JOB-APPLICATION-GUARD-SLIM-03`；小程序 job/application verify 重复 guard 瘦身。
- 盘点结果：application API source guard 与 application record/request/accessibility guard 存在重复页面断言；页面不直连 `uni.request`、不暴露平台线索池状态已由更宽的页面/记录 guard 覆盖。
- 本轮改动：不改 runtime，只删除 `verify-miniapp-application-api-source.ts` 中 2 个页面源码读取和 3 个重复页面断言，保留 precheck/create API seam 与 mapper 核心检查；`verify-miniapp-*` 重点 5 文件行数 `745 -> 740`，净减 5 行。
- 边界：不改 API/shared-kernel/企业端/平台端，不削弱职位/投递关键边界；详情不假投递、投递成功仍由 API create 结果驱动。
- 验证结果：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-coverage-source.ts`、`verify-miniapp-application-record-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783483567081` / `job-9`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 12:07:10 CST`。
