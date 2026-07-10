# 企业端开发交接

更新日期：2026-07-08

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。历史长流水已归档，避免多人反复改同一段导致 merge 冲突。

历史归档：

1. `docs/tasks/enterprise-web/archive/task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. 本文件
5. 需要追溯时再读 `docs/tasks/enterprise-web/archive/task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 主目录 | `apps/enterprise-web` |
| 当前主线 | application resume snapshot readback |
| 当前任务 | ENTERPRISE-D07-APPLICATION-RESUME-SNAPSHOT-READBACK-01 |
| 任务状态 | 已完成；企业申请列表与详情已按 shared/API 契约读取投递简历摘要和快照 |
| 上一任务 | application override readback e2e smoke 已完成 |

## 交接写法

1. 新任务完成后，不再把完整正文直接堆进本文件。
2. 每轮只做两件事：
   - 只在 `docs/tasks/enterprise-web/current-snapshot.md` 保留稳定恢复事实，不写“本轮待集成提交 / 当前任务细节 / 临时验收状态”这类高频变化项。
   - 新增一个独立任务文件到 `docs/tasks/enterprise-web/handoffs/`。
3. 本文件只在顶部插入最新一条索引，不回写历史正文。
4. 如果只是文档/验证小修，也照样新增独立任务文件，不再改旧任务正文。

## 最近任务索引

1. `2026-07-10-enterprise-d07-application-resume-snapshot-readback-closeout.md`
2. `2026-07-10-enterprise-application-override-readback-e2e-smoke-closeout.md`
3. `2026-07-09-enterprise-platform-override-readback-closeout.md`
4. `2026-07-09-enterprise-platform-override-readback-mvp-closeout.md`
5. `2026-07-09-enterprise-notification-center-mvp-closeout.md`
6. `2026-07-09-enterprise-application-interview-result-polish-closeout.md`
7. `2026-07-09-enterprise-rbac-real-api-mainline-closeout.md`
8. `2026-07-09-enterprise-company-profile-maintenance-real-api-closeout.md`
9. `2026-07-09-enterprise-login-reset-modal-closeout.md`
10. `2026-07-09-enterprise-company-file-upload-seam-closeout.md`
11. `2026-07-09-enterprise-auth-rbac-client-seam-closeout.md`
12. `2026-07-09-enterprise-rbac-mainline-closeout.md`
13. `2026-07-09-enterprise-applications-interview-result-closeout.md`
14. `2026-07-09-enterprise-interview-detail-copy-closeout.md`
15. `2026-07-09-enterprise-interview-readback-closeout.md`
16. `2026-07-09-enterprise-interview-mainline-closeout.md`
17. `2026-07-09-enterprise-jobs-review-return-closeout.md`
18. `2026-07-09-enterprise-applications-interviews-mainline-closeout.md`
19. `2026-07-09-enterprise-candidate-api-seam-closeout.md`
20. `2026-07-09-enterprise-candidate-search-entry-closeout.md`
21. `2026-07-09-enterprise-interview-real-readback-closeout.md`
22. `2026-07-09-enterprise-interview-result-api-mainline-closeout.md`
23. `2026-07-09-enterprise-interview-mainline-runtime-closeout.md`
24. `2026-07-09-enterprise-interviews-status-display-closeout.md`
25. `2026-07-09-enterprise-dashboard-workbench-closeout.md`
26. `2026-07-09-enterprise-applications-invite-mainline-closeout.md`
27. `2026-07-09-enterprise-interviews-followup-mainline-closeout.md`
28. `2026-07-09-enterprise-applications-mainline-closeout.md`
29. `2026-07-09-enterprise-jobs-new-feedback-pass.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/enterprise-web/current-snapshot.md`。
2. 完成前必须新增当轮 `docs/tasks/enterprise-web/handoffs/<date>-<task>.md`。
3. 不要再编辑历史归档文件，除非组长明确要求补历史。
4. 改运行时代码、路由、样式、adapter、构建配置或代理配置时，再按协议判断是否需要重启服务；不要把现存 200 探活包装成“已重启”。
5. final UX debt register 仍要求这些索引 token 出现在本文件：`ENTERPRISE-FINAL-UX-CR-01`、`ENTERPRISE-COMPONENTIZATION-DEBT-REGISTER-01`、`ENTERPRISE-SERVICE-SMOKE-FINAL-03`、`SearchCard`、`TabCount`、`ActionRow`、`ReviewDrawer`、`AddressPicker`、`SalaryRange`、`jobs-management-board.config.tsx`、`applications-management-board.config.tsx`、`job-management-adapter.ts`、`interviews-management-board.tsx`。
6. final health gate 仍要求这些索引 token 出现在本文件：`ENTERPRISE-FINAL-HEALTH-GATE-01`、`ENTERPRISE-SERVICE-SMOKE-FINAL-04`、`ENTERPRISE-NEXT-SPLIT-PLAN-01`、`ApplicationActionRow`、`InterviewStatusPanel`。
7. search-card adoption guard 仍要求这些索引 token 出现在本文件：`ENTERPRISE-SEARCH-CARD-COMPONENT-01`、`ENTERPRISE-SEARCH-CARD-ADOPTION-GUARD-01`、`ENTERPRISE-SEARCH-CARD-HANDOFF-01`、`EnterpriseSearchCard`、`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles`、`/company`、`ApplicationActionRow`、`AddressPicker`、`SalaryRange`。
