# 小程序当前上下文快照

更新日期：2026-07-10

用途：小邓/小程序会话恢复时优先读本文件。这里只保留稳定事实；历史任务看 `handoffs/`。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小邓 |
| 线程 ID | `019f1ce4-f224-7732-8032-6c25adce874c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/44ee/MVP` |
| 当前范围 | `apps/mp` |
| 当前主线 | 投递记录、面试记录、站内消息、职位详情、简历、残疾证认证 |
| 当前派工 | `MP-E01-E02-APPLICATION-STATUS-MESSAGE-READBACK-01` |
| 预览目录 | `apps/mp/dist/build/mp-weixin` |

## 2. 硬规则

1. 只在小程序长期 cwd 内切新分支，不复用别的会话分支或 worktree。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/mp/task-handoff.md` 并新增当轮 handoff。
4. 未消费字段先写 handoff stop line，不默认补 guard。
5. 是否重建预览产物按 handoff 协议逐包判断。

## 3. 当前稳定口径

1. 小程序投递前置校验保持 D05 顺序：未实名、残疾证未通过、简历不完整、职位不可投递、重复投递。
2. API D06 已支持投递成功后读回投递记录和详情；记录列表/详情展示最新状态、来源、备注和时间线。
3. 消息面板只消费 `/api/v1/miniapp/messages`，不本地造消息。
4. 页面不展示平台线索内部状态，不把待分配/待跟进/跟进中/已完单给求职者看。
5. 残疾证认证当前主线是提交、状态同步、驳回重提；真实 OSS/material 生产化仍待后续。
6. 小程序用户可见文案不得出现 mock/fallback/seam/待接入/演示/准备态。

## 4. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/mp/current-snapshot.md`
4. `docs/tasks/mp/task-handoff.md`
5. 当前任务相关源码和最新 handoff
