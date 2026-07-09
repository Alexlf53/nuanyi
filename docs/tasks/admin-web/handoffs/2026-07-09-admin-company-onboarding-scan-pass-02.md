# 平台端 handoff：ADMIN-COMPANY-ONBOARDING-SCAN-PASS-02

更新日期：2026-07-09

## 主题

`平台看企业审核列表更容易扫一眼`

## 改动范围

1. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`

## 本轮改动

1. 列表上方补了当前结果与待审核数量摘要，先看总体判断。
2. 列表空态和失败态口径收紧成“当前筛选下暂无”“可重新拉取后再看”。
3. 继续保留现有审核表格和日志 drawer seam，不扩状态、权限或 guard。

## 未改范围

1. 不改 API、shared-kernel、权限、状态机或审核动作逻辑。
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

1. 这是企业审核列表展示壳的扫读收口，不代表真实审核生产闭环。
2. 当前非现场验收包，本轮不强制重启 3003。
