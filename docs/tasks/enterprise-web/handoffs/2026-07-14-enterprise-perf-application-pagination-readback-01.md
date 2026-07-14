# ENTERPRISE-PERF-APPLICATION-PAGINATION-READBACK-01

## 改动

- 核对并保留企业投递 API `page/pageSize` 请求参数及 `items/pagination` 响应映射。
- 页面直接消费 adapter 返回的 `items/page/pageSize/total`，分页切换继续回传当前筛选条件与目标 page。
- 未发现页面或 API adapter 的本地全量切页/slice 缺口；未修改运行时代码、API、DTO 或状态机。
- 新增分页 readback source guard。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-application-pagination-readback.mjs`：通过。
- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp PORT=4314 pnpm --filter @nuanyi/api start:dev`：API 启动成功。
- `GET http://127.0.0.1:4314/api/v1/enterprise/applications?page=1&pageSize=1`：HTTP 200，真实返回 `items` 与 `pagination`。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 当前数据库企业范围无投递记录，因此真实分页响应验证确认了契约与空结果形状；跨页非空数据需集成数据环境补充。
- 既有 mock adapter 的本地分页仅用于显式 mock 源，不参与 API 成功判断。

## Git 状态

- 分支：`feat/enterprise-perf-application-pagination-readback-20260714`
- 功能与文档提交：本轮提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: application pagination source guard and handoff; runtime already consumed API pagination
TEST: source guard, real API pagination response, typecheck, build, diff check passed
NEXT: integration dataset cross-page smoke
RISK: local database returned empty items, so non-empty cross-page behavior remains integration coverage
