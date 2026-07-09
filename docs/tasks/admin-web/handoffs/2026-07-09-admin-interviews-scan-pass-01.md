# 平台端 handoff：ADMIN-INTERVIEWS-SCAN-PASS-01

更新日期：2026-07-09

## 主题

`平台看面试安排更容易扫一眼`

## 改动范围

1. `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## 本轮改动

1. 列表把面试时间、方式、地点收成一组“面试安排”，先看时间，再看方式和地点。
2. 面试模块接入面板的弱提示口径收紧成更明确的“当前判断 / 状态口径 / 动作边界”。
3. 详情摘要前置“当前进展”和“面试安排”，让时间与地点先于材料摘要被看到。

## 未改范围

1. 不改 API、shared-kernel、权限、状态机或真实面试动作。
2. 不新增 guard，不把 readiness 页面壳误报为生产闭环。

## 验证

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果：待执行。

## 风险

1. 这是页面壳的扫读收口，不代表面试真实 API 已稳定。
2. 当前非现场验收包，本轮不强制重启 3003。
