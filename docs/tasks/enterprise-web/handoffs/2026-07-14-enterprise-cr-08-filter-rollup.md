# ENTERPRISE-CR-08 Filter Rollup

## 改动

- 新增 `enterprise-list-filter-adapter`，定义 applications/interviews 共同的 keyword/status/method 筛选 contract。
- applications 与 interviews 的搜索、重置和刷新查询统一经过该 adapter；各页面保留各自扩展字段、分页和 API adapter 调用。
- 未修改 API DTO、状态机、权限、错误语义或其他列表页面。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-cr-08-filter-rollup.mjs`：通过。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 本轮只统一 applications/interviews 一个列表族；职位、账号及其他页面未迁移。
- adapter 仅规范 keyword 清洗与默认值复制，不改变后端 DTO 或筛选语义。

## Git 状态

- 分支：`refactor/enterprise-cr-08-filter-rollup-20260714`
- 功能与文档提交：本轮提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: enterprise list filter adapter, applications/interviews boards, source guard, handoff
TEST: source guard, typecheck, build, diff check passed
NEXT: integration review
RISK: no API or business behavior changes
