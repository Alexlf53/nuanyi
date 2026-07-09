# 老梁当前上下文快照

更新日期：2026-07-09

用途：组长线程恢复上下文时优先读本文件。这里只放当前有效事实、风险和下一步；历史流水看 git log、各端 handoff 或 `docs/lead/engineering-dashboard.md` 的历史段落。

## 1. 硬规则

1. 禁止批量删除文件或目录，禁止 `rm -rf` 等批量删除命令。
2. 不直接在业务开发中改 `main`；组长只在本地主集成 `main` 做受控 merge、验证和服务重启。
3. 涉及共享状态、权限、DTO、日志、流程、字段字典，必须先走公共底座判断。
4. 任何端声明完成前，必须先更新自己的 `docs/tasks/*/task-handoff.md`。
5. 端内改了运行时代码、路由、样式、adapter、代理、构建配置或会影响当前验收的页面/API，完成前必须重启或明确确认对应服务已重启到当前 worktree，并在 handoff 写清服务地址、HTTP 200/health、依赖 API 状态。只写 `curl 200` 不等于已重启。
6. 用户验收只看主集成服务；子 worktree 只交 commit、handoff 和验证结果。
7. 新字段或共享契约落地后，如果端侧当前不消费，默认只写 handoff 边界说明；`current-snapshot` 只在恢复信息变化时低频更新，不默认补 source guard/typecheck guard。
8. 只有存在真实运行时风险、历史反复误改或会导致错误字段直出/错误状态判断时，才补 guard；单纯“先不用”“后续别乱接”优先写文档。

## 2. 当前主集成

2026-07-09 最新集成事实：

1. 主仓已受控合入小程序站内信 API 与小程序 contract 对齐：
   - `a4ad9bd0 feat: add miniapp station messages mvp`
   - `8fbfc655 fix: remove station message constructor fallbacks`
   - `638d7bee fix: align mp station messages api contract`
2. 合后验证通过：API `miniapp-station-messages-contract/typecheck/build`，小程序 `typecheck/build`，`git diff --check`。
3. 站内信当前口径：小程序走 `/api/v1/miniapp/messages`、`/unread-count`、`:messageId/read`、`read-all`；API 暂为最小 in-memory/dev repo，覆盖投递、残疾证审核及部分面试/企业查看消息种子，生产持久化后续再做。
4. 下一轮主模块：平台客服代录投递状态闭环。目标是平台线索池能代录投递/面试相关状态，API 写状态历史/操作日志/站内消息，企业端与小程序能读回状态来源和历史。
5. 暂不继续拆 guard/docs/typecheck 小任务；模块完成后由组长做 CR、合并和必要修复。

1. 主仓已受控合入企业人才搜索 API 与企业端 API-first adapter：
   - `ad861b8e feat: add enterprise candidate read seam`
   - `248a1a02 feat: add enterprise candidate api seam`
   - `b5697c3a fix: align candidate api field mapping`
2. 合后验证通过：API `enterprise-candidate-contract/typecheck/build`，企业端 `typecheck/build`，`git diff --check`。
3. API 工位当前可见 `b1a92509` 等 patch 已在 main 有等价合入内容，`git cherry -v main HEAD` 均为 `-`，不需要重复合并。
4. 下一轮建议：API 做平台候选人池 admin read seam；企业端做人才搜索真实 API 联调与体验收口。
5. 当前主仓仍有三份既有 PRD 未提交改动，组长未触碰。

1. 主仓已受控合入两包：
   - 小程序：`17f34638 fix: smooth mp resume segment save flow`
   - 平台端：`2d566e52 feat: add admin candidates page shell`
2. 合后验证通过：小程序 `typecheck/build`、平台端 `typecheck/build`、`git diff --check`。API 企业人才搜索 read seam 仍在会话内收尾，暂未合。
3. 当前主仓仍有三份既有 PRD 未提交改动，组长未触碰。

1. 主仓已受控合入三包：
   - API：`e640ac75 test: harden admin interview runtime smoke`
   - 平台端：`b1800cb2 feat: switch admin interviews to real api`
   - 小程序：`5830ecdc feat: align mp resume readiness flow`
2. 合后验证通过：`admin-interview-contract`、API `typecheck/build`、平台端 `typecheck/build`、小程序 `typecheck/build`、`git diff --check`。
3. 企业端人才搜索入口包 `67ad64c4` 已在 CR 修复后合入主仓：`664f2cc8 feat: add enterprise candidate search entry` + `774ea97c fix: remove fake candidate resume download`；验证 enterprise-web `typecheck/build` 与 `git diff --check` 通过。
4. 当前主仓仍有三份既有 PRD 未提交改动，组长未触碰。

1. 主仓已受控合入 admin interview seam 与三端收口：
   - API：`acdf2eae feat: add admin interview aggregation seam`
   - 平台端：`7a87a48b feat: prewire admin interview api adapter`
   - 企业端：`95308733 docs: record enterprise interview real readback boundary`
   - 小程序：`16a7eb0a fix: stabilize mp interview detail flow`
2. 合后验证通过：API admin interview contract/typecheck/build/health，平台端 typecheck/build，企业端 typecheck/build，小程序 typecheck/build，`git diff --check`。
3. 平台端已有 admin interview adapter 预接入层；下一轮应直接切到 API 小习新增的 `/api/v1/admin/interviews` 系列 endpoint，不再停在 stop line。

1. 主仓已受控合入新一轮面试主链路收口：
   - API：`93493c4d test: add interview e2e smoke contract`
   - 企业端：`0704989f feat: align enterprise interview result api mainline`
   - 小程序：`097bcb6f docs: clarify mp interview api path`
   - 平台端：`e2995346 docs: record admin interview api stop line`
2. 合后验证通过：API 面试合同/typecheck/build，企业端 typecheck/build，小程序 typecheck/build，平台端 typecheck/build，`git diff --check`，API health 200。
3. 平台端面试真实 API 已到 stop line：当前没有 admin/platform interview 专属读写 endpoint，不复用企业/小程序接口，不伪成功；后续若要平台真实处理面试，需要先由 API 补 admin interview aggregation/read/write seam。

1. 主仓已受控合入三端面试主链路包：
   - 平台端：`82615a1b feat: tighten admin interview detail followup flow`
   - 企业端：`063c1bd5 feat: wire enterprise interview mainline mock flow`
   - 小程序：`81d376e4 feat: sync mp interview action status`
2. API 已合入：`80022679 feat: close out interview mainline actions`；启动缺口补合入：`11f4fc1b fix(api): wire material access module for resume flows`。
3. 合后验证通过：`@nuanyi/admin-web typecheck/build`、`@nuanyi/enterprise-web typecheck/build`、`@nuanyi/mp typecheck/build`、`@nuanyi/api target contract/typecheck/build`、`git diff --check`。
4. 主仓 API 3001 已启动，`/api/v1/health` HTTP 200。
5. 主仓仍有三份既有 PRD 未提交改动，组长本轮不触碰：企业端 PRD、小程序端 PRD、平台端 PRD。

1. 主仓路径：`/Users/hada6/Desktop/工作/暖益/MVP`。
2. 当前本地分支：`main`。
3. 当前主仓路径仍是 `/Users/hada6/Desktop/工作/暖益/MVP`，分支 `main`，`git status` clean；2026-07-08 本轮已受控合入 `8c3d63a2 merge: api demo empty reset smoke coverage`、`88f5a504 merge: admin audit demo empty error state guard`、`11de8837 merge: enterprise company onboarding demo state ux`。合后最小门禁已通过：API `demo-empty-reset-smoke-runner-contract`、平台 `audit-demo-empty-error-state-guard.typecheck.ts`、企业 `verify-certification-readiness-gate.mjs`。主仓当前 `main...origin/main [ahead 145]`，未 push；push 仍需用户明确确认如何处理既有大量未推送历史。
4. 残疾人认证 MVP 真实链路已收口并推送：
   - API：`2045176 merge: api disability certification closeout`，已补小程序 current/resubmit、`canResubmit/resubmitMessage`、材料受控访问 dev safe URL provider、upload preparation 与 dev upload endpoint。
   - 小程序：`0e4ad92 merge: mp disability certification real flow`，已接 upload preparation/dev upload seam、`canResubmit` mapper、安全材料摘要与受控材料查看 request。
   - 平台端：`bb24a24 merge: admin disability certification real audit`，残疾证审核列表、详情、日志、通过/驳回走真实 adapter，材料查看走 admin-web 同源 open route 代理 API 受控 route。
   - 仍未完成生产化债务：真实 OSS safe URL provider、真实 upload token/material session、真实 session/RBAC/data scope、admin reviewer data scope。
5. RBAC-P0 当前已完成多批公共底座与三端消费 guard 合入：
   - API：`e41d9ed merge: api rbac real session source readiness`，包含 `b1f8fee feat(api): add real session source readiness seam`。已补真实 session source port/adapter/unconfigured diagnostics，`NUNYI_API_SESSION_SOURCE_MODE=real` 不 fallback header；已补 route permission/source guard、material provider `productionReady=false` diagnostics、admin material reviewer data-scope 最小切片。
   - 平台端：`ba25d28 merge: admin settings accounts readiness`，包含 `0168c8c docs(admin-web): guard settings accounts readiness` 与 `43d3f0a docs(admin-web): record settings accounts readiness status`。已锁住 `/settings/accounts` 不在 API/session/permission 契约明确前暴露。
   - 企业端：`a976596 merge: enterprise no permission route readiness`，包含 `87dab07 test(enterprise-web): guard no permission route readiness`。已锁住 `/no-permission` 产品化文案和 shell/route 权限消费边界；`EnterpriseShell` 不再直查 `session.permissions.includes`。服务探活未完成 HTTP 200，原因是旧 3102 dev server/Next 限制，已写入企业 handoff。
   - 小程序：`f0c1522 merge: mp session rbac consumption guards`，包含 `3cae540 test(mp): guard session rbac consumption`。已在 request seam 映射 401/403 为安全中文提示，并补 guard 禁止页面消费权限码、role、RBAC、admin/company/platform 权限判断。
   - 合后验证已通过：API 目标 contract + `api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check` 均通过。
   - API 第二批：`3a00096 merge: api rbac route permission scope contracts`，包含 `4c447e9 test(api): add rbac route scope contracts`。已补 route permission metadata、`surface/action/permissions/dataScope/runtimeEnforced`、material reviewer scope port 和 auth diagnostics/error shape guard；仍不接真实外部登录、真实 OSS 或真实数据库迁移。
   - 平台端第二批：`f0383f1 merge: admin audit action rbac readiness`，包含 `404c72f test(admin-web): guard audit action rbac readiness` 与 `a9ec28a docs(admin-web): record audit action rbac readiness status`。已锁住企业入驻/职位发布/残疾证三审核页动作按钮继续走 policy/helper，不直接消费 `availableActions/disabledReason`，不伪造权限禁用。
   - 企业端第二批：`e715685 merge: enterprise rbac action consumption guards`，包含 `dc3a777 test(enterprise-web): guard action permission consumption seams`。已锁住 `/jobs`、`/applications`、`/interviews` 动作可用性继续走 no-op facade，写接口未启用时不得伪成功。
   - 小程序第二批：`4a8c414 merge: mp auth error user copy guards`，包含 `6fcd2a5 test(mp): guard auth error user copy`。已补失败态/空态/toast 用户文案 guard，页面不直连 `/api/v1`、不直接判断 401/403、不展示 statusCode/session/header/token/userId/permissionCode/raw backend/error stack。
   - 第二批合后验证已通过：API `test/typecheck/lint/build` 与目标 contract；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 10:23:04 CST`。
   - API 第三批：`260302e merge: api rbac diagnostics scope observability`，包含 `459e229 test(api): add rbac diagnostics scope observability`。已把 `rbac.routePermissionMetadata` 挂入 foundation diagnostics，只输出 route count、surface/dataScope/runtimeEnforced 汇总，不泄露权限码、角色映射、token/session raw；`productionReady=false` 明确保留。
   - 平台端第三批：`85853c2 merge: admin rbac diagnostics safe consumption`，包含 `fe90e25 test(admin-web): guard rbac diagnostics safe consumption` 与 `e6b77d1 docs(admin-web): record rbac diagnostics guard status`。已锁住页面 TSX 不直接消费 diagnostics `permissions/roles/dataScope/internalRoleMap` 或 raw backend error，正式 RBAC 只允许从 adapter/view model/facade 接稳定业务字段。
   - 企业端第三批：`ad150bc merge: enterprise rbac safe error boundaries`，包含 `088976d test(enterprise-web): guard safe rbac error boundaries`。已把职位 API 未识别错误收口为安全中文文案，并补 jobs/applications/interviews/settings 页面不得直接判断 401/403/statusCode/raw backend/internal 字段的 guard。
   - 小程序第三批：`96eeff4 merge: mp session provider swap readiness`，包含 `5dc4779 test(mp): guard session provider swap`。已锁住未来真实 session provider 替换只能发生在 provider/adapter seam，页面/组件不得新增 login/header/session/userId/401/403/RBAC/权限码判断。
   - 第三批合后验证已通过：API 目标 contract + `api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 10:40:44 CST`。
   - API 第四批：`d1c2fc2 merge: api rbac runtime enforcement gap matrix`，包含 `a3a0bee test(api): add rbac runtime enforcement gap matrix`。已补 `runtimeEnforcedGapMatrix` / `gapCategoryCounts` diagnostics，只输出 count/category，明确四个 admin route 为 runtime enforced，其余未强拦 route 继续 degraded / `productionReady=false`。
   - 平台端第四批：`23ce7c3 merge: admin rbac runtime gap copy guards`，包含 `cf696a2 test(admin-web): guard rbac runtime gap copy` 与 `604c0e2 docs(admin-web): record rbac runtime gap guard status`。已锁住审核中心、线索池、settings/logs/configs 不向用户展示 diagnostics/runtimeEnforced/productionReady/gapMatrix 等工程词，页面不得用 diagnostics 控按钮。
   - 企业端第四批：`131cae7 merge: enterprise rbac runtime gap copy guards`，包含 `239e2b9 test(enterprise-web): guard rbac runtime gap copy`。已锁住 jobs/applications/interviews/settings 用户文案和页面源码不暴露 runtime gap / diagnostics / raw status 字段，正式 RBAC 继续只替换 facade/adapter 输入。
   - 小程序第四批：`6263168 merge: mp rbac runtime gap user copy guards`，包含 `43ddbff test(mp): guard rbac runtime gap copy`。已锁住简历、投递、面试、残疾人认证、材料查看失败态/空态/toast 不展示 diagnostics/runtimeEnforced/productionReady/permissionCode/session/token/statusCode/raw backend，页面不消费平台/企业 RBAC/dataScope/gapMatrix。
   - 第四批合后验证已通过：API 目标 contract + `api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 10:59:31 CST`。
   - API 第五批：`cacb365 merge: api rbac admin runtime read enforcement candidates`，包含 `cf8f677 test(api): mark admin disability reads as rbac candidates`。admin 残疾证 read family 进入 candidate，但仍不标 runtimeEnforced；material open route family 继续 blocked/degraded，diagnostics 只输出 stage/readiness count。
   - 平台端第五批：`8d3bad6 merge: admin rbac action view model guards`，包含 `8cb0144 test(admin-web): guard rbac action view model consumption` 与 `16f38a2 docs(admin-web): record rbac action view model guard status`。已锁住审核中心、线索池、settings 动作按钮未来 RBAC 字段只能进 adapter/view model/facade，不进页面 TSX。
   - 企业端第五批：`219a333 merge: enterprise rbac action view model guards`，包含 `8a6a710 test(enterprise-web): guard rbac action view model contract`。已锁住 jobs/applications/interviews/settings 动作 view model 输入边界，未来 `availableActions/disabledReason/permissions/dataScope` 只替换 adapter/facade 输入。
   - 小程序第五批：`88fe7fa merge: mp real login provider readiness guards`，包含 `aff0b29 test(mp): guard real login provider readiness`。已锁住真实微信登录细节只能进入 `miniapp-session` provider 或 adapter seam，页面/组件/业务 mapper 不持有 `code/sessionKey/openId/unionId` 等登录态细节。
   - 第五批合后验证已通过：API 目标 contract + `api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 11:13:03 CST`。
   - API 第六批：`016054c merge: api rbac admin read promotion preflight`，包含 `f2b8ca1 test(api): add admin read rbac promotion preflight`。已补 admin 残疾证 read family 从 candidate 升级前的 required/satisfied/blocker 证据汇总；仍不升 `runtimeEnforced=true`，`productionReady=false`。
   - 平台端第六批：`b53e141 merge: admin rbac adapter view model preflight`，包含 `ef3fdb3 test(admin-web): guard rbac adapter view model preflight` 与 `ea31004 docs(admin-web): record rbac adapter view model preflight status`。已锁住平台端未来 `availableActions/disabledReason/dataScope` 只能在 adapter/view model/facade 层进入。
   - 企业端第六批：`3c04025 merge: enterprise rbac adapter facade preflight`，包含 `af8843f test(enterprise-web): guard rbac adapter facade preflight`。已锁住企业端 adapter/mapper/facade 是未来权限字段入口，页面只消费整理后的 view model。
   - 小程序第六批：`24b8d22 merge: mp real login provider contract preflight`，包含 `2e9a6c8 test(mp): guard real login provider preflight`。已补真实微信登录 provider contract preflight，页面/组件/业务 mapper 不持有真实登录契约字段。
   - 第六批合后验证已通过：API 目标 contract + `api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间已刷新到第六批。
   - API 第七批：`9d024bd merge: api admin disability read scope seam`，包含 `0347cef feat(api): add admin disability read scope seam`。admin 残疾证 read list/detail/logs/status-history 已接 route permission、reviewer scope 和 scoped query seam；read family 仍是 candidate，不升 `runtimeEnforced=true`，`productionReady=false`。
   - 平台端第七批：`bc57cbb merge: admin scoped read rbac preflight`，包含 `8513b05 test(admin-web): guard scoped read rbac preflight` 与 `a40c991 docs(admin-web): record scoped read rbac preflight status`。已锁住审核中心和线索池未来 scoped read/dataScope/reviewerScope 字段只能在 adapter/view model/facade 消费，不进页面 TSX。
   - 企业端第七批：`836a0f9 merge: enterprise scoped rbac facade preflight`，包含 `f33b367 test(enterprise-web): guard rbac scoped field facade preflight`。已锁住 scopedRead/dataScope/reviewerScope/availableActions/disabledReason 只进入 adapter/facade/view model，页面不得推导权限。
   - 小程序第七批：`caabb54 merge: mp scoped rbac copy boundary`，包含 `34f98fc test(mp): guard scoped rbac copy boundary`。已锁住小程序不消费平台/企业 scoped RBAC 字段，不把 scoped read 字段当候选人业务状态。
   - 第七批合后验证已通过：API `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`disability-certification-audit-contract`、`disability-certification-prisma-contract`、`api test/typecheck/lint/build`；平台 `admin-web typecheck/lint/build`；企业 `enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*` + `mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序构建仍有既有 Sass legacy JS API warning，未阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 11:49:54 CST`。
   - 第七批合后主仓 API 已重启：`http://127.0.0.1:3001`，PID `80515`，`/api/v1/health` HTTP 200 且 `ok=true`。`adminReadPromotionPreflight.satisfiedEvidenceCounts` 已包含 `routePermissionWiring/reviewerDataScope/scopedReadQuery`，当前 `blockerCounts` 只剩 `realSessionSource: 1`；`materialAccess.provider.productionReady=false`。
   - API real session source runtime seam：`ff23c8e merge: api real session source runtime seam`，包含 `9229188 feat(api): add real session source runtime seam`。`real` mode 已支持 bearer/cookie token-backed source，不 fallback `x-admin-session-*` dev header；health diagnostics 可读 `auth.sessionSource` 与 `rbac.routePermissionMetadata.details.adminReadPromotionPreflight`，但 `productionReady=false`，外部 session provider、权限配置源、完整 data scope 仍未完成。
   - 企业端 truth gate：`7a7672d merge: enterprise application interview truth gate`，包含 `e783607 test(enterprise-web): guard application interview truth boundaries`。`/applications`、`/interviews` 已锁住“已有切片/adapter/readiness，不等于投递/面试完整闭环”的口径，并去掉用户可见“平台线索跟进状态”内部口径。
   - 平台端模块矩阵：`c0fd72d merge: admin mvp module status matrix`，包含 `32d90c4`、`c8270bc`。已梳理 dashboard、审核中心、线索池、settings、risk 的 `runtime 已接/readiness/页面壳/后续债务`，防止误报全量完成。
   - 小程序模块矩阵：`8306312 merge: mp mvp module status matrix`，包含 `9740660 test(mp): guard mvp module status matrix`。已梳理职位、简历、投递、面试、残疾人认证、我的页入口的 `runtime 已接/readiness/fixture/fallback/后续债务`，防止把 dev upload/dev header/部分动作切片写成生产闭环。
   - 本批合后验证已通过：API `test/typecheck/lint/build`；企业端 `typecheck/lint/build`；平台端 `typecheck/lint/build`；小程序全量 `verify-miniapp-*` 与 `lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 13:33:55 CST`。
   - 本批合后服务刷新：API 已从主仓当前 `main` 重启到 `http://127.0.0.1:3001`，PID `58054`，`/api/v1/health` HTTP 200；企业端已从主仓当前 `main` 重启到 `http://127.0.0.1:3002`，PID `58053`，`/applications`、`/interviews`、`/jobs` HTTP 200；平台端本批无运行态改动，保留 3003 PID `10631`，`/audit/disability-certifications`、`/leads`、`/settings/logs`、`/risk` HTTP 200。
   - 三端 action/write guard 批次：`a35d060 merge: admin lead write action consumption guard`，包含 `cabcd6c test(admin-web): guard lead write action consumption` 与 `b4a32be docs(admin-web): record lead write action consumption`；`811a208 merge: enterprise application interview write action guards`，包含 `1b77e43 test(enterprise-web): guard application interview write actions`；`16304d6 merge: mp application interview action result guards`，包含 `c202391 test(mp): guard application interview action results`。
   - 本批只合入平台/企业/小程序 source guard 与端内 handoff/current-snapshot 文档，不改 API/shared-kernel，不改运行时 UI/路由/adapter 请求，不声明投递/面试/线索生产闭环完成。
   - 本批合后验证已通过：`@nuanyi/admin-web typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 13:49:55 CST`。
   - 本批无运行时代码变更，按 handoff 协议无需重启主测 3002/3003；小程序预览产物已重建。API 写事务 UOW 当时仍未合入。
   - API 写事务 UOW 与三端 readiness 批次：`e4048f8 merge: api resume lead write uow contracts`，包含 `fd2813e feat(api): add resume lead write uow contracts`；`707a0b2 merge: admin lead uow consumption readiness`，包含 `9751d83 test(admin-web): guard lead uow consumption readiness` 与 `2459b9a docs(admin-web): record lead uow readiness`；`094f891 merge: enterprise uow action refresh readiness`，包含 `d15a0c4 test(enterprise-web): guard uow action refresh readiness`；`79e6727 merge: mp action refresh readiness`，包含 `0128bd9 test(mp): guard action refresh readiness`。
   - API 本批把企业面试状态流和平台线索 assign/follow/complete 写路径接到 Prisma write UOW seam，失败会向上抛出，不伪成功；再次邀约仍未进入真实 Prisma UOW。三端本批只补 source guard/docs，锁住动作结果消费、刷新和安全文案边界。
   - 合后验证通过：API `resume-lead-prisma-write-contract`、`resume-lead-domain-structure-guard`、`resume-lead-contract`、`rbac-session-seam-contract`、`@nuanyi/api test/typecheck/lint/build`；平台端 `@nuanyi/admin-web typecheck/lint/build`；企业端 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；`git diff --check`。
   - 主仓 API 已重启到 `http://127.0.0.1:3001`，PID `97853`，`/api/v1/health` HTTP 200。平台线索 dev/memory HTTP smoke 通过：`lead-demo-1` detail 200，assign/follow/complete 均 201，状态依次为 `pending_follow`、`following`、`completed`。小程序主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 14:15:16 CST`。
   - 仍不能声明投递/面试/线索生产闭环完成：当前主仓 health 仍显示 `resumeLead.persistence=degraded`、`auth.sessionSource.productionReady=false`；真实外部 session/permission source、完整 data scope、真实 OSS/upload token/material session、再次邀约 UOW 和真实 Postgres 迁移重放仍是后续债。
   - UOW smoke checklist 与再次邀约批次：`b830f56 merge: admin lead uow smoke audit gap`，包含 `5e436be`、`2896aa0`；`aeea65d merge: enterprise action uow smoke checklist`，包含 `ef2a6e7`；`d5b04ec merge: mp action uow smoke checklist`，包含 `d20b5b7`；`ea2a63c merge: api reinvite write uow seam`，包含 `8ef1392 feat(api): add reinvite write uow seam`。
   - API 再次邀约已接入真实 Prisma write UOW seam：旧面试通过后再次邀约会新建 `pending_confirmation` 面试，并复用既有 application/status history/lead sync/interview/history 写事务；失败继续向上抛出，不返回假成功。仍不声明完整生产闭环，真实 session/RBAC/data scope、foundation audit-log、真实 OSS/upload token/material session、真实 Postgres 迁移重放仍是债务。
   - 本批合后验证通过：小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、API 目标 contract `resume-lead-prisma-write-contract` / `resume-lead-interview-contract` / `resume-lead-domain-structure-guard`、`@nuanyi/api test/typecheck/lint/build`、`git diff --check`。平台端/企业端本批已在分支侧通过各自 `typecheck/lint/build`，合入内容为 guard/docs。
   - 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `99079`，`/api/v1/health` HTTP 200。reinvite runtime smoke 通过：首轮面试 `passed`，再次邀约接口 HTTP 201，新面试状态 `pending_confirmation`。小程序主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 14:31:25 CST`。
   - RBAC permission source preflight 与三端 reinvite/readiness guard 批次：`f029e89 merge: admin rbac permission source smoke matrix`，包含 `28739be`、`98a615b`；`a5bed88 merge: enterprise reinvite smoke consumption`，包含 `7a0ff24`；`d43b28e merge: mp reinvite readiness copy guard`，包含 `362c520`；`f28ae06 merge: api rbac permission source preflight`，包含 `0193c77`。
   - API 本批新增 health-safe `rbac.routePermissionMetadata.details.realPermissionSourcePreflight`，明确 real session source 不等于 production RBAC policy source；当前 `productionReady=false`、`policySource=0`、`blockerCounts.realPermissionSource=1`，不泄露权限码、角色映射、route key、token/session raw。平台/企业/小程序本批均为 source guard/docs：平台锁住真实 permission source 只能进 adapter/view model/facade，企业锁住 reinvite 只能消费 action helper 业务 result，小程序锁住再次邀约后的 `pending_confirmation` 只通过本人态面试读路径展示。
   - 本批合后验证通过：API `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`@nuanyi/api test/typecheck/lint/build`；平台端 `@nuanyi/admin-web typecheck/lint/build`；企业端 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 14:52:24 CST`。
   - 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `47439`，`/api/v1/health` HTTP 200；health smoke 确认 `realPermissionSourcePreflight.productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`、敏感字段泄露列表为空。因平台/企业本批只改 guard/docs，不需要重启 3002/3003。
   - RBAC production policy/source readiness 批次：`fc88290 merge: api rbac production policy source port`，包含 `6ff2450 test(api): add production policy source preflight`；`498f7f2 merge: admin rbac production readiness pack`，包含 `19ce1b5`、`b34ea67`；`9cfde4b merge: enterprise rbac data scope action readiness`，包含 `4afd8aa`；`828dd1d merge: mp wechat material readiness pack`，包含 `6c440b6`。
   - API 本批新增 `ProductionPolicySourcePort`、默认 unconfigured source、local-test contract evidence 与 health-safe diagnostics adapter seam；默认 health 仍为 `realPermissionSourcePreflight.productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`，不泄露权限码、角色映射、route key、token/session raw。平台端锁住 RBAC production readiness 与 settings/logs/configs/risk 防误报；企业端锁住 jobs/applications/interviews/settings 的 data scope/action scope 消费边界；小程序锁住真实微信登录 provider 与材料上传/查看 provider readiness，继续不把 dev session/dev upload/fallback 写成生产完成。
   - 本批合后验证通过：`@nuanyi/api test/typecheck/lint/build`，`@nuanyi/admin-web typecheck/lint/build`，`@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`，最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断；主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 15:12:49 CST`。
   - 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID 见 `/tmp/nuanyi-api-3001.pid`，`/api/v1/health` HTTP 200；health smoke 确认 `productionReady=false`、`policySource=0`、`realPermissionSource=1` blocker、`contractEvidence=false`、`source=unconfigured`，敏感字段泄露列表为空。平台/企业本批只改 guard/docs，不需要重启 3002/3003。
   - RBAC data scope / audit-log preflight 批次：`6e430a6 merge: api rbac data scope audit preflight pack`，包含 `ab3d447 test(api): add rbac data scope audit preflight`；`98869af merge: admin rbac audit datascope consumption pack`，包含 `ad87e5a`、`6528010`、`54003dd`；`02e9300 merge: enterprise rbac datascope audit ux pack`，包含 `4dd4ae7`；`4f5332b merge: mp rbac session material audit pack`，包含 `bfc842f`。
   - API RBAC runtime seam 与 promotion preflight 补合入：`304fe3b merge: api rbac audit datascope runtime seams`、`eeae46c merge: api rbac promotion preflight checklist`。API 已补 foundation audit-log writer port/preflight seam、data scope runtime evidence port、real permission/data scope/audit-log promotion checklist；health 仍 `productionReady=false`、`runtimeEnforcedCounts.total=4`，真实 permission backend/config source、完整 data scope enforcement、foundation audit-log production writer 仍为 blocker。
   - 平台/企业/小程序 action result/material failed UX 补合入：`053a5ab merge: admin action result consumption guard`、`1742ea7 merge: enterprise action result consumption guard`、`2f1af78 merge: mp material session failed ux smoke`。平台 action result 只允许进安全 view model；企业 action helper 只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx`；小程序 401/403/材料失败态只显示安全中文，不暴露 token/session/header/openId/upload token/signedUrl/objectKey/auditLog/diagnostics。
   - API 本批在 health-safe diagnostics 中补 `dataScopeEnforcementPreflight` 与 `auditLogPreflight`，明确当前仍 `productionReady=false`：真实权限源未配置、企业完整 data scope enforcement 未完成、foundation audit-log production writer 未配置。平台/企业/小程序本批均为 source guard/docs，锁住审计日志、data scope、session/material 相关字段只能走 adapter/facade/view model/provider seam，不进页面散判断，不把 readiness 写成生产闭环。
   - 本批合后验证通过：API 三个目标 contract、`@nuanyi/api test/typecheck/lint/build`；平台 `@nuanyi/admin-web typecheck/lint/build`；企业 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 16:02:43 CST`。
   - 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `62531`，`/api/v1/health` HTTP 200。health smoke 确认 `realPermissionSourcePreflight.productionReady=false`、`policySource=0`、`blockerCounts.realPermissionSource=1`、`managedConfigEvidence=false`；`dataScopeEnforcementPreflight.productionReady=false`、`blockerCounts.completeDataScopeEnforcement=1`；`auditLogPreflight.productionReady=false`、`blockerCounts.foundationAuditLog=1`。
   - RBAC runtime smoke 批次：`3ea8369 merge: api rbac runtime promotion guards`，包含 `efe9add test(api): add rbac runtime promotion guards`；`169f981 merge: admin rbac runtime action smoke`，包含 `b8f0d1c`、`4f985ff`；`e89be50 merge: enterprise rbac runtime action smoke`，包含 `af96515`；`56bd7e4 merge: mp material session runtime smoke`，包含 `f7d924e`。
   - API 本批把 real permission source、data scope route promotion、audit-log action coverage 三类 runtime promotion guard 抽成 helper/contract，health-safe diagnostics 仍保持 `productionReady=false`、`runtimeEnforcedCounts.total=4`，`realPermissionBackend`、`completeDataScopeEnforcement`、`foundationAuditLog` blocker 均未消失。
   - 平台端本批新增 runtime action smoke guard，锁住企业入驻/职位/残疾证审核与线索池 assign/follow/complete/detail refresh 只能消费 adapter/view model 安全字段，settings logs/configs/risk 仍是 readiness/骨架。
   - 企业端本批新增 runtime action feedback smoke guard，锁住 jobs/applications/interviews/settings 只能消费 facade/action helper 输出，不直读 dataScope/policySource/statusCode/raw backend，不把 settings 写成生产 RBAC 完成。
   - 小程序本批新增本人态 401/403 runtime copy 与材料上传/查看 runtime smoke guard，锁住 toast/error 只使用安全中文、材料 view/upload 继续走 adapter seam，不暴露 token/session/header/openId/upload token/signedUrl/objectKey/auditLog/diagnostics。
   - 本批合后验证通过：API 三个目标 contract、`@nuanyi/api test/typecheck/lint/build`；平台 `@nuanyi/admin-web typecheck/lint/build`；企业 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 16:55:27 CST`。
   - 合后 API health smoke：`http://127.0.0.1:3001/api/v1/health` 返回健康响应；`rbac.routePermissionMetadata.productionReady=false`、`runtimeEnforced=4`、`realPermissionBackend=1`、`completeDataScopeEnforcement=1`、`foundationAuditLog=1`。这批仍不是生产级 RBAC 完成。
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
| 小习 API | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `/Users/hada6/.codex/worktrees/8cb4/MVP` | 线程 `idle`；`test/api-demo-empty-reset-smoke-coverage-20260707` 已提交 `d28c12f6` 并合入主仓 `8c3d63a2`，worktree clean；可派下一包。 |
| 小蒋 企业端 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `/Users/hada6/.codex/worktrees/dcf0/MVP` | 线程 `idle`；`feat/enterprise-company-onboarding-demo-state-ux-20260707` 已提交 `5cf3d7a7` 并合入主仓 `11de8837`，worktree clean；合后建议主仓 3002 重启。 |
| 小毛 平台端 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `/Users/hada6/.codex/worktrees/d9da/MVP` | 线程 `idle`；`test/admin-audit-demo-empty-error-state-guard-20260707` 已提交 `4dc4a339` 并合入主仓 `88f5a504`，worktree clean；合后建议主仓 3003 继续用 webpack 模式重启。 |
| 小邓 小程序 | `019f1ce4-f224-7732-8032-6c25adce874c` | `/Users/hada6/.codex/worktrees/44ee/MVP` | 当前 `test/mp-demo-job-certification-empty-state-guard-20260707` 仍 dirty，仅有未提交 `apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts`；已打回继续当前分支收尾，未完成前不派新活、不合并。 |

2026-07-06 11:52 CST 第七批合入后巡检：

1. 主仓 API 已从最新 `main` 重启到 `http://127.0.0.1:3001`，PID `80515`，`/api/v1/health` HTTP 200。
2. `rbac.routePermissionMetadata` 在 health 的 `diagnostics[]` 数组中；`adminReadPromotionPreflight.productionReady=false`，`reviewerDataScope/scopedReadQuery` 已从 blocker 移入 satisfied，当前 blocker 只剩 `realSessionSource`。
3. 平台端、企业端、小程序本批都是 guard/docs 变更，没有 runtime UI 改动；主仓 3002/3003 未因本批强制重启。小程序预览产物已刷新到 `2026-07-06 11:49:54 CST`。

旧错 cwd 线程只读，不跨目录写，不整分支合并。

## 4. 当前业务口径

1. 简历匹配状态只跟进到是否邀约面试；邀约后的待确认、已接受、未接受、待面试、已完成、面试通过、暂未通过等属于面试状态。
2. 平台投递线索池 MVP 主状态固定为：待分配、待跟进、跟进中、已完单。完单原因单独存储，后续再拼接展示为“已完单-xxx”。
3. 小程序和企业端不展示、不驱动平台线索池状态；它们只展示自身投递、简历匹配和面试进展。
4. 投递/面试当前只能称为已有切片、页面、adapter、read/write seam 和 guard；不能称“模块完整完成”或“生产闭环已收口”。企业投递动作、面试动作、平台线索动作写事务和真实 session/RBAC 仍需后续切片。
5. 企业入驻/认证：平台审核和第三方认证都由代码开关控制；MVP 默认关闭第三方认证；企业入驻主流程去掉风控复核。
6. 职位状态保留 `offline/已下架`，它不同于审核通过但未上架；已下架未编辑可再次上架，编辑后才重新审核。
7. 低优任务：职位审核通过后企业只改薪资、无障碍标签时，后续可考虑免重新审核。
8. MVP 当前验收口径：平台职位审核通过后即进入小程序公开职位流；API 内部可保留 `approved`，小程序公开 DTO 对用户投影为 `published`。

## 5. 字段字典和组件化

1. 简历最高学历源头已进入 shared-kernel：
   `初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
2. 简历工作年限源头已进入 shared-kernel：
   `应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
3. `全部` 只能是空 query/清空选择/UI 占位；`不限` 不属于求职者简历学历或工作年限枚举。
4. 字段字典同步协议路径：`docs/lead/field-dictionary-sync-protocol.md`。
5. 组件化明日任务池：审核中心通用壳、字段字典/枚举选项源、Web 筛选区、Web Tabs、状态展示组件。相关路线文档曾在组长文档分支记录，若当前 `main` 不存在 `docs/lead/componentization-roadmap.md`，以本快照和派工内容为准。

## 6. 当前待回收 / 下一步

1. 2026-07-07 当前职位收尾主线最新有效事实：主仓 `main` clean，最新提交 `a07d7f3 docs(lead): record api and enterprise merge status`，本地 `main...origin/main [ahead 80]`，未 push。
2. 已合入并生效：小程序职位列表刷新/分页 `c98d3b4`，API 职位审核任务已通过计数修复 `eed8c6e`，企业端职位详情/发布 guard `77ed786`。API `3001` 已从主仓启动，平台职位审核页当前在 `3003` 可显示 `全部 10 / 已通过 10`。
3. 当前待合：小程序详情页返工分支 `feat/mp-job-detail-closeout-after-pagination-20260707`，commit `b75f7c2`，小邓自报 worktree clean、验证全过、基于 `c98d3b4`，应进入 merge 专用门禁。
4. 平台端工位已恢复可派活：`/Users/hada6/.codex/worktrees/d9da/MVP` 停在 `fix/admin-job-audit-session-header-20260707`，但小毛已按“废弃”撤回误判修复 diff，当前 worktree clean；下一刀优先派 `ADMIN-DEV-WATCHER-HIGH-CPU-SLIM-01`，不要再围绕旧 session header 判断扩散。
5. 新增待办：`ADMIN-DEV-WATCHER-HIGH-CPU-SLIM-01`。原因：平台端默认 `next dev` / Turbopack 在主仓上空闲持续 `400%+ CPU`；同一份 main 改用 `next dev --webpack --hostname 127.0.0.1 --port 3003` 后空闲降到约 `0%~2%`。疑似 `apps/admin-web/src` 下大量 `*.typecheck.ts` source guard 与 Next 16 dev watcher/Turbopack 组合放大。任务方向：把非 runtime source guard 从 `src` 迁出到 `apps/admin-web/scripts` 或 `test/source-guards`，更新引用/验证，不改业务 runtime。
6. 当前 RBAC 合后事实仍是：`productionReady=false`、`runtimeEnforcedCounts.total=4/64`、`registryOnly=60`；`realPermissionSource`、`completeDataScopeEnforcement`、`foundationAuditLog` 仍是硬 blocker，不能报生产级 RBAC 完成。
7. 低优组件化路线继续保留：字段字典/枚举选项源、Web 筛选区、Web Tabs、跨端状态展示；不要在本轮混进业务功能分支。
8. API migration 后续风险：本地已用合同测试覆盖 migration 顺序，但尚未在真实 Postgres 空库执行完整 `prisma migrate deploy` 重放；有 Postgres/CI 后需要补一次真实迁移验证。目标库如已手工存在 jobs 相关表但 Prisma migration history 未记录，仍需按目标库实际状态制定 baseline/resolved 策略。

## 7. 恢复阅读顺序

组长新会话优先读：

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 四端 handoff 顶部摘要

只有需要追溯历史时，再读完整 `docs/lead/engineering-dashboard.md`。
