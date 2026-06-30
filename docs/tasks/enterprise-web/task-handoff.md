# 企业端开发交接

更新日期：2026-06-30

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；不替小蒋声明任务完成。企业端最终完成状态仍以小蒋更新本文件后的 handoff 为准。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f01da-b2bd-7592-88a0-b17e49c5acf6` |
| 主目录 | `apps/enterprise-web` |
| 当前主线 | 企业入驻审核闭环 |
| 当前任务 | `EW-INTEGRATION-GUARD-01` |
| 任务状态 | 进行中；本轮在干净 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/enterprise-onboarding-closeout` 做企业入驻收尾守卫，不启动职位线 |

## 2026-06-30 小蒋负责人刷新

### `EW-INTEGRATION-GUARD-01` 企业入驻切片迁移守卫

本轮目标是确认新干净 worktree 是否已吸收旧企业端 worktree 的必要企业入驻 current 收口，并只补最小企业端 hunk。

结论：

1. 新 worktree 开工前 `git status --short` 为空，环境干净。
2. 文件级只读比对旧 worktree `/Users/hada6/.codex/worktrees/678b/MVP` 后确认：
   - `company-onboarding-api-adapter.ts` 已有 `sessionContext` 必传，不再有 adapter 内 `company-1/account-admin` fallback。
   - GET current 已使用 `cache: 'no-store'` 与 `?_=${Date.now()}` cache busting。
   - GET/PUT 均通过 `x-enterprise-session-company-id`、`x-enterprise-session-account-id` 注入企业 session header。
   - 提交 payload 的 `adminMobile` 来自 `session.account.phone`。
   - 成功页“确定”已调用 `getCurrentCompanyOnboarding(sessionContext)` 重新 GET current，没有本地直接切状态。
   - 搜索未发现 `companyAuthMock`、旧 `contactName/contactPhone/reviewStatus`、旧 `x-company-id` 回流。
3. 发现并修复一处企业端最小缺口：`/company` 页面虽已准备 sessionContext adapter，但 `CompanyProfileBoard` 仍直接使用 `enterpriseAdminMockSession`。本轮改为由 `ProtectedEnterprisePage` 把当前 session 透传给 `CompanyProfileBoard`，避免企业入驻页绕过当前登录 session。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-shell/protected-page.tsx`
   - `children` 支持 `(session: EnterpriseSession) => ReactNode`。
   - 渲染内容时将当前 `EnterpriseSession` 传给函数子节点。
2. `apps/enterprise-web/src/app/company/page.tsx`
   - `/company` 使用 render function，把 `session` 传入 `CompanyProfileBoard`。
3. `apps/enterprise-web/src/features/enterprise-pages/company-profile-board.tsx`
   - 删除直接导入/使用 `enterpriseAdminMockSession`。
   - 改为通过 props 接收 `EnterpriseSession` 并传给 `useCompanyOnboardingFlow`。

未触碰：

1. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
2. 未整分支 merge，未从旧 worktree 整目录复制。
3. 未恢复页面本地 mock 入驻数据，未绕过 adapter。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；构建时 Next.js 提示 worktree 与主仓存在多个 lockfile/workspace root 推断 warning，不影响本轮构建结果。

风险：

1. 企业端登录模块仍是开发期 mock session，`enterprise-session.ts` 中保留 `company-1/account-admin` 作为登录身份来源；本轮只确保企业入驻页使用当前登录 session，不直接使用管理员 mock 常量。
2. Logo/营业执照仍是企业端 mock file object，等待后续 `ENTERPRISE-FILE-UPLOAD-01` 接真实文件 API。
3. 端到端“企业提交 - 平台审核最新 auditTask - 企业端刷新 current”仍需后续 `COMPANY-ONBOARDING-E2E-01` 联合复验。

## 组长集成备注

2026-06-29 20:12，老梁按用户反馈完成企业认证页布局对齐：

1. 企业认证详情页内容区向平台端审核详情页对齐，居中展示并限制最大宽度。
2. 企业只读资料从松散两列文本改为浅底字段块网格。
3. 证照信息标题统一为“证照信息/材料信息”，文件块样式和字段卡片保持一致。
4. 移动端字段网格降为单列，底部固定操作区保留。
5. 本轮未触碰 API、shared-kernel、Prisma、权限、DTO 或审核状态机。

验证结果：

1. `pnpm --filter @nuanyi/enterprise-web lint` 通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck` 通过。
3. `pnpm --filter @nuanyi/enterprise-web build` 通过。

风险：

1. 当前工作区仍有历史未提交改动：`next.config.ts`、`company-onboarding-api-adapter.ts`、`company-onboarding-constants.ts` 以及 `basic-info-card.tsx` 中的信用代码校验相关 hunk。
2. 本次提交只应包含布局相关 hunk；历史改动需后续单独收口，避免和 UI 布局提交混在一起。

## 当前任务

小蒋只处理企业端，不改平台端、API、小程序或公共底座。当前验收点：

1. 去掉企业认证页标红字体提醒逻辑。
2. 代码层面移除“撤回审核”按钮，并同步清理状态机/按钮判断。
3. 驳回后企业端保留上次提交的信息，不清空表单。
4. 企业端提交和刷新只通过 adapter 接 API，不恢复页面本地 mock 入驻数据。
5. 企业端展示时间统一 `YYYY-MM-DD HH:mm:ss`。
6. 提交入驻时按 `企业管理员手机号 + 统一社会信用代码 + 企业全称` 口径对齐 API。

## 公共底座和契约

涉及企业入驻状态、DTO、日志、字段校验或权限时，先看：

1. `docs/lead/company-onboarding-review-flow.md`
2. `packages/shared-kernel`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`

企业端不得在页面里新增另一套审核状态文案、终态判断或权限 if/else。

## 最近负责人交接摘要

小蒋上一次写入本文档的负责人 handoff 仍停留在 2026-06-26 的 `EW-B02 企业登录与工作台壳` 阶段，记录过企业端 AntD 后台壳、mock session、权限导航、静态验证和浏览器验收。该记录已落后于 2026-06-29 的企业入驻 API 联调主线。

历史细节不再放入默认上下文；如需追溯，查看 git 历史或旧任务目录：

1. `docs/tasks/EW-B02/task-handoff.md`
2. `docs/tasks/enterprise-web-prep/`

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 本文件负责人 handoff 落后于 dashboard | 小蒋完成当前任务前必须刷新本文档。 |
| API 仍是 dev/in-memory 联调 | 企业端只能按 adapter 边界接入，不能把内存 fixture 当生产语义。 |
| 撤回按钮和驳回态规则容易残留 | 完成前必须搜索相关文案和状态判断。 |
| session/RBAC 未真实接入 | 不在企业端临时补权限规则，记录后续真实 session 替换点。 |

## 完成前门禁

小蒋声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、API、其他端。
3. 验证命令和结果。
4. 浏览器验收路径、账号入口、依赖 API 状态。
5. 未完成事项和风险。

测试地址给用户前，必须先确认本地服务已启动、页面不是 404/500、依赖 API 可用或已明确说明。
