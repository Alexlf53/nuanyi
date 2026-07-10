- [2026-07-09 投递前校验回跳简历编辑闭环](./handoffs/2026-07-09-application-check-resume-return-closeout.md)
- [2026-07-09 在线简历分段保存体验收口](./handoffs/2026-07-09-resume-segment-save-closeout.md)
- [2026-07-09 投递前简历完整度与附件状态收口](./handoffs/2026-07-09-resume-readiness-apply-closeout.md)
- [2026-07-09 文件上传入口统一底座接入](./handoffs/2026-07-09-file-upload-foundation-seam.md)
- [2026-07-09 文件 metadata seam 收口](./handoffs/2026-07-09-file-metadata-seam-closeout.md)
- [2026-07-09 登录重置密码弹层收口](./handoffs/2026-07-09-auth-reset-password-modal-closeout.md)
- [2026-07-09 求职期望与住址主流程收口](./handoffs/2026-07-09-expectation-address-mainline-closeout.md)
- [2026-07-09 求职期望与住址真实 API 接线](./handoffs/2026-07-09-expectation-address-real-api-wiring.md)
- [2026-07-09 站内消息主链路 MVP](./handoffs/2026-07-09-station-messages-mvp.md)
- [2026-07-09 站内消息 API contract 对齐](./handoffs/2026-07-09-station-messages-api-contract-align.md)
- [2026-07-09 平台客服代录投递读回](./handoffs/2026-07-09-platform-override-application-readback.md)
- [2026-07-09 登录重置 API adapter 预接入](./handoffs/2026-07-09-auth-api-adapter-closeout.md)
- [2026-07-09 简历附件与投递校验体验收口](./handoffs/2026-07-09-resume-attachment-readiness-closeout.md)
- [2026-07-09 投递记录展示面试结果回流](./handoffs/2026-07-09-application-interview-result-rollup.md)
- [2026-07-09 面试中心确认闭环收口](./handoffs/2026-07-09-interview-center-confirmation-closeout.md)
- [2026-07-09 面试详情与消息端到端验收收口](./handoffs/2026-07-09-interview-detail-message-e2e-closeout.md)
- [2026-07-09 面试确认动作切真实 API 收口](./handoffs/2026-07-09-interview-action-real-api-closeout.md)
- [2026-07-09 面试确认真实动作主链路](./handoffs/2026-07-09-interview-action-main-flow.md)
- [2026-07-09 面试确认与 5-tab 展示收口](./handoffs/2026-07-09-interview-5tab-closeout.md)
- [2026-07-09 附件简历真实上传接入](./handoffs/2026-07-09-resume-attachment-upload.md)
- [2026-07-10 投递前置实名与残疾认证 precheck 闭环](./handoffs/2026-07-10-application-precheck-certification-closeout.md)
- [2026-07-10 投递前置认证 precheck 演示 smoke](./handoffs/2026-07-10-application-certification-e2e-smoke.md)
- [2026-07-10 投递成功读回记录与消息闭环](./handoffs/2026-07-10-application-create-readback.md)
# 小程序端开发交接

更新日期：2026-07-09

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。单包长正文统一写入 `docs/tasks/mp/handoffs/`，避免多人持续改同一热点文件。

历史归档：

1. `docs/tasks/mp/archive-task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/mp/current-snapshot.md`
4. 本文件
5. 需要追溯时再读历史归档或 `handoffs/`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小邓 |
| 线程 ID | `019f1ce4-f224-7732-8032-6c25adce874c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/44ee/MVP` |
| 主目录 | `apps/mp` |
| 当前主线 | 小程序简历编辑、投递、残疾证认证、职位列表/详情主流程收口 |
| 任务状态 | 已完成；本轮正文不回灌本文件 |

## 交接写法

1. 每轮任务新增一个 `docs/tasks/mp/handoffs/YYYY-MM-DD-<task>.md`。
2. `task-handoff.md` 只保留摘要和最近索引，不回写每包长正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写高频变化项。
4. 旧长正文统一留在历史归档或独立 handoff 文件，默认不再回改。

## 最近任务索引

1. [2026-07-09 在线简历完整编辑主链路](./handoffs/2026-07-09-resume-edit-main-flow.md)
2. `archive-task-handoff-history-before-slim-2026-07-08.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/mp/task-handoff.md`。
2. 完成前如有长正文，新增当轮 `docs/tasks/mp/handoffs/<date>-<task>.md`。
3. 不要再把整包正文直接追加进本文件。
4. 改运行时代码、路由、样式、adapter 或构建配置时，再按协议判断是否需要重启服务。
