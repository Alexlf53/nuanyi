# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `a39cf3e8 merge: mp job list refresh pagination guard`。
- 当前分支：`test/mp-job-detail-visibility-contract-guard-20260708`。
- 当前任务：`MP-JOB-DETAIL-VISIBILITY-CONTRACT-GUARD-01`；小程序职位详情页可见性与安全文案 guard 收尾。
- 盘点结果：详情页通过 `loadJobDetailWithState(jobId)` 从 adapter 获取安全 runtime state；`mapMiniappJobDetailResponse()` 已要求 DTO `isPublished(dto)` 后才映射 view model，未发布/下架/404/网络失败不会直接渲染为详情成功态；页面可见文案不展示 raw API/DTO/mock/fallback/token/statusCode。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 增加 1 条 source guard，锁住 detail mapper 必须先过滤未发布/下架职位再给详情页 view model。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增 tab，不碰“我的”求职期望逻辑。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中普通严格全量因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`，启动本机 API 并提权后通过，测试职位 `小程序预览联调职位 1783482832179` / `job-7`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 11:55:15 CST`。
