# 小程序端 CR 整改队列

本队列来自小程序端已合入 `main` 的运行时代码 CR。先消除投递记录的 fixture 回填，再修复 session 真源、个人资料真源和生产调试入口，最后处理状态语义与页面结构债务。

## 执行规则

1. 小邓每次只读取 `docs/tasks/mp/current-task.json` 和其中 `files_hint` 指向的一个 `cr/` 任务文件。
2. 不读取本文件后续任务的正文，不提前调研下一项，不并行修改两个任务。
3. 一个任务必须完成运行时代码、目标验证、handoff、commit 和 clean，组长 CR/合并后才切换下一项。
4. 不允许以 fixture、API 失败静默回退、源码扫描或纯页面演示代替真实 API 读回验收。

## 队列

| 顺序 | 任务 | 优先级 | 前置 |
| --- | --- | --- | --- |
| 1 | `MP-CR-01-APPLICATION-RECORD-API-TRUTH` | P0 | 无 |
| 2 | `MP-CR-02-SESSION-TRUST-BOUNDARY` | P0 | API 小程序 auth/session 真源任务 |
| 3 | `MP-CR-03-PROFILE-RUNTIME-TRUTH` | P0 | API 小程序用户概览契约、02 |
| 4 | `MP-CR-04-RUNTIME-DEBUG-PRODUCTION-ISOLATION` | P0 | 无 |
| 5 | `MP-CR-05-MESSAGE-SOURCE-SEMANTICS` | P1 | 无 |
| 6 | `MP-CR-06-PAGE-BOUNDARY-SPLIT` | P1 | 01、03 |

## 当前项

`MP-CR-01-APPLICATION-RECORD-API-TRUTH` 已合入。`MP-CR-02`、`MP-CR-03` 仍等待 API 真源；当前独立执行 `MP-CR-04-RUNTIME-DEBUG-PRODUCTION-ISOLATION`。详细要求见 `cr/MP-CR-04-runtime-debug-production-isolation.md`。

## 已确认边界

- 小程序投递、面试、消息、简历和认证的身份必须由 API token/session 决定，不能信任本地 `userId` header。
- API 无法读取时，不能向求职者展示 fixture 投递、面试或个人资料作为真实数据。
- 开发运行态调试只能存在于明确的开发构建，不能由生产 URL 参数启用。
