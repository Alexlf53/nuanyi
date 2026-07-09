# 2026-07-09 admin-lead-interview-records-mainflow-01

## 主题
平台线索池-面试记录池主链路。

## 本轮改动
- 将平台面试模块接入到线索池二级菜单，新增入口 `/leads/interviews`，菜单名为“面试记录池”。
- 复用现有 `/interviews` runtime 和真实 admin interview API seam，不新造第二套面试页面。
- `/interviews` 旧路由保留为兼容入口，但从产品导航降级为非菜单项；展示口径统一跟随“面试记录池”。
- 状态分组继续走现有统一口径：待确认、待面试、通过、未通过、异常。

## 关键文件
- `apps/admin-web/src/app/leads/interviews/page.tsx`
- `apps/admin-web/src/features/admin-shell.tsx`
- `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`
- `apps/admin-web/src/features/admin-shell-breadcrumb.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## API 仍缺
- 当前平台改状态仍只覆盖跟进备注、通过、未通过；改到已拒绝/已取消/已超时若要平台直接操作，还需要 API 明确 admin action endpoint。
- 现有筛选仍以状态分组为主，日期等高级筛选等待 API / query seam 稳定后再接。
