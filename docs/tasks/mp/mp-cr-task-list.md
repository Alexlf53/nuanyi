# 小程序端 CR 整改队列

本队列来自小程序端已合入 `main` 的运行时代码 CR。先消除 fixture 和生产调试入口，再消费 API RBAC 重构后的 token/session 与本人数据范围，最后处理消息语义和页面结构债务。

## 执行规则

1. 小邓每次只读取 `docs/tasks/mp/current-task.json` 和其中 `files_hint` 指向的一个 `cr/` 任务文件。
2. 不读取本文件后续任务的正文，不提前调研下一项，不并行修改两个任务。
3. 一个任务必须完成运行时代码、目标验证、handoff、commit 和 clean，组长 CR/合并后才切换下一项。
4. 不允许以 fixture、API 失败静默回退、源码扫描或纯页面演示代替真实 API 读回验收。

## 队列

| 顺序 | 任务 | 优先级 | 前置 |
| --- | --- | --- | --- |
| 1 | `MP-CR-01-APPLICATION-RECORD-API-TRUTH` | P0 | 无 |
| 2 | `MP-CR-04-RUNTIME-DEBUG-PRODUCTION-ISOLATION` | P0 | 无 |
| 3 | `MP-CR-02-SESSION-TRUST-BOUNDARY` | P0 | API-CR-01 至 03、ADR-001 |
| 4 | `MP-CR-03-PROFILE-RUNTIME-TRUTH` | P0 | 02、API 用户概览契约 |
| 5 | `MP-CR-05-MESSAGE-SOURCE-SEMANTICS` | P1 | 无 |
| 6 | `MP-CR-06-PAGE-BOUNDARY-SPLIT` | P1 | 01、03 |

## 当前项

`MP-CR-01-APPLICATION-RECORD-API-TRUTH` 已合入。当前执行独立的 `MP-CR-04-RUNTIME-DEBUG-PRODUCTION-ISOLATION`；API RBAC 真源完成后再执行 `MP-CR-02`、`MP-CR-03`。详细要求见 `cr/MP-CR-04-runtime-debug-production-isolation.md`。

## 已确认边界

- 小程序投递、面试、消息、简历和认证的身份必须由 API token/session 决定，不能信任本地 `userId` header。
- API 无法读取时，不能向求职者展示 fixture 投递、面试或个人资料作为真实数据。
- 开发运行态调试只能存在于明确的开发构建，不能由生产 URL 参数启用。
- `MP-CR-02` 只消费 API token/session 和 requestContext，不在小程序本地解析角色或权限；模型参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`。
