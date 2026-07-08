# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `ad0e1d72 merge: mp disability upload readiness seam`，并包含 `cba9caf7 merge: enterprise standard job catalog publish entry`。
- 当前分支：`test/mp-job-list-standard-catalog-visibility-guard-20260708`。
- 当前任务：`MP-JOB-LIST-STANDARD-CATALOG-VISIBILITY-GUARD-01`；小程序职位列表标准岗位 catalog 可见性边界 guard。
- 盘点结果：小程序职位列表/详情仍通过 `miniapp-job-api.ts` 读取公开 jobs API，经 `miniapp-job-mapper.ts` 映射，列表 adapter 只做 `publishedAt desc`、同时间 `companyId desc` 的排序兜底；未发现求职期望或企业端标准岗位 catalog 参与职位可见性过滤。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 增加 1 条 source guard，禁止小程序职位流引入 `standardJob/jobCatalog/标准岗位/jobCode` 等本地 catalog 枚举或白名单来隐藏公开职位。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增职位过滤逻辑；求职期望仍只保留在“我的”相关页面/入口，不回职位 tab。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中首次严格全量因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`，提权后通过，测试职位 `小程序预览联调职位 1783481211783` / `job-5`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 11:27:21 CST`。
