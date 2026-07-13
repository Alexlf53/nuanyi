# ENTERPRISE-PERF Job List Pagination Readback

## 改动

- 职位列表保留 API `total`、`page`、`pageSize`，mock 读取按同一分页契约切片。
- 表格以 API 总数分页；翻页、刷新和操作后读回保持当前筛选。
- 空页与失败状态继续复用现有明确反馈和重新加载入口。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-job-pagination-readback.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `curl -I http://127.0.0.1:3003/jobs`
- `git diff --check`

## 服务

- 企业端已尝试启动于 `http://127.0.0.1:3003`；本轮 `/jobs` 探活未返回 HTTP 状态，未计入通过验证。

## 风险

- publish tab 的聚合计数仍基于当前页，待 API 返回聚合统计后统一为全量统计。

STATUS: done
FILES: enterprise job list contract, API mapper/client, adapter, board, pagination verification and handoff files
TEST: source boundary, typecheck, build, jobs HTTP check, diff check
NEXT: none
RISK: tab aggregate totals remain page-local
