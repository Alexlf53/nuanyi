# ENTERPRISE-PERF Application Pagination Readback

## 改动

- 投递 API 响应消费 `items/pagination.totalItems/page/pageSize`，mock 路径按相同分页契约切片。
- 表格总数、当前页、翻页和筛选保持均由列表结果驱动；动作刷新与空页重试复用已提交查询。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-application-pagination-readback.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`

## 风险

- 未启动额外页面服务；本轮构建验证通过，真实 API smoke 由集成环境继续覆盖。

STATUS: done
FILES: delivery contract, API client, mock, applications board, pagination verification and handoff files
TEST: source boundary, typecheck, build, diff check
NEXT: none
RISK: real API smoke remains integration coverage
