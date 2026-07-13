# API 当前上下文快照

更新日期：2026-07-13

用途：小习/API 会话恢复时优先读本文件。完整任务正文去 `handoffs/`，本文件只保留稳定恢复信息。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f593c-70a8-7e60-be34-1cee36d4d37c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 当前范围 | `apps/api` API 长期工位 |
| 当前关注模块 | `enterprise jobs`、`miniapp applications`、`miniapp public jobs`、`marketing contact leads`、foundation auth/session/RBAC seam |
| 当前文档模式 | 单包正文写入 `docs/tasks/api/handoffs/`；`task-handoff.md` 只保留摘要与索引 |

## 2. 硬规则

1. 只在 API 长期 cwd 内切新分支，不复用别的会话分支或 worktree。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/api/task-handoff.md`，并新增当轮 `handoffs/*.md`。
4. 改 API runtime、DTO、mapper、controller、domain、环境变量或配置后，集成或验收前按协议重启并做 health/目标接口检查。
5. 不在这里记录某一包的临时运行验证结果。

## 3. 当前稳定口径

1. 职位发布 MVP 口径是“审核通过即上架”：小程序公开职位列表/详情把 `approved` 和 `published` 都视为可见，并在公开 DTO 中统一投影 `status=published`。
2. 小程序公开职位可展示 `standardJobName`，不公开 `standardJobCode`；搜索、匹配、统计不在当前链路扩展。
3. 小程序投递当前公开链包含 `precheck/create` 和本轮新增的 application records 读链，错误包络继续保持结构化 4xx，不泄露工程词。
4. 企业职位/投递/面试已有部分 Prisma write UOW seam；未配置 Prisma write repo 时仍保留 in-memory fallback，属于 dev/readiness degraded。
5. RBAC、真实 session、完整 data scope、foundation audit-log、真实 OSS safe URL 仍是生产化缺口；health/readiness 不能标成生产完成。
6. 官网联系线索当前走独立 Prisma 表：`marketing_contact_leads` / `marketing_contact_lead_follow_records`，不混入 `application_leads` 投递线索池；官网提交入口为 `POST /api/v1/marketing/contact-leads`，平台后续处理入口为 `/api/v1/admin/marketing/contact-leads*`。
7. 简历附件当前已落独立 Prisma 表 `resume_attachments`；小程序上传入口为 `POST /api/v1/miniapp/resume/attachments`，企业下载入口为 `GET /api/v1/enterprise/applications/attachments/:attachmentId/download`，当前仍复用 dev material upload/download seam。
8. 文件上传底座当前统一由 `MaterialAccessService.createDevUploadPreparation/createDevUploadResult` 提供开发态 contract；残疾证材料上传准备与小程序简历附件上传准备已复用，企业证照/logo 仍待独立接线。
9. A04 `files` 元数据表已作为统一落库口径起步，字段为 `id/fileName/mimeType/fileSize/publicUrl/ownerType/ownerId/purpose/createdAt`；企业入驻归属口径为 `ownerType=company`、`ownerId=companyId`、`purpose=business_license | company_logo`。
10. A04 当前四个入口口径已统一到 `files` / dev provider 主线：企业 logo prepare、企业营业执照 prepare、残疾证材料 Prisma submit、简历附件 Prisma write seam；仍未做真实 OSS 与删除生命周期。
11. A05/A06 当前只做到最小可演示：平台/企业 RBAC 角色保存 + in-process audit-log envelope + 企业资料沿 company onboarding 主线保存；durable audit sink、复杂 data scope、miniapp 求职期望/住址主线仍待后续独立包。
12. API RBAC 重构参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`：复用 Aegis 的账号/角色/权限、三级授权和 request context 思路，保留 NestJS/Prisma、现有路由元数据和业务 DTO；不复制 Java/Spring 运行时代码。
13. C03/C04 当前已走 miniapp resume current 主线提供期望管理和唯一住址接口；仍未拆独立 Prisma 表或地图服务。

## 4. Handoffs 索引

1. `docs/tasks/api/handoffs/2026-07-09-enterprise-jobs-boundary-closeout.md`
2. `docs/tasks/api/handoffs/2026-07-09-application-records-read-mainline.md`
3. `docs/tasks/api/handoffs/2026-07-09-marketing-contact-leads-mainline.md`
4. `docs/tasks/api/handoffs/2026-07-09-resume-attachment-upload-download-mainline.md`

## 5. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. `docs/tasks/api/task-handoff.md`
