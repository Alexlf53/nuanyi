# MP-E07-ME-OVERVIEW-TODO-SUMMARY-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 新增“我的”待办摘要聚合：
   - 投递进度来自现有 records adapter。
   - 面试安排来自 records 中的 interview 分组。
   - 站内消息来自现有 messages adapter。
   - 认证状态来自现有 profile/certification adapter。
   - 简历完整度来自现有 resume adapter。
2. 新增 `ProfileTodoSummary` 组件，在“我的”普通模式和大字模式都展示待办摘要。
3. 摘要项支持直接跳转到投递记录、面试记录、消息中心、认证页和简历页。
4. API 未提供独立 overview endpoint 时，本轮不造本地成功数据，只复用现有真实 adapter 聚合；部分 adapter 同步失败时展示可刷新提示。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 最新 main 基线缺少 `docs/tasks/mp/current-task.json`，本轮按派工消息中的 `MP-E07-ME-OVERVIEW-TODO-SUMMARY-01` 执行。
2. API 目前没有独立 `/miniapp/overview` 聚合接口；本轮通过现有 adapter 并行聚合，后续若 API 提供 overview，可把 `me-overview-adapter` 切到单接口。
3. 小程序不生成投递、面试、消息或认证状态；摘要只展示现有 adapter 读回结果。
4. 本轮只改小程序，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序 profile 页面、组件和 adapter runtime 改动，已执行小程序 typecheck/build。
2. 未启动 dev server；继续沿现有小程序预览链路验收。
