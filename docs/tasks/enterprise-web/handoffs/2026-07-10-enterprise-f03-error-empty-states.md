# ENTERPRISE-F03-ERROR-EMPTY-STATES-01

日期：2026-07-10

## 任务

企业端核心页面统一加载、空态和错误态，覆盖 `/dashboard`、`/applications`、`/interviews`、`/jobs` 主流程。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-shell/dashboard-summary-cards.tsx`
  - 工作台加载中显示稳定骨架卡片，不在 API 未返回前隐藏整块内容。
  - 工作台无数据时给发布职位、查看收到简历入口；错误态保留重新加载入口。
- `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx`
  - 收到简历空列表区分“无投递”和“筛选无结果”。
  - 无投递时引导去发布职位；错误态保留重新加载，不伪造简历数据。
- `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
  - 面试列表 API 失败时隐藏统计卡片和日程/动态，避免展示空统计误导。
  - 右侧状态改为自然错误态，并提供重新加载入口。
- `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
  - 无面试记录时引导从收到的简历发起邀约。
- `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.config.tsx`
  - 无职位时引导发布第一个职位；错误态保留重新加载。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/dashboard`：HTTP 200。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/jobs`：HTTP 200。

## 风险 / 未完成

- 本轮不改 API adapter 和状态机；错误态只基于已有 list/detail error 分支展示。
- `/dashboard` loading 骨架不展示真实计数，真实统计仍以 API 返回为准。
