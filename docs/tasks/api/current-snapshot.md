# API 当前上下文快照

更新日期：2026-07-07

用途：小习/API 会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 当前有效提交 | `feat/api-job-prisma-repository-seam-20260707` |
| 当前主线 | API job Prisma repository seam |

## 2. 硬规则

1. 只在 API 长期 cwd 内切新分支，不写旧 API cwd。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/api/task-handoff.md`。
4. 改 API 运行时代码、DTO、mapper、controller、domain、环境变量或配置后，集成/验收前必须重启 API 并验证 `/api/v1/health` 或目标接口。
5. 不改企业端、平台端、小程序页面代码，除非老梁明确派工。

## 3. 当前字段字典口径

1. 简历最高学历源头：
   `初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
2. 简历工作年限源头：
   `应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
3. shared-kernel 导出：
   `resumeEducationOptions`、`ResumeEducation`、`resumeWorkYearsOptions`、`ResumeWorkYears`、`resumeFieldLabels`、`companyNatureOptions`、`CompanyNature`、`companyIndustryOptions`、`CompanyIndustry`。
4. `全部` 只能是空 query/清空选择/UI 占位；`不限` 不属于求职者简历学历或工作年限枚举。
5. 字段字典同步协议：`docs/lead/field-dictionary-sync-protocol.md`。

## 4. 投递线索池口径

1. 新投递/后续企业邀约线索初始状态：`pending_assignment` 待分配。
2. 主状态固定为：`pending_assignment`、`pending_follow`、`following`、`completed`。
3. 分配/再次分配进入 `pending_follow`；跟进进入 `following`；多次跟进状态不变；完单进入 `completed` 并记录 `completionReason`。
4. SLA 超时只用于展示：`applicationStatus in submitted/viewed && statusDurationDays > 2` 时前端标红，不写回状态。
5. 完单原因独立存储，后续再做“已完单-xxx”展示拼接。

## 5. 当前风险 / 待办

1. 残疾证认证 Prisma runtime 已接入，repository 已拆出 mapper/write-data/provider/dev-seed；审核列表 query/count/pagination 已通过 `repository.search()` 下推到 Prisma。
2. 残疾证列表 `statusCounts` 口径固定为 keyword/type/level/date 基础过滤后的状态统计，items 再叠加 status tab + pagination；后续 groupBy 优化不能改变该 shape。
3. 残疾证材料访问已落 foundation route/policy/lookup seam，并在 root API wiring 接入 `DisabilityCertificationMaterialAccessLookup`：未登录 401、材料明确不存在 404、miniapp 非本人 403；ownership 通过后当前走 dev safe URL provider 302 到已校验 public URL。Foundation files 不反向 import domain，service 显式使用 module 配置过的 policy/lookup。
4. `materialAccess.provider` health diagnostics 不得泄露 `objectKey/bucket/signedUrl/secret/internalPath/storageRef/materialId`；当前应显示 `lookupConfigured=true` / `lookupProvider='configured'`、`provider='dev'`、`safeUrlProvider='dev'`、`controlledRouteConfigured=true`、`realSafeUrlProviderConfigured=false`、`productionReady=false`。这表示材料访问已具备 dev 可用闭环，但真实 OSS safe URL provider / upload token provider / material session provider 仍未接。
5. 残疾证公开材料 response DTO 已去掉 `fileUrl`；admin detail、miniapp current、miniapp submit response 的 `materials` 只允许 `materialId/fileName/mimeType/fileSize/uploadedAt`。提交输入 DTO 暂保留 `fileUrl`，但 `MiniappDisabilityCertificationCurrentDto` 已新增 `canResubmit/resubmitMessage`，上传准备态新增独立 dev seam，真实上传/token 化另列 P1。
6. `apps/api/test/disability-certification-production-guard.test.ts` 顶部的 `DISABILITY_CERTIFICATION_SECURITY_GUARD_INDEX` 是残疾证安全恢复短入口：公开 DTO 不含材料 URL、domain/Prisma 可保留内部存储字段、app response/error body 走 metadata allowlist。
7. 平台审核人材料 data scope 已有最小运行时切片和 port 落点：`MaterialAccessRecord.reviewerAccountIds` 存在时，admin 材料访问必须匹配 reviewer account；`MaterialReviewerScopePort` 已预留真实 reviewer scope 接口；字段/port 未配置时保持旧 auditTask 关联口径兼容。后续 `API-MATERIAL-ACCESS-ADMIN-DATA-SCOPE-01` 仍需把 reviewer 来源接到真实 repository/session/data-scope。
8. session/RBAC 已有最小 real session source runtime seam：`NUNYI_API_SESSION_SOURCE_MODE=real` 使用 `RealSessionAdapter`，不 fallback `x-admin-session-*` header；`EnvRealSessionSource` 只从 `Authorization: Bearer <credential>` 或 `Cookie: nuanyi_session/session=<credential>` 读取 credential，并通过 `NUNYI_API_REAL_SESSION_RECORDS` JSON 映射到 admin/enterprise/miniapp session，用于本地/验收验证 port。未配置或非法配置时保持 `UnconfiguredRealSessionSource`，session resolve 结构化抛 `401 AUTH_REAL_SESSION_SOURCE_UNCONFIGURED`，不返回 500。该 env 映射不是生产 SSO/外部登录服务，生产前仍需接真实 session provider、权限配置源和完整 data scope。
9. RBAC-P0 route permission registry 已有最小骨架和 metadata：`apps/api/src/modules/foundation/auth/route-permission-registry.ts` 覆盖 admin 审核中心/线索池/设置页 seam、enterprise 职位/简历投递/面试/企业资料/账号设置 seam 和 miniapp public/self route；metadata 包含 `surface/action/permissions/dataScope/runtimeEnforced/runtimeEnforcementStage`，`AuthorizationPolicyService` 已由 `AuthModule` 导出。`rbac.routePermissionMetadata` diagnostics 只输出 route/surface/dataScope/runtimeEnforced/gap matrix/stage/readiness/preflight 汇总计数，不输出权限码全集、角色映射、具体 route key、token/session raw 或 internal role map，且 `productionReady=false`。当前 gap 口径为 `routeCount=64`、`runtimeEnforced=8`、`candidate=0`、`registryOnly=56`、`blocked=1`；本轮仅把 admin 残疾证 read family 四个 route 推进为 runtime enforced，证据为 session + route permission + reviewer scope + scoped query 已在 controller/application/domain/repository 链路落地。admin material open route family 仍以 blocked 计数表达，不输出 route key。admin read promotion preflight 已明确 required evidence 为 real session source、real permission source、route permission wiring、reviewer data scope、scoped read query、material policy boundary；默认 satisfied 中 `realPermissionSource=0`，`blockerCounts.realPermissionSource=1`，`productionReady=false` 表示未接外部真实权限配置源/完整 data scope/生产 audit writer。health 可验证路径：`/api/v1/health` -> `diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.adminReadPromotionPreflight` 与 `.details.realPermissionSourcePreflight`，不是 JSON 根字段。
10. registry/source guard 已锁住 apps controller 不得散写 raw 权限字符串或 `platform_admin` / `enterprise_admin` / `enterprise_hr` 角色名；缺权限码时先写 handoff，不直接新增 shared-kernel 权限码。
11. 残疾证审核 review 已接入 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.review')`；无 `AuditReview` 权限返回结构化 403 `AUTH_PERMISSION_DENIED`，错误 body 不泄露权限码、角色名或 session raw data。现有 header fallback 审核账号仍具备 `AuditReview`，审核验收路径不变。
12. Header fallback admin session 支持显式 `x-admin-session-role-code`：默认 `PlatformAdmin`，兼容现有只传 `x-admin-session-account-id` 的平台端/验收调用；`service_supervisor` 具备 `LeadAssign/LeadFollow`，`service_staff` 具备 `LeadFollow` 但不具备 `LeadAssign`。权限来自 shared-kernel `PLATFORM_ROLE_PERMISSION_PRESETS`，未新增权限码。
13. 线索池 assign 已接入 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign')`；默认 dev/test admin header 仍可 assign 成功。无 `LeadAssign` 权限返回结构化 403 `AUTH_PERMISSION_DENIED`，错误 body 不泄露权限码、角色名或 session raw data；负例通过显式低权限角色或 `LimitedAdminSessionAdapter([LeadRead])` 覆盖。
14. 线索池 follow 已接入 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow')`；默认 dev/test admin header 仍可 follow 成功，显式 `service_staff` 也可 follow。无 `LeadFollow` 权限返回结构化 403 `AUTH_PERMISSION_DENIED`，错误 body 不泄露权限码、角色名或 session raw data；负例通过 `LimitedAdminSessionAdapter([LeadRead])` 覆盖。
15. 线索池 complete 已接入 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete')`；当前 shared-kernel 没有独立 `LeadComplete` 权限码，按 route registry 既有口径复用 `PlatformPermissionCode.LeadFollow`。默认 dev/test admin header 仍可 complete 成功，显式 `service_staff` 也可 complete。无 `LeadFollow` 权限返回结构化 403 `AUTH_PERMISSION_DENIED`，错误 body 不泄露权限码、角色名或 session raw data。
16. 线索池 assign/follow/complete 三个写操作均已接 route permission policy；当前 guard 已锁住三类 route key、complete 复用 `LeadFollow`、低权限 403 error shape 与 controller role header 透传。`runtimeEnforced=true` 标记这些已强拦路径、残疾证审核 review，以及本轮新提升的 admin 残疾证 read family 四条 route；不把其他 registry-only route 误标完成。
17. RBAC-P0 已运行时强鉴权的 admin 入口当前为：残疾证审核 read/list/detail/logs/status-history、残疾证审核 review、线索 assign/follow/complete。admin 残疾证 read family 本轮从 candidate 推进到 `runtimeEnforced=true`：list/detail/logs/status-history 需要 admin session + `AuditRead`，list 下推 `reviewerAccountId`，detail/logs/status-history 先走 `getByIdForReviewer()` scoped lookup；默认 dev/test admin header 在 header/auto mode 兼容，real mode 下必须使用 bearer/cookie credential，dev header-only 会返回结构化 401。admin material open route family 仍 blocked/degraded，只保留现有 session + controlled material policy。admin 审核中心其他读入口、职位审核 review、企业入驻审核 review、设置页账号/角色/风险写入口仍主要停留在 registry/source guard/metadata 清单；后续接入前应补 controller/service wiring 和 contract。
18. enterprise 职位、投递/简历、面试、企业资料、账号设置 route key 已登记并标注 `enterprise_company` data scope，但当前没有全量运行时强拦；miniapp route key 当前多为空权限列表，并区分 public/self scope，主要用于 session seam/readiness。两者都需要真实 session source、权限配置和 data scope 后再分批强拦。
19. `NUNYI_API_SESSION_SOURCE_MODE` 当前口径：`auto/header` 明确启用 dev/test header fallback；`real` 明确 `adapter='real'` 且 fallback disabled。未配置 `NUNYI_API_REAL_SESSION_RECORDS` 时 health 显示 `source='unconfigured'`、`realSessionSourceConfigured=false`、`productionReady=false`；配置后显示 `source='signed_session'`、`realSessionEnabled=true`、`realSessionSourceConfigured=true`、`productionReady=false`。`foundation-diagnostics-contract` 已锁住 session diagnostics 不得泄露 token、session raw data、权限全集、角色映射细节、具体角色名或具体权限码；不能把 header fallback、env token mapping 或 unconfigured real source 当作生产 RBAC 完成态。
20. foundation audit-log、真实 OSS 安全 URL、真实 upload token、真实 material session、完整平台审核人材料 data scope 仍是生产化债务。当前 dev safe URL provider 只解决本地/验收可接；route metadata diagnostics 与 reviewer scope port 只是后续强鉴权/data scope 的落点，不代表真实存储鉴权完成。显式 reviewer scope port 返回 `false` 时 material route contract 已锁 403 `MATERIAL_ACCESS_FORBIDDEN` 且错误 body 不泄露私有字段。
21. 简历保存和筛选 query 还缺结构化枚举 4xx 校验，可后续做 `API-ENUM-VALIDATION-01`。
22. 职位发布 MVP 口径已收口为“审核通过即上架”：平台审核任务仍可显示 `status=approved`，但小程序公开职位列表/详情把 `approved` 和 `published` 都视为可见，并在公开 DTO 中统一投影 `status=published`；企业 `/publish` 仅保留为旧按钮兼容，不再是小程序可见前置。
23. 职位链路仍是 in-memory provider，后续 Prisma repository/adapter 必须保持 `approved/published` 公开可见口径；旧 `listPublished()` port 名称实际表达“publicly visible jobs”，后续可小刀重命名以降低误读。
24. 残疾证 miniapp current 已明确重提边界：`status=rejected` 时 `canResubmit=true`，并返回 `resubmitMessage`；其它状态均为 `false`。当前重新提交仍复用 `POST /miniapp/disability-certification/submissions`，驳回后重提回到 `platform_pending`，冲突/非法输入必须返回结构化 4xx/409，不返回 500。
25. 残疾证 miniapp 上传准备态已提供 `POST /api/v1/miniapp/disability-certification/upload-preparations` dev seam：返回 `mode/uploadToken/uploadMethod/uploadUrl/expiresAt/headers/maxFileSizeBytes/allowedMimeTypes/note`，其中 `uploadMethod='POST'`，`uploadUrl` 指向 `POST /api/v1/materials/uploads/dev/:userId/:fileName`。dev upload endpoint 返回可提交给当前 submit 临时兼容输入的 public `fileUrl`，不包含 `objectKey/storageRef/bucket/internalPath/signedUrl/secret`；当前不接真实 OSS，不读取私有 env，不写真实文件。
26. API dev/in-memory 模式启动时会种默认验收数据：`company-1` 已认证企业资料和一条审核通过的“产品经理”职位；该 seed 只在 `DATABASE_URL` 为空时运行，真实 Prisma/生产配置不运行；seed service 依赖必须在 AppModule 直接 import 并用显式 DI token，防止启动时注入为空。
27. 投递/面试/线索写事务 UOW 本轮已补 API seam：企业面试状态转移通过 `ResumeLeadPrismaWriteRepository.updateInterviewStatus()` 在同一 Prisma `$transaction` 内写 `interview.update` + `interviewStatusHistory.create`；平台线索 assign/follow/complete 通过 `updateAdminLead()` 写 `applicationLead.update`，follow 同事务追加 `applicationLeadFollowRecord.create`。controller/application/domain 已改为一路 `await`，write repo 存在时写失败会传播，不返回假成功；没有 Prisma write repo 时仍走 in-memory fallback，属于 dev/readiness degraded，不代表完整生产闭环。
28. 企业投递 create/mark suitable/not suitable/invite interview 已有 Prisma write UOW；本轮未新增 shared-kernel 状态/DTO/权限码/日志字段，沿用公共底座既有投递、面试、线索状态。
29. 再次邀约 reinvite 本轮已接入真实 Prisma write UOW seam：enterprise reinvite 现在通过 scoped read repository 读取上一轮面试和 application，复用 `ResumeLeadPrismaWriteRepository.inviteEnterpriseApplicationInterview()` 在同一 `$transaction` 内写 application 状态/状态历史、lead application status sync、新 interview 与 interview status history；controller/application/domain 已一路 `await`。未配置 Prisma write repo 时仍保留 in-memory fallback，属于 dev/readiness degraded；真实 session/RBAC/data scope 和 foundation audit-log 仍未全量生产完成，`productionReady=false` 口径不变。
30. RBAC-P0 production readiness diagnostics 当前包含三类 health-safe preflight、promotion checklist、runtime promotion guard、production readiness delta、real blocker narrowing、runtime enforcement cut 与本轮 production backend/data-scope/audit seam：`realPermissionSourcePreflight`、`dataScopeEnforcementPreflight`、`auditLogPreflight`。`ProductionPolicySourcePort` 默认 `UnconfiguredProductionPolicySource`，local/managed/backend evidence 也不得把 route 升到超过当前真实 wiring 的 8 条；默认仍 `productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`、`managedConfigEvidence=false`、`externalBackendEvidence=false`、`productionBackendReady=false`。managed config source 已支持 env/file/config object 三种本地来源：`NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG`、`NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG_FILE`、`createProductionPolicySourceFromConfig()`；本轮新增 `NUNYI_API_PRODUCTION_POLICY_BACKEND_EVIDENCE` 与 `createProductionPolicySourceFromBackendEvidence()` 作为无密钥 backend adapter seam，health 只输出 backend evidence/blocker count，不输出 source id、权限码、角色映射或配置 payload；没有真实 production backend readiness 时 `productionBackendReady=0` / `realPermissionBackend=1` blocker 保持。`DataScopeRuntimeEvidencePort` 显示 admin disability reviewer scope、scoped read query、lead action scope、enterprise company scope 已有 runtime seam evidence，但完整生产 data scope 仍 blocker：`satisfiedEvidenceCounts.completeDataScopeEnforcement=0`、`blockerCounts.completeDataScopeEnforcement=1`；本轮新增 `evaluateDataScopeEnforcementHardening()`，明确 admin disability read family 已是 route-level enforced，candidate self scope、write consistency 与跨 surface 完整 data scope 仍为 gap，`runtimeEnforced=8/64` 不变。`AuditLogWriterPort` 默认 `UnconfiguredAuditLogWriter`，`InProcessAuditLogWriter` 安全 event envelope/sink seam 已通过 review action、material view、lead write、enterprise application/interview action 四类 smoke；本轮新增 `ProductionAuditLogWriterAdapter` 与 `evaluateAuditLogProductionWriterSeam()`，event envelope 可带 `actorKind/resourceKind/action/outcome/correlationIdPresent`，但不记录用户隐私、session raw 或 business payload；durable production sink 未接，`blockerCounts.foundationAuditLog=1` 保持。所有 diagnostics 只输出 count/boolean/reason，不输出权限码全集、角色映射、route key、token/session raw、用户隐私、审计 writer 内部细节、managed config payload 或 business payload。本包不接外部 SSO、真实权限后台、密钥或 DB migration，不新增 shared-kernel 权限码，不把 dev header/env token map/local-test/managed-local/backend evidence/data scope/audit-log preflight 标成生产完成。下一批硬缺口：真实外部 session provider/SSO、真实 permission backend/config source production readiness、完整 data scope enforcement、foundation audit-log durable production writer、Postgres migration replay。
31. `API-MAINTAINABILITY-TEST-HELPER-SLIM-02` 是 test/docs-only 维护性收敛：新增 `apps/api/test/helpers/foundation-diagnostics-test-helpers.ts`，把 diagnostics/error payload 禁止敏感字段泄露断言、auth error leak 断言、RBAC `productionReady/runtimeEnforced/realPermissionBackend/completeDataScopeEnforcement/foundationAuditLog` 摘要断言和 health diagnostics 按 key 查找抽成 test-only helper；小范围替换 `foundation-diagnostics-contract.test.ts` 与 `rbac-session-seam-contract.test.ts` 的重复调用点。未改 `apps/api/src`、未改 health diagnostics 输出、未改 RBAC runtime enforcement、resume-lead、job-posting、interview 真实业务主链路；未改 shared-kernel、Prisma schema/migration 或前端。`job-posting-flow.test.ts`、resume-lead Prisma write/read contract、大型 deepEqual contract、source guard 字符串扫描、structured 503/403 具体 shape 暂保留原位，避免高耦合测试迁移导致语义变宽。
32. `COMPONENTIZATION-FIELD-DICTIONARY-FOUNDATION-01` 是字段字典/枚举源头第一刀：`packages/shared-kernel/src/enums/company.ts` 成为企业性质/行业选项源；`packages/shared-kernel/src/contracts/index.ts` 保留兼容导出；API `company-onboarding.contracts.ts` 不再维护第二份数组，只从 shared-kernel re-export。新增 `apps/api/test/field-dictionary-source-guard.test.ts` 锁住简历学历/经验、企业性质/行业和审核/投递/面试/线索/职位状态 meta 必须从 shared-kernel 出口消费。未改 API 用户可见行为、未新增业务状态、未接 runtime dictionary endpoint；残疾类别/等级当前仍是业务输入/seed/test 字符串，未在本刀强行收口为稳定字典，后续需独立字段字典任务处理。
33. `API-PUBLIC-JOB-LIST-DETAIL-HTTP-CONTRACT-02` 补职位闭环 HTTP contract：真实 Nest `AppModule` 启动后，经企业 HTTP 保存草稿/提交审核、平台 HTTP 审核通过、企业 HTTP 发布，再用小程序公开 HTTP list/detail 验证同一 `jobId` 可见且统一投影 `status=published`。contract 用唯一标题过滤，锁住不是默认 seed/mock、不是空列表吞错；missing detail 必须返回 HTTP 404 且不伪成功。本包只做最小 runtime 修复：`MiniappJobPostingApplicationService.get()` 复用既有 job posting domain error mapper，把不存在职位从 500 收口为 404；未新增状态/权限码/审计字段，未改 Prisma schema/migration，未接真实登录/RBAC/production persistence。
34. `API-JOB-PRISMA-REPOSITORY-SEAM-01` 补职位 Prisma repository seam：新增 `JobPostingPrismaRepository` / `JOB_POSTING_PRISMA_REPOSITORY` 和 `JOB_POSTING_PERSISTENCE_DIAGNOSTIC`，复用 `job-posting.prisma-mapper.ts`，覆盖 async seam `save/update/findById/listByCompany/listPublished/createAuditTask/auditHistory` 等最小入口。`jobs.module.ts` 仍保持 `JOB_POSTING_REPOSITORY` 默认绑定 in-memory `JobPostingRepository`，避免把现有同步 domain/app/controller 半切到 async Prisma；`DATABASE_URL` + delegate 完整时只暴露可替换 Prisma seam，diagnostic 显示 `runtimeProvider=memory`、`prismaSeamProvider=prisma`、`productionReady=false`。无 `DATABASE_URL` 或 forced memory 时继续无 Prisma seam。该刀不改 Prisma schema/migration、不新增状态/DTO/权限码/审计字段，不代表真实 Postgres replay、事务化职位 UOW、production audit history 或生产持久化完成；后续要单独推进 async UOW cutover，并继续保持 `approved/published` 公开可见口径。

## 6. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. 如要追溯历史，再读 `docs/tasks/api/task-handoff.md`
