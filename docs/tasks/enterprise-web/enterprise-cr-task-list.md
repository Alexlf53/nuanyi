# 企业端 CR 整改队列

本队列来自企业端已合入 `main` 的运行时代码 CR。先消除 mock、cookie 和静态权限造成的假真源，再接入持久化账号与角色能力，最后处理传输层和页面结构债务。

## 执行规则

1. 小蒋每次只读取 `docs/tasks/enterprise-web/current-task.json` 和其中 `files_hint` 指向的一个 `cr/` 任务文件。
2. 不读取本文件后续任务的正文，不提前调研下一项，不并行修改两个任务。
3. 一个任务必须完成运行时代码、目标验证、handoff、commit 和 clean，组长 CR/合并后才切换下一项。
4. 不允许以默认 mock、API 失败静默回退、源码扫描或纯 UI 交互代替真实 API 读回验收。

## 队列

| 顺序 | 任务 | 优先级 | 前置 |
| --- | --- | --- | --- |
| 1 | `ENTERPRISE-CR-01-CANDIDATE-API-TRUTH` | P0 | 无 |
| 2 | `ENTERPRISE-CR-02-SESSION-TRUST-BOUNDARY` | P0 | API-CR-01、API-CR-02 |
| 3 | `ENTERPRISE-CR-03-PERSISTED-PERMISSION-CONSUMPTION` | P0 | API-CR-02 |
| 4 | `ENTERPRISE-CR-04-ACCOUNT-RUNTIME-CRUD` | P0 | API-CR-01 至 05 |
| 5 | `ENTERPRISE-CR-05-AUTH-FLAG-PASSTHROUGH` | P1 | API-CR-01 |
| 6 | `ENTERPRISE-CR-06-API-TRANSPORT-UNIFICATION` | P1 | 无 |
| 7 | `ENTERPRISE-CR-07-PAGE-BOUNDARY-SPLIT` | P1 | 无 |
| 8 | `ENTERPRISE-CR-08-FILTER-ROLLUP` | P1 | 01、04 |

## 当前项

`ENTERPRISE-CR-01-CANDIDATE-API-TRUTH` 已合入。`ENTERPRISE-CR-02` 至 `ENTERPRISE-CR-05` 仍等待 API 真源；当前独立执行 `ENTERPRISE-CR-06-API-TRANSPORT-UNIFICATION` 的候选人/工作台小切片。详细要求见 `cr/ENTERPRISE-CR-06-api-transport-unification.md`。

## 已确认产品规则

- 企业新增员工的初始密码固定为 `123456`。
- API/session 暴露持久化 `mustChangePassword` 标记。
- 首次登录弹窗、是否强制修改、能否跳过和页面交互尚未确认；企业端只可在后续任务保留字段，不能自行增加弹窗或业务拦截。
