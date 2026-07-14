# ENTERPRISE-CR-07 Page Boundary Split

## 改动

- 仅拆分企业 `/applications` 的详情 Drawer 边界：容器与详情展示统一由 `applications-management-board.config.tsx` 的 `renderApplicationsDetailDrawer` 负责。
- `applications-management-board.tsx` 保留查询、分页、详情加载、动作调用和错误态编排；继续通过 delivery adapter 与 action helper 调 API。
- 未复制权限、DTO、状态机或业务规则；未修改 API、shared-kernel 或其他页面。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-cr-07-page-boundary-split.mjs`：通过。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 本轮只拆详情 Drawer 一个边界，筛选、分页、动作和错误态行为保持原样。

## Git 状态

- 分支：`refactor/enterprise-cr-07-page-boundary-split-20260714`
- 功能与文档提交：本轮提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: applications management board/config, source guard, handoff
TEST: source guard, typecheck, build, diff check passed
NEXT: integration review
RISK: none identified
