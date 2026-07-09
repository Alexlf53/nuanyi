# 平台端 handoff：ADMIN-RISK-SCAN-PASS-01

更新日期：2026-07-09

## 主题

`平台看风险页更容易扫一眼`

## 改动范围

1. `apps/admin-web/src/features/platform-pages/risk/risk-page.tsx`

## 本轮改动

1. 列表把 `风险对象 / 场景`、`触发原因 / 说明`、`处理组 / 负责人` 收成更清楚的主次信息。
2. 工具栏与筛选口径统一成“导出当前结果”“筛选结果”“查询”。
3. 空态和右侧提醒文案收紧成“当前筛选下暂无真实风险事件”“当前页面仍为风控展示壳”的理解口径。

## 未改范围

1. 不改 API、shared-kernel、权限、状态机或真实风控结论。
2. 不新增 guard，不把展示壳误报为生产闭环。

## 验证

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果：待执行。

## 风险

1. 这是风控展示壳的扫读收口，不代表真实风险复核能力。
2. 当前非现场验收包，本轮不强制重启 3003。
