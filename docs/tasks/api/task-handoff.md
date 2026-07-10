# API 侧开发交接

更新日期：2026-07-09

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。单包长正文统一写入 `docs/tasks/api/handoffs/`，避免多人持续改同一热点文件。

历史归档：

1. `docs/tasks/api/archive-task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. 本文件
5. 需要追溯时再读历史归档或 `handoffs/`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 主目录 | `apps/api` |
| 当前主线 | enterprise jobs boundary closeout + miniapp application records read mainline |
| 任务状态 | 已完成；详见最近 handoff 索引 |

## 交接写法

1. 每轮任务新增一个 `docs/tasks/api/handoffs/YYYY-MM-DD-<task>.md`。
2. `current-snapshot.md` 只保留稳定恢复信息，不写“当前任务细节/待合并提交/临时验收状态”。
3. 本文件只更新摘要和最近索引，不回写旧任务长正文。
4. 旧长正文统一留在历史归档或独立 handoff 文件，默认不再回改。

## 最近任务索引

1. `handoffs/2026-07-10-api-d06-application-create-uow-mainline-01.md`
1. `handoffs/2026-07-10-b04-miniapp-application-precheck-auth-closeout.md`
1. `handoffs/2026-07-09-api-platform-override-application-status-mainline-01.md`
1. `handoffs/2026-07-09-api-mp-station-messages-mvp-01.md`
1. `handoffs/2026-07-09-api-candidate-application-records-polish-01.md`
1. `handoffs/2026-07-09-api-c03-c04-expectation-address-mainline-01.md`
1. `handoffs/2026-07-09-api-a05-a06-c05-mainline-01.md`
1. `handoffs/2026-07-09-api-a04-file-metadata-endpoints-closeout-01.md`
1. `handoffs/2026-07-09-api-file-metadata-foundation-a04.md`
1. `handoffs/2026-07-09-api-file-foundation-mainline.md`
1. `handoffs/2026-07-09-api-minimal-auth-mainline.md`
1. `handoffs/2026-07-09-api-interview-result-application-readback.md`
1. `handoffs/2026-07-09-api-interview-admin-set-status-closeout.md`
1. `handoffs/2026-07-09-api-interview-mainline-contract-closeout.md`
1. `handoffs/2026-07-09-api-application-interview-mainline-smoke.md`
1. `handoffs/2026-07-09-api-enterprise-candidates-read-seam.md`
1. `handoffs/2026-07-09-api-admin-interview-runtime-smoke-error-shape.md`
1. `handoffs/2026-07-09-api-admin-interview-aggregation-seam.md`
1. `handoffs/2026-07-09-api-interview-e2e-smoke-closeout.md`
1. `handoffs/2026-07-09-api-interview-mainline-closeout.md`
1. `handoffs/2026-07-09-enterprise-jobs-boundary-closeout.md`
2. `handoffs/2026-07-09-application-records-read-mainline.md`
3. `handoffs/2026-07-09-marketing-contact-leads-mainline.md`
4. `handoffs/2026-07-09-resume-attachment-upload-download-mainline.md`
5. `archive-task-handoff-history-before-slim-2026-07-08.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/api/task-handoff.md`。
2. 完成前必须新增当轮 `docs/tasks/api/handoffs/<date>-<task>.md`。
3. 不要再把整包正文直接追加进本文件。
4. 改 API runtime、DTO、mapper、controller、domain 或配置后，再按协议判断是否需要重启服务。
