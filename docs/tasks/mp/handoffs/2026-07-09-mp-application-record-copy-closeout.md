# 小程序 handoff：我的投递最新状态与时间提示收口

更新日期：2026-07-09

## 主题

`记录一眼看懂最新状态`

## 改动范围

1. `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
2. `apps/mp/src/components/records/RecordCard.vue`
3. `apps/mp/src/pages/applications/detail.vue`
4. `apps/mp/src/pages/records/index.vue`

## 本轮改动

1. `RecordCard` 把记录卡说明统一成先看当前进度和投递时间。
2. `ApplicationSummaryCard` 的时间口径收成“最新同步 … · 首次投递于 …”。
3. `records` 页的加载、失败、空态口径统一成“先更新最新进度和时间”，详情页的面试反馈提示同步对齐。

## 未改范围

1. 不改 API、shared-kernel、企业端、平台端。
2. 不新增状态机、tab、guard 或假成功态。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：以上命令通过；Sass legacy JS API warning 为既有非阻断。

## 风险

1. 本轮只收紧现有记录与详情文案层级，不改变数据来源。
2. 当前非现场验收包，本轮无需额外重建或重启。
