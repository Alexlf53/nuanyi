# ENTERPRISE-PERF-INTERVIEW-PAGINATION-READBACK-01

## 改动

- 面试 API client 传递 `page/pageSize/status/method/keyword`，直接映射服务端 `items/pagination`。
- 移除 API 返回当前页后的本地 `matchesInterviewQuery` 过滤；adapter 与 board 统一消费分页结果。
- 面试列表分页控件直接使用服务端 `page/pageSize/total`，翻页保留已提交筛选条件；错误态、清空和详情动作保持原语义。
- 未修改 API、DTO、权限或业务状态机；mock 源仅保留显式 mock 运行路径。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-perf-interview-pagination-readback.mjs`：通过。
- 显式 PostgreSQL API `GET /api/v1/enterprise/interviews?page=1&pageSize=1&method=video&keyword=demo`：HTTP 200，返回 `items` 与 `pagination`。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 当前数据库筛选结果为空，已验证服务端分页响应形状与参数透传；非空跨页数据需集成数据环境补充。

## Git 状态

- 分支：`feat/enterprise-perf-interview-pagination-readback-20260714`
- 功能与文档提交：本轮提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: interview contract/API client/adapter/board, source guard, handoff
TEST: source guard, real API pagination readback, typecheck, build, diff check passed
NEXT: integration dataset cross-page smoke
RISK: local filtered dataset empty; no API or DTO changes
