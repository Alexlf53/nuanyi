# API CR 整改队列

本队列来自已合入 `main` 与当前未合入企业账号分支的 API CR。目标是先恢复认证、授权、数据真源的一致性，再处理路由覆盖、性能和结构问题。API-CR-02 至 05 统一参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`，不再另起一套 RBAC 模型。

## 执行规则

1. 小习每次只读取 `docs/tasks/api/current-task.json` 和其中 `files_hint` 指向的一个 `cr/` 任务文件。
2. 不读取本文件后续任务的正文，不提前调研下一项，不并行修改两个任务。
3. 一个任务必须完成运行时代码、目标验证、handoff、commit 和 clean，组长 CR/合并后才切换下一项。
4. 不以 typecheck、源码扫描或 fake repository 代替该任务要求的真实 Prisma/HTTP 验收。

## 队列

| 顺序 | 任务 | 优先级 | 前置 |
| --- | --- | --- | --- |
| 1 | `API-CR-01-AUTH-SOURCE-UNIFICATION` | P0 | 无 |
| 2 | `API-CR-02-ENTERPRISE-RUNTIME-ROLE-RESOLUTION` | P0 | 01、ADR-001 |
| 3 | `API-CR-03-ROUTE-GUARD-COVERAGE` | P0 | 02 |
| 4 | `API-CR-04-ENTERPRISE-RBAC-MIGRATION` | P0 | 需确认历史角色迁移语义 |
| 5 | `API-CR-05-ACCOUNT-RBAC-RUNTIME-E2E` | P0 | 01-04 |
| 6 | `API-CR-06-ADMIN-ENTITY-AGGREGATION-QUERY` | P1 | 无 |
| 7 | `API-CR-07-WORKBENCH-SUMMARY-AGGREGATION` | 占位，未定义 | 不可派工，尚无任务正文 |
| 8 | `API-CR-08-RESUME-LEAD-BOUNDARY-SPLIT` | P1 | 05 |
| 9 | `API-CR-09-PERSISTENCE-MODE-CENTRALIZATION` | P1 | 01, 04 |
| 10 | `API-CR-10-API-TEST-SUITE-SPLIT` | P1 | 01-05 |

## 当前项

> 说明：CR-07 目前只有队列表格名称，没有 `docs/tasks/api/cr/API-CR-07-*.md` 任务正文；在补齐目标、范围、验收和测试前，不得把它当作可执行任务派给 API。

仅执行 `API-CR-01-AUTH-SOURCE-UNIFICATION`。当前允许为低权限 403 合同补齐已有 Admin/HR roleCode 的最小解析，不等同于提前实施 CR-02。详细要求见 `cr/API-CR-01-auth-source-unification.md`。CR-01 合并后，下一项读取 ADR-001 和 `cr/API-CR-02-enterprise-runtime-role-resolution.md`。

## 已确认产品规则

- 企业新增员工的初始密码固定为 `123456`。
- API/session 暴露持久化 `mustChangePassword` 标记。
- 首次登录弹窗、是否强制修改、能否跳过和页面交互尚未确认；API 不得自行增加弹窗或业务接口拦截。
