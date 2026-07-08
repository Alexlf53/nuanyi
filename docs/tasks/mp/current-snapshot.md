# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `c333723e merge: api miniapp public jobs query boundaries`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`我的` 页面做一轮模块级收口。
- 盘点结果：这轮主题定为“先讲清求职准备度，再引导补资料”。现有“我的”页已经有稳定的完整度、认证入口和投递记录入口，但对“先看什么、先补什么”说得还不够顺。
- 本轮改动：围绕“求职状态理解 + 资料完成度提示 + 弱提示口径”做 3 个相关小改动：准备度卡片改名并补摘要、大字模式同步准备度提示与投递记录说明、页面级轻提示统一阅读顺序；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；不新增 tab、不扩状态机、不堆 guard、不假成功，不碰职位详情和我的投递主链路。
- 验证结果：待执行 `pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check`；本轮为非马上验收场景，除非构建失败，不计划额外重启服务。
