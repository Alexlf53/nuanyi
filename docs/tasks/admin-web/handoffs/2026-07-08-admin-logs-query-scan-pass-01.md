# 平台端 handoff：ADMIN-LOGS-QUERY-SCAN-PASS-01

更新日期：2026-07-08

## 主题

`查询结果更好理解`

## 改动范围

1. `apps/admin-web/src/features/platform-pages/settings/logs-page.tsx`

## 本轮改动

1. 列表把 `actor + module` 收成“操作者 / 模块”，把 `action + target` 收成“操作 / 对象”。
2. 工具栏与筛选口径统一成“导出当前结果”“重新拉取”“按操作者、操作或对象筛选”。
3. 列表上方补充当前展示说明，空态改成“调整筛选后重试”的理解口径。

## 未改范围

1. 不改 API、shared-kernel、权限、状态机或真实审计查询能力。
2. 不新增 guard，不把展示壳误报为生产闭环。

## 验证

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果：以上命令通过。

## 风险

1. 本轮只收紧展示和文案，不代表真实日志检索、导出或 RBAC ready。
2. 当前非现场验收包，本轮不强制额外重启 3003。
