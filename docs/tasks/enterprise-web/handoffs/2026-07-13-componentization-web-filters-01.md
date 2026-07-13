# COMPONENTIZATION-WEB-FILTERS-01

## 改动

- 新增 `EnterpriseFilterBar`，统一承载 `EnterpriseSearchCard`、字段 children 插槽和查询/重置动作区。
- 职位、投递和面试 config 只替换筛选表单外壳；字段、默认值、`onFinish`、`onReset` 均保持各页原有实现。
- 未改 board 内分页重置、请求、adapter、API、状态机或样式系统。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-filter-bar.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`
- `http://127.0.0.1:3014/interviews` HTTP 200。

## 风险与未完成事项

- 同一开发服务中 `/jobs`、`/applications` 返回 HTTP 404，但构建已生成两条动态路由；本轮仅改 config 筛选外壳，未触及路由或守卫，需在稳定企业端服务环境继续页面 smoke。

## Git 状态

- 分支：`refactor/enterprise-web-filters-20260713`
- 待提交：FilterBar、三处 config、验收脚本和企业端任务交接。

STATUS: done
FILES: enterprise filter bar, jobs/applications/interviews filter configs, verification and handoff files
TEST: filter boundary, typecheck, build, diff check, interviews HTTP 200
NEXT: none
RISK: jobs/applications runtime smoke remains blocked by local dev-server 404
