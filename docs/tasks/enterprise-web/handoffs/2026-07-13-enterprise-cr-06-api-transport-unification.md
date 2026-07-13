# ENTERPRISE-CR-06 API Transport Unification

## 改动

- 在 enterprise session 目录新增聚焦 API transport，统一 API base URL 解析、JSON 请求和结构化非 2xx 错误。
- 仅候选人与工作台 API client 迁移到该 transport；保留候选人显式 mock 开关、两端既有 DTO 映射及页面错误消费。
- 未迁移职位、投递、面试、公司文件或 RBAC 客户端。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-api-transport-unification.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`
- `http://127.0.0.1:3016/dashboard` HTTP 200；`/candidates` 在本地开发服务 5 秒内未响应。

## 风险与未完成事项

- 候选人本地开发路由超时，未改路由、服务或候选人 API；集成环境需继续覆盖候选人与工作台非 2xx 错误态。
- 其他 API 客户端按 CR 范围保持未迁移。

## Git 状态

- 分支：`refactor/enterprise-api-transport-unification-20260713`
- 待提交：共享 transport、候选人与工作台 client、验收脚本和企业端 handoff。

STATUS: done
FILES: enterprise API transport, candidate/workbench API clients, verification and handoff files
TEST: transport boundary, typecheck, build, diff check, dashboard HTTP 200
NEXT: none
RISK: candidate local runtime smoke timed out; integration coverage remains
