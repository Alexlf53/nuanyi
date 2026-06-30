# 企业端开发交接

更新日期：2026-06-30

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；不替小蒋声明任务完成。企业端最终完成状态仍以小蒋更新本文件后的 handoff 为准。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f01da-b2bd-7592-88a0-b17e49c5acf6` |
| 主目录 | `apps/enterprise-web` |
| 当前主线 | 职位发布与职位审核 |
| 当前任务 | `EW-JOB-DETAIL-DRAWER-01` |
| 任务状态 | 已完成职位详情 Drawer 状态区与字段顺序调整；验证通过，待提交 |

## 2026-06-30 `EW-JOB-DETAIL-DRAWER-01` 职位详情 Drawer 字段顺序小修

本轮按用户反馈修企业端职位详情 Drawer 展示，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - “查看职位”Drawer 右上角新增状态区：审核状态继续使用现有“彩色圆点 + 文案”，上下架状态使用低噪音普通文本。
   - 从详情表格中移除审核状态、上下架状态，避免状态插在字段顺序中间。
   - 详情字段顺序对齐发布/编辑职位表单：职位名称、经验要求、学历要求、最低薪资、最高薪资、工作城市、详细地址、无障碍适配、职位详情。
   - 工作城市按省/市/区三级路径展示；无障碍适配按当前 adapter record 的标签数组展示。
   - 页面仍只消费 `job-management-adapter.ts` 返回的记录字段，未把 mock 数据写回页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 本轮只调整详情 Drawer 展示层；真实 API 若后续字段名变化，仍需在 adapter 层统一映射。
2. 当前详情中投递数、更新时间、驳回原因未按用户本轮字段顺序展示；如产品仍需要这些辅助信息，应另设低噪音信息区，避免混入主字段顺序。

## 2026-06-30 `EW-SHELL-SIDEBAR-FIX-01` 企业端通用 sidebar 固定

本轮按用户反馈修企业端后台通用骨架，不改企业认证/职位业务逻辑，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
   - 去掉左侧 sidebar 底部账号区 Avatar/icon，只保留账号姓名和权限文字。
2. `apps/enterprise-web/src/app/globals.css`
   - 企业端 shell 桌面端固定为 `100vh` 骨架，避免页面内容滚动时左侧菜单跟着滚动。
   - 桌面 sidebar 设为 sticky 满视口高度，菜单区自身可滚动，底部账号信息固定在 sidebar 内部底部区域。
   - 内容区改为独立纵向滚动；移动端恢复普通文档流，保留顶部横向导航。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 本轮未做跨浏览器视觉截图，只做构建和静态验证；若用户继续反馈移动端或极窄桌面菜单行为，可单独补浏览器回归。
2. `.enterprise-sticky-actions` 仍按桌面 sidebar 宽度预留 `left: 256px`，当前未改业务页底部冻结按钮逻辑。

## 2026-06-30 `EW-JOB-LIST-UI-05` 职位发布抽屉字段顺序与企业地址联动

本轮继续按用户截图反馈收口企业端职位发布抽屉，并同步企业认证地址字段口径。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 发布/编辑职位抽屉字段按 7 行重新排列：职位标题；经验要求/学历要求；最低薪资/最高薪资；工作城市；详细地址；无障碍适配；职位详情。
   - 工作城市改为 AntD `Cascader` 三级选择器，提交时在页面边界拆为 `province/city/district` 后交给 `job-management-adapter`。
   - 新增职位时默认使用企业认证 mock 的注册省市区、详细地址和无障碍适配标签；编辑职位时仍按职位自身数据回填。
   - 职位详情抽屉将“工作地址”展示文案改为“详细地址”。
2. `apps/enterprise-web/src/features/enterprise-pages/company/**`
   - 企业认证基本信息将原“注册地址”文本字段拆为：`注册地址` 省/市/区三级选择器 + `详细地址` 文本字段。
   - `CompanyOnboardingFormValues` 新增 `registeredRegion: string[]`；OCR/mock 初始化、驳回字段清错、只读展示和 API adapter mapping 已同步。
   - 当前真实 API 仍只有 `registeredAddress` 字符串，企业端 adapter 临时将 `registeredRegion + address` 组合提交；读取旧字符串时仅做保守拆分。
3. 文档同步：
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：企业注册地址改为省/市/区三级选择，职位地址展示口径改为详细地址。
   - `docs/prd/2026-06-26-业务对象字段字典.md`：企业注册地址改为三级选择，职位地址字段展示改为详细地址。
   - `docs/prd/2026-06-26-三端页面字段清单.md`：企业端新增/编辑职位字段改为详细地址，工作城市使用省/市/区三级选择。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 城市/省市区数据当前仍是企业端本地小集合，仅用于页面验收；真实应接中国城市列表接口/字典服务。
2. 企业认证 API 当前仍以 `registeredAddress` 字符串承接，后续 shared-kernel/API 若拆为结构化地址，需要移除 adapter 内临时组合/拆分。
3. “新增职位默认企业注册地址/无障碍适配”当前来自企业端 mock 常量；真实应读取当前企业认证资料 current profile。

## 2026-06-30 `EW-JOB-LIST-UI-04` 职位操作列与发布抽屉字段补齐

本轮继续按用户截图反馈收口企业端职位管理页，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 将“发布职位”按钮放到职位列表卡片右上角，去掉原提示文案。
   - 列表操作按钮去掉 icon，并将操作列宽度从 220 缩到 148。
   - 发布职位抽屉的“保存草稿 / 提交审核”移动到底部 footer，居中固定展示。
   - 新增工作年限、学历要求、无障碍适配字段；工作年限和学历要求按字段字典口径使用枚举下拉。
   - 工作城市改为省 / 市 / 区选择控件；当前先使用企业端本地候选项承接 UI 验收，等待真实中国城市列表接口接入。
   - 薪资范围拆为最低薪资、最高薪资数值选择；当前用 AntD `InputNumber` 模拟轮盘式起止选择，提交给 adapter 时重新合成为 `salaryText`。
   - “职位工作地址”改为“详细地址”。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 扩展 mock record/draft input 支持省市区、薪资上下限、工作年限、学历要求、无障碍适配标签，保证保存草稿、提交审核和编辑回填不只停留在 UI 标签。
   - 页面仍只通过 adapter 保存和加载职位数据，未把 mock 数据写回页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 工作城市真实来源应为中国城市列表接口；本轮仅用企业端本地选项完成页面交互验收。
2. 薪资“轮盘”当前用 Web 端数值选择模拟，真实统一控件需等产品/组件口径。
3. 新增字段已进入企业端 adapter mock input，但真实 API DTO/shared-kernel 职位契约仍未最终收口，联调前需做字段映射复核。

## 2026-06-30 `EW-JOB-LIST-UI-03` 职位列表状态与筛选口径小修

本轮继续按用户截图反馈收口职位管理页列表区，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 将“发布职位”按钮移动到职位列表卡片右上角，替换原“状态与可执行动作以后端返回为准”提示文字。
   - 去掉搜索区“上架状态”下拉框，只保留职位关键词和审核状态筛选。
   - 列表列从“审核 / 上架状态”拆为 `审核状态`、`上架状态` 两列。
   - 审核状态展示改为“彩色圆点 + 文案”：审核驳回红色、审核通过绿色、待审核黄色、草稿灰色。
   - 上架状态改为普通文本，不再使用多彩 Tag。
   - 展示文案由“未上架”改为“待上架”；adapter 内部 `not_published` key 未改，避免影响真实 API 映射。
2. 文档同步：
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：`publish_status` 展示口径改为“待上架、已上架、已下架”。
   - `docs/prd/2026-06-26-业务对象字段字典.md`：上下架状态展示口径改为“待上架、已上架、已下架”。
   - `docs/prd/2026-06-26-三端页面字段清单.md` 未检出“未上架”残留，本轮无需修改。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 本轮只改展示文案和企业端页面呈现，不改 shared-kernel/API 枚举。
2. `not_published` 仍是企业端 adapter 内部状态 key；真实接口最终应由 shared-kernel/API 的 `JobStatus` 与展示元信息统一。
3. 当前 Tabs 仍是 mock 页面验收口径下的前端本地过滤；真实 API 分页模式需要改为服务端查询/统计。

## 2026-06-30 `EW-JOB-MOCK-PAGE-UI-02` 职位页布局与上架状态筛选小修

本轮按用户截图反馈调整企业端职位管理页，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 去掉页头说明文案、页头“导入职位”按钮、四个概览卡片、右侧“审核提醒”和“发布规范”区域。
   - 按后续截图反馈，同步去掉顶部 `企业端 / 职位管理` 面包屑与“职位管理”标题卡片。
   - 将“发布职位”按钮移动到搜索栏右侧。
   - 列表上方增加按上架状态分类的 Tabs：`全部`、`待上架`、`已上架`、`已下架`、`草稿`。
   - `审核通过`、`待平台审核` 归入 `待上架`；`审核驳回` 归入 `已下架`；`草稿` 作为上架状态分类单独展示。
   - 搜索区“职位状态”改为“上架状态”，并补充显式 `全部` 选项。
   - 审核状态下拉移除 `草稿`，补充显式 `全部` 选项。
   - 页面仍只通过 `job-management-adapter.ts` 拉取职位数据；Tab 为 mock 页面展示筛选，不写入真实 API 状态机。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 当前 Tab 分类是用户验收口径下的企业端 mock 展示逻辑，真实职位状态与可执行动作仍需等 shared-kernel/API 契约收口。
2. “审核驳回归入已下架”是页面分类展示，不代表后端状态等同已下架。
3. Tab 当前为前端本地过滤；真实 API 分页模式下会出现统计/分页不一致风险，API 模式必须改成由 adapter 传递服务端查询条件并消费服务端统计。
4. 当前本地服务默认 mock 数据；真实 API 切换仍按 `EW-JOB-API-ADAPTER-02` 的环境变量方式执行。

## 2026-06-30 `EW-JOB-API-ADAPTER-02` 企业端职位 adapter API 切换准备

本轮目标是在现有职位 mock 页面基础上，把企业端 adapter 往“可切真实 API”推进一小刀；页面默认仍为 mock，只有显式配置环境变量才走真实 API。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api` 开关；未配置或非 `api` 时继续使用 adapter/dev fixture mock。
   - 复用企业入驻 adapter 的 API base 口径：`NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL`，自动归一到 `/api/v1`；未配置时走同源 `/api/v1`。
   - GET/POST 请求统一带 `x-enterprise-session-company-id`、`x-enterprise-session-account-id`。
   - 新增真实 API 路径边界：
     - `GET /api/v1/enterprise/jobs`
     - `GET /api/v1/enterprise/jobs/:jobId`
     - `POST /api/v1/enterprise/jobs/drafts`
     - `POST /api/v1/enterprise/jobs/:jobId/submit`
     - `POST /api/v1/enterprise/jobs/:jobId/publish`
     - `POST /api/v1/enterprise/jobs/:jobId/offline`
   - API `draft/pending_audit/audit_rejected/approved/published/offline` 集中映射到当前页面展示模型；后续应改为直接消费 shared-kernel `JobStatus` 和动作元信息。
   - `salaryText` 到 `salaryMin/salaryMax` 只支持 `5-7K` 这类范围格式；无法稳妥解析时在 adapter 抛中文错误，不把不确定字段硬塞给 API。
   - 列表/详情请求使用 `cache: 'no-store'` 和 cache busting，避免提交后状态陈旧。

未触碰：

1. 未改页面组件调用方式，页面仍只调用 adapter，未直接 fetch。
2. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
3. 未移除 mock 页面验收能力；mock 仍只在 adapter/dev fixture 层。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

真实 API 切换方式：

1. 默认：不配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE`，`/jobs` 继续走 mock 页面验收数据。
2. API 模式：配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api`，并按环境配置 `NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL`。

风险和后续：

1. 职位 API DTO 尚未进入 shared-kernel，本轮 adapter 内部类型只是对小习当前接口口径的企业端映射准备。
2. 当前企业端表单字段仍是 mock 页面最小字段，真实生产所需的招聘人数、经验/学历、福利、无障碍标签、地图经纬度、附件等字段未接入。
3. `salaryText` 解析只支持简单 K 范围；真实 API 最终若要求结构化薪资控件，需要前端表单再拆字段。
4. 状态和可执行动作仍在 adapter 计算，真实契约落地后应迁移为 shared-kernel/API 返回的 `JobStatus` 与 action metadata。

## 2026-06-30 `EW-JOB-MOCK-PAGE-01` 企业端职位发布 mock 页面

本轮目标是先交一版可页面测试的企业端职位管理 mock 版，让用户能尽早验收列表、创建/编辑、状态展示和操作反馈；不等待职位 API 完全落地，但页面不得直接硬编码业务数据。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增企业端职位 adapter/dev fixture 边界。
   - 暂定 adapter-local 状态：`draft`、`platform_pending`、`approved`、`rejected` 与 `not_published`、`published`、`offline`。
   - 提供 `listEnterpriseJobs`、`getEnterpriseJob`、`saveEnterpriseJobDraft`、`submitEnterpriseJobForReview`、`publishEnterpriseJob`、`unpublishEnterpriseJob`。
   - mock 数据覆盖草稿、待平台审核、审核驳回、审核通过且已上架、审核通过且已下架。
   - 所有操作都会读取企业 session context；真实 API 接入时在此处切换请求、header、DTO mapping。
2. `apps/enterprise-web/src/app/jobs/page.tsx`
   - `/jobs` 通过 `ProtectedEnterprisePage` render function 把当前企业 session 传入职位页面。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 移除页面内硬编码职位列表，改为只通过 adapter 加载和操作。
   - 增加职位筛选、列表状态、详情 Drawer、创建/编辑 Drawer、保存草稿、提交审核、审核通过后上架、已上架下架二次确认。
   - 提交审核、上下架等操作后重新调用列表 adapter 刷新，避免企业入驻曾出现的 stale 状态问题。
   - API 未就绪边界以页面 info alert 和 handoff 说明呈现，不把 mock 当真实联调结果。

未触碰：

1. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
2. 未新增真实职位 DTO/状态到公共底座；当前状态类型是企业端 adapter-local mock 口径，等待 shared-kernel/API 最终契约。
3. 未恢复页面本地职位 mock；mock 数据只在 adapter/dev fixture 层。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

页面测试准备：

1. 启动企业端本地服务后打开 `/jobs`。
2. 当前页面依赖企业端 mock 登录 session；可验收职位列表、筛选、发布职位 Drawer、保存草稿、提交审核、查看详情、上架、下架确认。
3. 给用户测试地址前仍需确认本地服务已启动且 `/jobs` 非 404/500。

风险和后续：

1. 职位真实 API/DTO 尚未接入，本轮不是端到端真实联调。
2. adapter-local 状态与动作需要在 shared-kernel/API 职位契约落地后替换，避免长期端内状态机。
3. mock fixture 为内存数据，刷新页面或热更新后会回到初始数据。
4. 职位表单当前只覆盖页面验收最小字段，地图选点、无障碍配置、附件、审核任务流、投递联动等待真实 API 切片。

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

### `EW-COMPANY-ONBOARDING-E2E-01` 企业入驻闭环复核准备

当前状态：

1. 老梁已同步：`6c8bdff fix(enterprise-web): pass session into company onboarding` 已在主集成 worktree cherry-pick 为 `25130b0`，主集成已通过 shared-kernel/API/企业端/平台端验证。
2. 本 worktree 仅作为企业端 E2E 准备环境；本轮不直接给用户测试地址，不修改主测试环境。

复核范围：

1. 企业端提交入驻资料后展示提交成功页。
2. 提交成功页点击“确定”必须通过 adapter 重新 GET current，不允许本地直接切状态。
3. 平台驳回后，企业端 GET current 展示驳回原因，并保留上次提交表单内容用于重新提交。
4. 平台审核通过后，企业端 GET current 刷新为通过态。

复核边界：

1. 不恢复 `companyAuthMock` 或其他页面本地入驻 mock。
2. 不绕过 `company-onboarding-api-adapter.ts` 直接在页面 fetch。
3. 若发现必须改代码，只做企业端最小 hunk，验证通过后单独 commit。
4. 给用户测试地址前，必须先确认企业端服务启动、`/company` 非 404/500，并明确 API 依赖状态。

待执行验证：

1. 静态搜索：确认无 `companyAuthMock`、旧 `contactName/contactPhone/reviewStatus`、旧 `x-company-id` 回流。
2. 命令验证：`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build`。
3. 浏览器/API 复核：仅在老梁确认可用环境后执行，不改主测试环境。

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
