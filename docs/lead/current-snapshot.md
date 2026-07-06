# 老梁当前上下文快照

更新日期：2026-07-06

用途：组长线程恢复上下文时优先读本文件。这里只放当前有效事实、风险和下一步；历史流水看 git log、各端 handoff 或 `docs/lead/engineering-dashboard.md` 的历史段落。

## 1. 硬规则

1. 禁止批量删除文件或目录，禁止 `rm -rf` 等批量删除命令。
2. 不直接在业务开发中改 `main`；组长只在本地主集成 `main` 做受控 merge、验证和服务重启。
3. 涉及共享状态、权限、DTO、日志、流程、字段字典，必须先走公共底座判断。
4. 任何端声明完成前，必须先更新自己的 `docs/tasks/*/task-handoff.md`。
5. 端内改了运行时代码、路由、样式、adapter、代理、构建配置或会影响当前验收的页面/API，完成前必须重启或明确确认对应服务已重启到当前 worktree，并在 handoff 写清服务地址、HTTP 200/health、依赖 API 状态。只写 `curl 200` 不等于已重启。
6. 用户验收只看主集成服务；子 worktree 只交 commit、handoff 和验证结果。

## 2. 当前主集成

1. 主仓路径：`/Users/hada6/Desktop/工作/暖益/MVP`。
2. 当前本地分支：`main`。
3. 当前 `main` 已与 `origin/main` 对齐，最新提交为 `fbda673 docs(lead): record disability certification closeout`。
4. 残疾人认证 MVP 真实链路已收口并推送：
   - API：`2045176 merge: api disability certification closeout`，已补小程序 current/resubmit、`canResubmit/resubmitMessage`、材料受控访问 dev safe URL provider、upload preparation 与 dev upload endpoint。
   - 小程序：`0e4ad92 merge: mp disability certification real flow`，已接 upload preparation/dev upload seam、`canResubmit` mapper、安全材料摘要与受控材料查看 request。
   - 平台端：`bb24a24 merge: admin disability certification real audit`，残疾证审核列表、详情、日志、通过/驳回走真实 adapter，材料查看走 admin-web 同源 open route 代理 API 受控 route。
   - 仍未完成生产化债务：真实 OSS safe URL provider、真实 upload token/material session、真实 session/RBAC/data scope、admin reviewer data scope。
5. RBAC-P0 已于 2026-07-06 启动，分工和合并顺序：
   - API 小习：`API-RBAC-REAL-SESSION-SOURCE-01`，分支 `feat/api-rbac-real-session-source-20260706`；先做真实 session source readiness、权限映射 contract、data scope 最小切片。
   - 平台端小毛：`ADMIN-RBAC-CONSUMPTION-READINESS-01` 已以 `72fb71c merge: admin rbac consumption readiness` 合入主仓；合后 `admin-web typecheck/lint/build` 和 `git diff --check` 已通过。下一刀已派 `ADMIN-RBAC-SETTINGS-ACCOUNTS-READINESS-01`，分支 `docs/admin-rbac-settings-accounts-readiness-20260706`。
   - 企业端小蒋：`ENTERPRISE-RBAC-CONSUMPTION-READINESS-01` 已以 `a293a23 merge: enterprise rbac consumption readiness` 合入主仓；合后 `enterprise-web typecheck/lint/build` 和 `git diff --check` 已通过。下一刀已派 `ENTERPRISE-RBAC-NO-PERMISSION-ROUTE-GUARD-01`，分支 `test/enterprise-rbac-no-permission-route-guard-20260706`。
   - 小程序小邓：`MP-SESSION-SCOPE-READINESS-01`，分支 `feat/mp-session-scope-readiness-20260706`；只做本人态/session seam、页面不持有 header/session、预览重建。
   - 合并顺序：API 先 CR/合入，再平台端/企业端消费落点，小程序 session scope 可独立合入但不得改变 API 契约。
6. 2026-07-03 最新职位验收修复批次合入后已通过 shared-kernel/API/企业端/平台端/小程序的 typecheck/lint/build 关键验证；额外通过 `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`、小程序职位 API source/mapper guard 和 `git diff --check`。小程序构建仍有既有 Sass legacy JS API deprecation warning，未阻断。主仓服务已刷新：API `http://127.0.0.1:3001` PID `81053`，`/api/v1/health` HTTP 200 且 `ok=true`；企业端 `http://127.0.0.1:3002` PID `81151`，`/company`、`/jobs`、`/jobs/new`、`/applications`、`/interviews` HTTP 200；平台端 `http://127.0.0.1:3003` PID `80484`，`/audit/job-postings`、`/audit/company-onboarding`、`/audit/disability-certifications`、`/leads`、`/settings/configs` HTTP 200。HTTP 纵向 smoke 通过：企业创建职位、提交审核、平台审核通过后，小程序列表出现同一职位且详情 `status=published`。
7. 本地 `main` 已合入 2026-07-02 简历/投递/线索/面试主线切片：
   - API：面试状态机 foundation、面试动作接口、面试读接口。
   - API：面试读接口已补 scoped repository read model 边界和 Prisma read row-like mapper/query shape，后续真实 Prisma schema/adapter 不再默认依赖 domain 全量扫描。
   - API：已补 applications/interviews/application leads/follow records/status history 的 Prisma schema 与非破坏性新增表 migration；尚未接真实 Prisma adapter。
   - API：已补 Job/job audit Prisma migration history，并用 migration 顺序合同测试守住空库重放时 `jobs` 先于投递/面试表外键引用创建。
   - API：已补投递/面试/线索 Prisma read adapter、provider 边界，并已把企业投递、企业面试、小程序面试、平台线索池 read-only HTTP/BFF path 接入 read provider。
   - API：已补小程序投递创建 Prisma write UOW 最小切片，`Application`、`ApplicationStatusHistory`、`ApplicationLead` 在同一 `$transaction` 写入；企业投递动作、面试动作、平台线索动作写事务仍待后续切片。
   - 企业端：收到的简历真实动作 API、面试九态展示、面试详情 Drawer 与动作壳，`/interviews` 列表与详情已切到面试 read API-first adapter，已补字段缺口 adapter 兜底策略，并接入企业端面试写动作 API。
   - 企业端：`/applications` 与 `/interviews` 已补加载态、空态、失败态、详情重试、动作反馈、防重复和安全中文错误提示守卫。
   - 企业端健康闸口：已拆 jobs adapter 的 contract/api-client/actions/mapper/facade，抽出 applications board 展示配置，并补 jobs/applications 结构 guard。
   - 企业端职位发布体验：`/jobs` 发布入口已按企业认证状态拦截；新建/编辑职位已迁到 `/jobs/new`、`/jobs/[jobId]/edit` 独立页面；工作地址改为地址选择弹窗 + 新增地址二级弹窗；发布页已按居中定宽和底部冻结操作栏收口。
   - 平台端：投递线索池动作、审核详情/日志/状态 Badge 组件化、残疾人认证审核页壳复用详情/日志/状态组件，残疾人认证真实 API/shared-kernel 缺口 spec、页面壳 polish、线索池动作反馈和 E2E 状态 polish 已入库。
   - 平台端：已补投递线索池和审核壳 MVP 验收守卫/回归清单，锁住线索四态、SLA 标红和残疾人认证 pending shell 边界。
   - 平台端健康闸口：已继续拆分投递线索池 action renderer、detail drawer，并增强 `lead-pool.typecheck.ts` 锁住页面组合新组件、新组件不吸收 API/mock/request/status 定义。
   - 平台端残疾证审核体验：职位审核页和残疾证审核页 tab 已补数量统计；残疾证审核页标题/菜单/筛选项按验收口径收口；待审核通过/驳回可用性已修；抽屉底部按钮居中冻结；表格操作按钮已走平台统一两列 action row。
   - 小程序：小程序基线、当前简历 API、投递 precheck/create、投递记录刷新、面试状态/消息展示、面试 read API 接入记录/详情/消息展示，并补齐面试详情/消息跳转/空态加载态、求职者接受/拒绝面试动作、投递/面试端内 E2E polish、动作后刷新说明和残疾人认证入口缺口规格/占位守卫。
   - API 健康闸口：已补 source guard 通用 helper、foundation/domain 依赖边界 guard，并将企业邀约面试 pending confirmation interview 构造逻辑命名提取。
   - 小程序健康闸口：已继续拆分 Profile 展示组件，并补可访问性、空态、残疾人认证 pending、页面不直连 API、线索池状态隔离等 source guard。
   - 小程序简历页体验：主仓当前简历页 `pages/resume/index` 已修复底部吸底操作区、内容安全间距、字段排版和 source guard；用户旧微信开发者工具实际打开的 `.worktrees/codex/mp-job-flow` 中 `pages/resume/edit.vue` 另有单文件修复提交 `0a183e9`，未整枝合入主仓，避免把旧基线大分支混入 `main`。
   - 简历 MVP 冻结闸口：API、企业端、平台端、小程序四端均已完成各自 handoff、验证和提交，并已合入本地 `main`：`7c11715 merge: api resume mvp freeze gate`、`ecd657b merge: enterprise resume mvp freeze gate`、`e20ebee merge: admin resume mvp freeze gate`、`06f6643 merge: mp resume mvp freeze gate`。
   - 职位审核通过即小程序可见：API 已将 `approved/published` 统一视为公开可见，平台审核任务仍显示 `approved`，小程序公开 DTO 投影为 `published`；旧企业 publish 按兼容路径保留。
   - 小程序职位列表：页面继续走 `loadJobHomeData()` -> `fetchMiniappJobs()` -> `/api/v1/miniapp/jobs`，adapter 不再二次用 `publicationState === 'published'` 误过滤 mapper 已接受的数据；微信预览默认 API base 为 `http://127.0.0.1:3001`。
   - 企业端职位发布准入：发布入口、直达新建/编辑页和提交动作改读企业认证资料 adapter；默认开发 session 的 `company.authStatus` 不再直接放行。
   - 平台端审核通过确认：职位发布审核、企业入驻审核的“通过”操作统一改为居中确认，避免锚点型 Popconfirm 漂移。
8. 合入后验证已通过：
   - `pnpm --filter @nuanyi/shared-kernel typecheck`
   - `pnpm --filter @nuanyi/shared-kernel lint`
   - `pnpm --filter @nuanyi/shared-kernel build`
   - `pnpm --filter @nuanyi/api test`
   - `pnpm --filter @nuanyi/api typecheck`
   - `pnpm --filter @nuanyi/api lint`
   - `pnpm --filter @nuanyi/api build`
   - `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
   - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-domain-structure-guard.test.ts`
   - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
   - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-contract.test.ts`
   - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
   - `pnpm --filter @nuanyi/api exec tsx test/resume-mvp-freeze-boundary-guard.test.ts`
   - `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - `node apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - `node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts`
   - `pnpm --filter @nuanyi/enterprise-web typecheck`
   - `pnpm --filter @nuanyi/enterprise-web lint`
   - `pnpm --filter @nuanyi/enterprise-web build`
   - `pnpm --filter @nuanyi/admin-web typecheck`
   - `pnpm --filter @nuanyi/admin-web lint`
   - `pnpm --filter @nuanyi/admin-web build`
   - 平台端主测 `http://127.0.0.1:3003/leads` HTTP 200
   - `pnpm --filter @nuanyi/mp lint`
   - `pnpm --filter @nuanyi/mp typecheck`
   - `pnpm --filter @nuanyi/mp build`
   - `pnpm --filter @nuanyi/mp build:mp-weixin`
   - `git diff --check`
## 3. 长期工位

| 角色 | 线程 ID | cwd | 当前有效状态 |
| --- | --- | --- | --- |
| 小习 API | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `/Users/hada6/.codex/worktrees/8cb4/MVP` | `API-RBAC-REAL-SESSION-SOURCE-01` 正在收口；当前分支有未提交改动，已续派从 dirty 状态完成 handoff/验证/commit。 |
| 小蒋 企业端 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `/Users/hada6/.codex/worktrees/dcf0/MVP` | `ENTERPRISE-RBAC-CONSUMPTION-READINESS-01` 已合入主仓；已继续派 `ENTERPRISE-RBAC-NO-PERMISSION-ROUTE-GUARD-01`。 |
| 小毛 平台端 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `/Users/hada6/.codex/worktrees/d9da/MVP` | `ADMIN-RBAC-CONSUMPTION-READINESS-01` 已合入主仓；已继续派 `ADMIN-RBAC-SETTINGS-ACCOUNTS-READINESS-01`。 |
| 小邓 小程序 | `019f1ce4-f224-7732-8032-6c25adce874c` | `/Users/hada6/.codex/worktrees/44ee/MVP` | 已派 `MP-SESSION-SCOPE-READINESS-01`；从最新 `main` 新开 `feat/mp-session-scope-readiness-20260706`。 |

旧错 cwd 线程只读，不跨目录写，不整分支合并。

## 4. 当前业务口径

1. 简历匹配状态只跟进到是否邀约面试；邀约后的待确认、已接受、未接受、待面试、已完成、面试通过、暂未通过等属于面试状态。
2. 平台投递线索池 MVP 主状态固定为：待分配、待跟进、跟进中、已完单。完单原因单独存储，后续再拼接展示为“已完单-xxx”。
3. 小程序和企业端不展示、不驱动平台线索池状态；它们只展示自身投递、简历匹配和面试进展。
4. 企业入驻/认证：平台审核和第三方认证都由代码开关控制；MVP 默认关闭第三方认证；企业入驻主流程去掉风控复核。
5. 职位状态保留 `offline/已下架`，它不同于审核通过但未上架；已下架未编辑可再次上架，编辑后才重新审核。
6. 低优任务：职位审核通过后企业只改薪资、无障碍标签时，后续可考虑免重新审核。
7. MVP 当前验收口径：平台职位审核通过后即进入小程序公开职位流；API 内部可保留 `approved`，小程序公开 DTO 对用户投影为 `published`。

## 5. 字段字典和组件化

1. 简历最高学历源头已进入 shared-kernel：
   `初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
2. 简历工作年限源头已进入 shared-kernel：
   `应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
3. `全部` 只能是空 query/清空选择/UI 占位；`不限` 不属于求职者简历学历或工作年限枚举。
4. 字段字典同步协议路径：`docs/lead/field-dictionary-sync-protocol.md`。
5. 组件化明日任务池：审核中心通用壳、字段字典/枚举选项源、Web 筛选区、Web Tabs、状态展示组件。相关路线文档曾在组长文档分支记录，若当前 `main` 不存在 `docs/lead/componentization-roadmap.md`，以本快照和派工内容为准。

## 6. 当前待回收 / 下一步

1. 主仓 `main` 当前与 `origin/main` 对齐，残疾人认证 MVP 真实链路已推送完成。
2. RBAC-P0 已派工，API 为第一合并门禁；前端三端不得抢先新增权限码、DTO 或生产权限判断。
3. 下一步巡检重点：API 是否完成真实 session source readiness、权限映射 contract、data scope 最小切片；平台/企业/小程序是否只做消费落点和 guard。
4. 所有同学下一任务必须在固定 cwd 内从最新 `main` 同步后切新分支；完成前更新各自 handoff、跑最小验证、必要时重启服务。
5. 低优组件化路线继续保留：字段字典/枚举选项源、Web 筛选区、Web Tabs、跨端状态展示；不要在本轮混进业务功能分支。
6. API migration 后续风险：本地已用合同测试覆盖 migration 顺序，但尚未在真实 Postgres 空库执行完整 `prisma migrate deploy` 重放；有 Postgres/CI 后需要补一次真实迁移验证。目标库如已手工存在 jobs 相关表但 Prisma migration history 未记录，仍需按目标库实际状态制定 baseline/resolved 策略。

## 7. 恢复阅读顺序

组长新会话优先读：

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 四端 handoff 顶部摘要

只有需要追溯历史时，再读完整 `docs/lead/engineering-dashboard.md`。
