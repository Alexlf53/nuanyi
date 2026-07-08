# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `a0073cbf docs(lead): record api admin merge and demo reset`，包含 `a5dfdabf merge: mp my job expectation entry guard`。
- 当前分支：`test/mp-demo-job-certification-empty-state-guard-20260707`。
- 当前任务：`MP-DEMO-JOB-CERTIFICATION-EMPTY-STATE-GUARD-01`；演示复盘 guard 小包，只补 `verify-miniapp-demo-empty-state-source.ts` 和交接文档，锁住职位空态/失败态、求职期望入口位置、残疾人认证精简表单不回退。
- Guard 覆盖：职位列表空态必须是安全中文，不出现 raw null/undefined、不回退 mock/fallback 职位；刷新失败走 error runtime，loadMore 失败保留旧列表并显示安全重试；职位 tab 不出现求职期望 tab/入口；“我的”常用功能仍保留求职期望入口；残疾人认证页只保留标题/状态、正反面上传、姓名/证件号、提交审核，不回流认证进度/后续能力/待上传材料/暂不能提交资料/账号资质。
- 行为边界：本轮不改运行时页面、不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不接真实上传/提交，不伪造提交成功或职位数据。
- 验证结果：定向 `verify-miniapp-demo-empty-state-source.ts`、相邻 `verify-miniapp-job-api-source.ts` / `verify-miniapp-accessibility-empty-state-source.ts` / `verify-miniapp-disability-cert-entry-source.ts` / `verify-miniapp-request-boundary.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 在 API 3001 health 200 后通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783474112364` / `job-3`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 09:29:20 CST`。
