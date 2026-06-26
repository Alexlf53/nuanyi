# EW-B02 企业端登录与后台壳交接

更新日期：2026-06-26

## 最新收口自检

更新时间：2026-06-26

- 已按当前 worktree 复读 `AGENTS.md` 与本文档；`docs/tasks/enterprise-web/task-handoff.md` 当前不存在。
- `git status --short --branch` 仍显示 detached HEAD：`## HEAD (no branch)`。
- 本轮自检没有修改 `packages/shared-kernel`、`apps/api`、`apps/admin-web`、`apps/mp`。
- `packages/shared-kernel` 仍有前序 dirty 改动，继续记录为历史共享契约改动，等待老梁统一集成。
- 已复查上一轮 CR 整改：
  - 无 cookie / 无效 cookie 通过 `resolveEnterpriseMockRole` 返回 `null`，不再默认 admin。
  - `ProtectedEnterprisePage` 在无有效 mock cookie 时展示“请先登录企业端”未登录态。
  - `JobsManagementBoard` 当前位于 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`，不再位于 `enterprise-shell`。
  - `enterprise-protection.test.ts` 覆盖无 cookie 不默认 admin、HR 对 `RbacManage` 不放行。
  - mock session、手机号 mock 映射、路由权限判断、P0 页面防空白策略均已有中文短注释，注释说明业务边界和临时 mock 原因。

## 当前进度

本轮目标：收口企业端 `EW-B02`，并按组长连续巡检反馈完成 Ant Design 官方后台范式、核心路由矩阵、重复按钮和页面高度一致性整改。

当前状态：

- 企业端仍处于 detached HEAD，当前改动未提交。
- 已停止扩展真实业务功能；本轮只做企业端 UI 骨架和交接收尾。
- 问题性质已明确：此前是“AntD 组件堆叠”和壳/个别页面补救，不是按 Ant Design 后台范式建立 P0 多路由后台产品骨架。
- 已按官方 Menu/Layout 范式完成返工：`Sider theme="dark"` + `Menu theme="dark" mode="inline"`，内容区取消窄容器居中。
- 已建立企业端 P0 菜单路由矩阵，不再用通用空占位冒充核心业务页面：
  - `/dashboard` 工作台
  - `/company` 企业认证/资料
  - `/jobs` 职位管理
  - `/applications` 简历管理
  - `/interviews` 面试邀请
  - `/settings/accounts` 账号管理
  - `/settings/roles` 角色管理
- 已修复重复按钮：Shell 顶栏不再放“发布职位”；`/jobs` 保留“发布职位”作为页面主操作，`/dashboard` 改为“快捷发布职位”表示跨入口快捷操作，避免与职位管理页页头形成同屏同名主按钮。
- 已处理占位模板源头：删除未引用的 `EnterprisePlaceholderPage` 文件，避免后续继续把“标题卡 + 暂无数据”模板用于 P0 业务路由交付。
- 已完成 CR P1 整改：无有效 mock cookie 时不再默认管理员；HR 直访 RBAC 权限不放行已补测试覆盖。
- 已完成目录边界整改：`JobsManagementBoard` 已从 `enterprise-shell` 移到 `enterprise-pages`，职位管理页不再放在 shell 目录。
- 已统一页面长度策略：P0 页面根容器使用 `.enterprise-page-stack`，主体最小高度稳定，页面下半部分都有业务模块支撑。
- 本轮未修改 `packages/shared-kernel`、未修改 `apps/api`、未触碰 `apps/admin-web` / `apps/mp`。

## 已完成

### 1. EW-B02 基础切片

- 建立企业端登录页。
- 建立受保护工作台壳。
- 建立企业端导航配置与权限过滤逻辑。
- 建立管理员与 HR 两组 mock session：
  - 企业管理员：`13800000000`
  - 企业 HR：`13900000000`
- 建立无权限页。
- 增加企业端导航权限测试：
  - 管理员可见账号管理、角色管理。
  - HR 隐藏账号管理、角色管理。

### 2. 公共底座 P2 收口

- 已将 `EnterpriseSessionCompany.authStatus` 从 `string` 改为共享类型 `CompanyAuthStatus`。
- 已在 `packages/shared-kernel` 新增企业入驻认证状态枚举与元信息：
  - `CompanyAuthStatus`
  - `companyAuthStatusMetaMap`
  - `getCompanyAuthStatusMeta`
- 企业端 shell 通过共享 meta 展示入驻状态，不再在页面硬编码 `入驻状态：审核通过`。
- 已补测试覆盖企业 session 认证状态类型和 shell 展示文案来源。

说明：这是前序收口改动。本轮 P0 路由矩阵返工未继续扩大 `shared-kernel` 改动面。

### 3. Ant Design 官方后台范式返工

- 企业端已接入：
  - `antd`
  - `@ant-design/nextjs-registry`
  - `@ant-design/icons`
- 当前解析为 `antd@6.4.5`，未加入 antd v5 React 19 patch。
- `apps/enterprise-web/src/app/layout.tsx` 使用 `AntdRegistry` 包裹 `children`。
- Shell 改为标准后台布局：
  - `Layout`
  - `Sider`
  - `Header`
  - `Content`
  - `Menu`
- 侧栏改为官方 dark inline sider 方向。
- Header 调整为后台信息结构：面包屑、当前公司、入驻状态 `Tag`、账号 `Avatar` / `Dropdown`、切换账号入口。
- 内容区改为全宽后台工作区，移除窄 `max-width` 居中策略。
- 已处理 AntD v6 规范：
  - `Space orientation="vertical"`，不使用 `direction="vertical"`。
  - `Alert title`，不使用 `Alert message`。
  - 未继续使用 deprecated `List`。
  - `Statistic` 不使用 `valueStyle`。

### 4. P0 菜单路由矩阵

本轮补齐的核心业务页均为展示型 AntD 后台任务页骨架，不接真实 API，不新增共享状态/权限/DTO：

- `/dashboard`：`DashboardWorkbenchBoard`
  - 统计卡、平台提醒、待处理简历表格、最近待办、招聘推进。
- `/company`：`CompanyProfileBoard`
  - 资料概览、材料筛选、认证材料表格、审核提醒、资料规范。
- `/jobs`：`JobsManagementBoard`
  - 职位管理此前被做成通用占位页，属于不合格交付；现已切换为标准后台列表页骨架。
  - 包含页头、发布/导入按钮、数据概览、筛选区、职位 Table、操作列、审核提醒、发布规范。
- `/applications`：`ApplicationsManagementBoard`
  - 简历概览、筛选区、简历 Table、操作列、处理提醒。
- `/interviews`：`InterviewsManagementBoard`
  - 面试概览、筛选区、面试 Table、操作列、日程提醒。
- `/settings/accounts`：`AccountsManagementBoard`
  - 账号概览、筛选区、账号 Table、操作列、账号安全提醒。
- `/settings/roles`：`RolesManagementBoard`
  - 角色概览、筛选区、角色 Table、操作列、权限配置提醒。

已删除未引用的 `EnterprisePlaceholderPage` 文件。该组件是此前“标题卡 + 暂无数据”空占位问题的源头模板，本轮按 code review 优先方案删除，避免被继续当成可复用业务页模板。复核后 P0 路由和企业端源码均无 `EnterprisePlaceholderPage` 引用。

### 5. 重复按钮整改

- 问题：Shell 顶栏和 `/jobs` 页头同时出现“发布职位”，同名主按钮重复，操作层级混乱。
- 整改：
  - 已从 `enterprise-shell.tsx` 移除 Shell 顶栏“发布职位”入口。
  - `/jobs` 保留“发布职位”作为职位管理页页面级主按钮。
  - `/dashboard` 的入口文案改为“快捷发布职位”，表达工作台跨入口快捷操作，不与 `/jobs` 页头的主按钮同名。
- 复核命令：

```bash
rg '发布职位|快捷发布职位' apps/enterprise-web/src
```

结果只剩页面级命中：

```bash
apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx:              发布职位
apps/enterprise-web/src/features/enterprise-pages/dashboard-workbench-board.tsx:        primaryAction={{ label: '快捷发布职位', icon: <PlusOutlined /> }}
```

### 6. 页面长度一致性整改

- 问题：不同菜单页面切换时主体高度和底部留白不一致，有的页面半屏结束。
- 整改：
  - 新增统一页面类 `.enterprise-page-stack`。
  - P0 页面根容器统一使用该类。
  - 桌面和移动端均设置稳定最小高度：`min-height: calc(100vh - 112px)`。
  - 每个 P0 页面都补充了表格和业务提醒/规范/最近操作模块，避免首屏下半部分无意义空白。
- 浏览器验收确认：`/settings/accounts`、`/jobs` 等页面切换时主体最小高度策略一致，页面下半部分均有有效业务模块。

### 7. CR P1 收口整改

- 修复默认管理员 mock session：
  - 新增 `apps/enterprise-web/src/features/enterprise-shell/enterprise-protection.ts`。
  - `ProtectedEnterprisePage` 只接受显式 `nuanyi_enterprise_mock_role=admin/hr` cookie。
  - 无 cookie 或无效 mock cookie 时展示“请先登录企业端”未登录态，不再静默使用管理员 session。
- 补中文短注释：
  - mock session 说明当前仅用于前端开发期验证 HR/管理员边界。
  - mock 手机号映射说明不能作为真实账号识别规则。
  - 路由权限判断说明只消费 shared-kernel 权限码，不在页面写角色 if/else。
  - `.enterprise-page-stack` 注释说明用于稳定 P0 后台页高度，避免菜单切换半屏空白。
- 移动职位管理业务页：
  - 从 `apps/enterprise-web/src/features/enterprise-shell/jobs-management-board.tsx`
  - 移到 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
  - `apps/enterprise-web/src/app/jobs/page.tsx` 已改为从业务页目录导入。
- 补测试：
  - `apps/enterprise-web/src/features/enterprise-shell/__tests__/enterprise-protection.test.ts`
  - 覆盖无 cookie/无效 cookie 不解析为管理员 mock session。
  - 覆盖 HR session 对 `EnterprisePermissionCode.RbacManage` 不放行。

## 未完成

- 未接入真实后端登录接口。
- 未实现真实登录态持久化和服务端鉴权。
- 未实现账号、角色、职位、简历、面试的真实列表查询、写入和操作结果。
- 未实现后端 RBAC、审计日志、状态历史写入。
- 未清理 Next 初始化时带入的 Tailwind 相关依赖；当前企业端业务 UI 已迁为 Ant Design 组件优先，本轮未扩大到依赖清理。
- 未提交代码。

## 验证结果

### 命令验证

本轮最新执行结果：

```bash
pnpm --filter @nuanyi/enterprise-web lint
```

结果：通过，输出 `$ eslint .`。

```bash
pnpm --filter @nuanyi/enterprise-web typecheck
```

结果：通过，输出 `$ tsc --noEmit`。

```bash
pnpm --filter @nuanyi/enterprise-web exec tsc -p tsconfig.tests.json
```

结果：通过。当前企业端未配置独立 test script，本轮新增的 node:test 用例通过测试 TS 配置编译覆盖。

```bash
pnpm --filter @nuanyi/enterprise-web build
```

结果：通过。最新自检中首次在受限沙箱内运行仍因 Next 拉取 Google Fonts 失败；按权限规则提权联网重跑后通过，Next build 成功，生成路由包含：

```bash
/applications
/company
/dashboard
/interviews
/jobs
/login
/no-permission
/settings/accounts
/settings/roles
```

```bash
npx -y @ant-design/cli lint ./apps/enterprise-web/src --format json
```

结果：通过。最新自检中首次在受限沙箱内运行仍因 `connect EPERM 127.0.0.1:10808` 无法访问 npm registry；按权限规则提权联网重跑后通过：

```json
{
  "issues": [],
  "summary": {
    "total": 0,
    "deprecated": 0,
    "a11y": 0,
    "usage": 0,
    "performance": 0
  }
}
```

```bash
rg 'direction="vertical"|Alert message|valueStyle' apps/enterprise-web/src
```

结果：无命中，命令 exit 1。

```bash
rg '发布职位|快捷发布职位' apps/enterprise-web/src
```

结果：仅两个页面级命中，Shell 顶栏无命中；`/jobs` 是“发布职位”，`/dashboard` 是“快捷发布职位”。

历史验证已通过：

```bash
npx -y @ant-design/cli usage ./apps/enterprise-web/src --format json
pnpm --filter @nuanyi/shared-kernel typecheck
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/enterprise-web exec tsc -p tsconfig.tests.json
```

### 浏览器验收

浏览器入口：`http://localhost:3000/login`。

管理员账号：`13800000000` / `nuanyi-demo`。

管理员路由矩阵验收：

- 已覆盖 1440×900 和 1920×1080。
- 已覆盖：
  - `/dashboard`
  - `/company`
  - `/jobs`
  - `/applications`
  - `/interviews`
  - `/settings/accounts`
  - `/settings/roles`
- 每个路由确认：
  - 深色 inline sider 存在：`.ant-menu-dark.ant-menu-inline`。
  - 侧栏菜单选中正确。
  - 页面不是空占位：`hasPlaceholderEmpty=false`。
  - 页面包含统计、筛选、Table、提醒/规范等业务模块。
  - 页面内容宽度在 1440 下约 `1184px`，在 1920 下约 `1664px`，不再是窄容器居中。
  - `.enterprise-page-stack` 最小高度在 1440×900 下为 `788px`，在 1920×1080 下为 `968px`。
  - `/jobs` 只出现一个“发布职位”，且 Shell 顶栏没有“发布职位”。
  - `/dashboard` 的职位发布入口为“快捷发布职位”，不是和 `/jobs` 页头同名的主按钮。
  - 浏览器页面 warning/error 日志为空。

HR 账号：`13900000000` / `nuanyi-demo`。

HR 权限验收：

- HR 下 `/dashboard`、`/company`、`/jobs`、`/applications`、`/interviews` 可访问。
- HR 侧栏隐藏账号管理/角色管理：`hasAccountsMenu=false`，`hasRolesMenu=false`。
- HR 直接访问 `/settings/accounts` 与 `/settings/roles` 进入无权限页。
- HR 路由浏览器 warning/error 日志为空。

截图已保存用于复看：

- `docs/tasks/EW-B02/screenshots/dashboard-1440x900.png`
- `docs/tasks/EW-B02/screenshots/company-1440x900.png`
- `docs/tasks/EW-B02/screenshots/jobs-1440x900.png`
- `docs/tasks/EW-B02/screenshots/applications-1440x900.png`
- `docs/tasks/EW-B02/screenshots/interviews-1440x900.png`
- `docs/tasks/EW-B02/screenshots/settings-accounts-1440x900.png`
- `docs/tasks/EW-B02/screenshots/settings-roles-1440x900.png`
- `docs/tasks/EW-B02/screenshots/dashboard-full-1920x1080.png`
- `docs/tasks/EW-B02/screenshots/jobs-full-1920x1080.png`
- `docs/tasks/EW-B02/screenshots/settings-accounts-full-1920x1080.png`

截图覆盖说明：

- 1440×900：7 个 P0 路由均已有逐路由截图。
- 1920×1080：已做 DOM 指标逐路由验收；当前保存的 full-page 复看截图只有 `/dashboard`、`/jobs`、`/settings/accounts`。
- 尚未保存 1920×1080 full-page 复看截图的路由：`/company`、`/applications`、`/interviews`、`/settings/roles`。

说明：浏览器插件外层曾出现 Statsig 网络超时日志，这是 Codex/browser runtime 外部日志；页面 `tab.dev.logs({ levels: ['warn','error','warning'] })` 返回为空。

## 风险

- 当前处于 detached HEAD：`git status --short --branch` 显示 `## HEAD (no branch)`。
- 当前改动未提交。
- 前序企业端开发已修改 `packages/shared-kernel`，且组长已提示平台端也有并行改动；后续需要统一做 shared-kernel 集成。
- 本轮 P0 路由矩阵没有继续修改 `packages/shared-kernel`、没有修改 `apps/api`。
- 本轮 code review 收口只改企业端 UI 和 handoff；未修改 `packages/shared-kernel`、`apps/api`、`apps/admin-web`、`apps/mp`。
- 当前所有 P0 页面数据均为展示型 mock，没有接真实 API；后续真实状态、权限、DTO 和流程规则必须回到公共底座和后端契约。
- 当前登录和权限仍是 mock session，只适合企业端前端壳与路由权限验证；本轮已阻断无 cookie 默认管理员，但真实鉴权仍未接入。
- 业务页内 mock rows、columns、状态色 map 仍未拆分；该项按 CR 结论作为后续 P2。
- 浏览器截图文件为本轮验收证据，如组长不希望保留截图文件，可后续按仓库规范逐个明确路径删除，不做批量删除。

## 下一步

建议暂停继续企业端功能开发，先由组长统一收口：

1. 集成企业端与平台端并行修改过的 `shared-kernel` 权限、状态和 DTO。
2. 明确 `CompanyAuthStatus` 是否保留为企业认证独立状态，或合并到未来通用审核状态模型。
3. 确认 P0 路由矩阵 UI 骨架通过后，再进入真实接口和业务流：
   - 企业认证资料链路：`EW-B06`
   - 职位管理真实 CRUD：`EW-D01`
   - 简历处理与面试邀约：后续企业端业务切片
4. 单独决定是否清理 Tailwind 初始化依赖，避免和本轮 UI 骨架整改混在一起。

## 最近修改文件

### 企业端应用

- `apps/enterprise-web/package.json`
- `apps/enterprise-web/tsconfig.json`
- `apps/enterprise-web/tsconfig.tests.json`
- `apps/enterprise-web/src/app/layout.tsx`
- `apps/enterprise-web/src/app/globals.css`
- `apps/enterprise-web/src/app/page.tsx`
- `apps/enterprise-web/src/app/login/page.tsx`
- `apps/enterprise-web/src/app/dashboard/page.tsx`
- `apps/enterprise-web/src/app/company/page.tsx`
- `apps/enterprise-web/src/app/jobs/page.tsx`
- `apps/enterprise-web/src/app/applications/page.tsx`
- `apps/enterprise-web/src/app/interviews/page.tsx`
- `apps/enterprise-web/src/app/no-permission/page.tsx`
- `apps/enterprise-web/src/app/settings/accounts/page.tsx`
- `apps/enterprise-web/src/app/settings/roles/page.tsx`

### 企业端组件

- `apps/enterprise-web/src/features/enterprise-session/enterprise-session.ts`
- `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
- `apps/enterprise-web/src/features/enterprise-shell/protected-page.tsx`
- `apps/enterprise-web/src/features/enterprise-shell/no-permission-panel.tsx`
- `apps/enterprise-web/src/features/enterprise-shell/dashboard-summary-cards.tsx`
- `apps/enterprise-web/src/features/enterprise-shell/enterprise-protection.ts`
- `apps/enterprise-web/src/features/enterprise-shell/__tests__/enterprise-shell-status.test.ts`
- `apps/enterprise-web/src/features/enterprise-shell/__tests__/enterprise-protection.test.ts`
- `apps/enterprise-web/src/features/enterprise-pages/page-section.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/dashboard-workbench-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/company-profile-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
- `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
- `apps/enterprise-web/src/features/navigation/enterprise-navigation.ts`
- `apps/enterprise-web/src/features/navigation/__tests__/enterprise-navigation.test.ts`

### 本轮删除

- `apps/enterprise-web/src/features/enterprise-shell/page-placeholders.tsx`
- `apps/enterprise-web/src/features/enterprise-shell/jobs-management-board.tsx`

### 共享契约前序改动

- `packages/shared-kernel/package.json`
- `packages/shared-kernel/src/contracts/index.ts`
- `packages/shared-kernel/src/meta/index.ts`
- `packages/shared-kernel/src/permissions/index.ts`
- `packages/shared-kernel/src/status/index.ts`
- `packages/shared-kernel/src/__tests__/enterprise-session-contract.test.ts`

### 文档、锁文件和验收截图

- `docs/tasks/enterprise-web-prep/task-spec.md`
- `docs/tasks/enterprise-web-prep/task-handoff.md`
- `docs/tasks/EW-B02/task-spec.md`
- `docs/tasks/EW-B02/task-handoff.md`
- `docs/tasks/EW-B02/screenshots/*.png`
- `pnpm-lock.yaml`

## 未触碰范围

- 本轮未修改 `packages/shared-kernel`。
- 本轮未修改 `apps/api`。
- 未修改 `apps/mp`。
- 未修改 `apps/admin-web`。
- 未新增小程序端或平台端功能。
