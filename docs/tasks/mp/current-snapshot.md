# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `0ebbc751 merge: mp demo guard slim`。
- 当前分支：`refactor/mp-ponytail-job-cert-guard-slim-20260708`。
- 当前任务：`MP-PONYTAIL-JOB-CERT-GUARD-SLIM-02`；继续削小程序职位/认证/空态相关 verify/source guard 重复。
- 本轮改动：不改 runtime，只收缩 `verify-miniapp-demo-empty-state-source.ts`；删除已由 `verify-miniapp-job-api-source.ts` / `verify-miniapp-request-boundary.ts` / `verify-miniapp-accessibility-empty-state-source.ts` 覆盖的职位 API fallback、刷新/分页、求职期望入口重复断言，保留职位空态安全文案与认证精简页旧卡片/假成功 smoke。
- 净减少：重点 5 个 guard 文件总行数 `1166 -> 1121`，净减少 45 行；本轮未继续削认证大脚本的材料 provider/提交边界，避免削弱关键门禁。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO；不改小程序页面、adapter 或用户可见文案；职位页不按求职期望过滤，求职期望仍只在“我的”，认证不伪提交/认证成功。
- 验证结果：定向 `verify-miniapp-demo-empty-state-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783479175943` / `job-33`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 10:54:21 CST`。
