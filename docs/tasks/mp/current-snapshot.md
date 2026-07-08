# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `b399ad4f merge: admin audit guard slim`。
- 当前分支：`refactor/mp-ponytail-demo-guard-slim-20260708`。
- 当前任务：`MP-PONYTAIL-DEMO-GUARD-SLIM-01`；pony tail full 模式瘦身小程序 demo/认证相关 source guard，只删重复断言，不改运行时 UI。
- Guard 覆盖：保留职位空态不回退 mock/fallback、API 失败不转换普通空态、refresh/loadMore 失败可见且保留竞态保护、职位 tab 不出现求职期望入口、“我的”仍保留求职期望入口、残疾人认证精简表单旧卡片不回流、不伪造提交/认证成功。
- 净减少：重点 4 个 guard 文件从 878 行降到 843 行，净减少 35 行；主要删除 `verify-miniapp-demo-empty-state-source.ts` 中已由 job API/accessibility/certification guard 覆盖的重复读取与断言，并删除认证 guard 中 2 条完全重复/被宽断言覆盖的检查。
- 行为边界：本轮不改运行时页面、不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不接真实上传/提交，不伪造提交成功或职位数据。
- 验证结果：定向 `verify-miniapp-demo-empty-state-source.ts`、`verify-miniapp-disability-cert-entry-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783476322645` / `job-29`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 10:06:27 CST`。
