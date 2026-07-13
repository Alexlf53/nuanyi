# 平台端 CR 整改队列

本队列来自平台端已合入 `main` 的运行时代码 CR。先消除 API 失败伪造成功和客户端伪造身份，再收口动作权限与材料访问，最后处理未接 API 页面和测试结构债务。

## 执行规则

1. 小毛每次只读取 `docs/tasks/admin-web/current-task.json` 和其中 `files_hint` 指向的一个 `cr/` 任务文件。
2. 不读取本文件后续任务的正文，不提前调研下一项，不并行修改两个任务。
3. 一个任务必须完成运行时代码、目标验证、handoff、commit 和 clean，组长 CR/合并后才切换下一项。
4. 不允许以默认 mock、API 失败静默回退、源码扫描或纯 UI 交互代替真实 API 读回验收。

## 队列

| 顺序 | 任务 | 优先级 | 前置 |
| --- | --- | --- | --- |
| 1 | `ADMIN-CR-01-OFFICIAL-LEADS-API-TRUTH` | P0 | 无 |
| 2 | `ADMIN-CR-02-SESSION-TRUST-BOUNDARY` | P0 | API 平台 auth/session 真源任务 |
| 3 | `ADMIN-CR-03-ACTION-PERMISSION-FAIL-CLOSED` | P0 | 02、API 平台运行时权限校验 |
| 4 | `ADMIN-CR-04-MATERIAL-PROXY-AUTHORIZATION` | P0 | 02、API 材料访问运行时校验 |
| 5 | `ADMIN-CR-05-CONFIG-RUNTIME-TRUTH` | P1 | 平台系统配置 API 契约 |
| 6 | `ADMIN-CR-06-SOURCE-GUARD-RATIONALIZATION` | P1 | 无 |

## 当前项

`ADMIN-CR-01-OFFICIAL-LEADS-API-TRUTH` 已合入。`ADMIN-CR-02` 至 `ADMIN-CR-04` 等待 API 真源；当前独立执行 `ADMIN-CR-06-SOURCE-GUARD-RATIONALIZATION` 的单文件切片。详细要求见 `cr/ADMIN-CR-06-source-guard-rationalization.md`。

## 已确认边界

- 平台端读写成功只能来自真实 API 返回与后续读回，不能用本地 mock 补齐。
- 平台登录 token、身份与权限的真源必须由 API session 决定；不能把 localStorage/header 当作可信授权来源。
- 系统配置当前没有正式 API 契约；在契约落地前不得把静态配置页声明为真实功能。
