# ADMIN-PREP 平台端开发准备交接

更新日期：2026-06-26
状态：平台端重新启动，已完成 `ADMIN-02` 前置的 Ant Design 多路由后台骨架返工

会话角色：

1. 当前平台端会话叫“小毛”。
2. 组长会话叫“老梁”。

## 当前进度

本轮目标：修复“单页后台壳冒充多路由产品骨架”的问题，并补上平台端必须遵守的两个 UI 质量门：避免 Shell 与页面页头重复同名业务按钮、统一不同菜单页面的最小高度和纵向布局节奏。在不接真实 API、不扩展 shared-kernel 的前提下，为 `apps/admin-web` 建立平台端 P0 菜单路由矩阵，并完成每个核心路由的 1440 / 1920 浏览器验收。

当前状态：

1. `ADMIN-01 平台端共享契约预备` 已完成。
2. `shared-kernel` 跨端兼容修复已完成。
3. `apps/admin-web` Ant Design 基础接入已完成。
4. 已按二次巡检要求修复 AntD v6 `Space direction="vertical"` 弃用问题。
5. 已将原来的单页后台壳返工为 AntD 标准多路由后台骨架；未开始 `ADMIN-02` 真实登录、API 或权限联调。
6. 当前工作区仍处于 detached HEAD：`## HEAD (no branch)`。
7. 当前改动未提交。

## 已完成

1. 阅读并遵守：
   - `AGENTS.md`
   - `README.md`
   - `agent.md`
   - `docs/architecture/public-foundation.md`
   - `docs/checklists/public-foundation-adoption.md`
   - `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`
   - `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
   - `docs/tech/2026-06-25-暖益MVP技术方案.md`
   - `docs/tech/2026-06-26-暖益MVP任务拆解.md`
2. 新增平台端准备任务文档：
   - `docs/tasks/ADMIN-PREP/task-spec.md`
   - `docs/tasks/ADMIN-PREP/task-handoff.md`
3. 新增 `ADMIN-01` 实施计划：
   - `docs/superpowers/plans/2026-06-26-admin-shared-contracts.md`
4. 在 `packages/shared-kernel` 补齐平台端 P0 首批共享契约：
   - 审核类型、审核状态、投递状态、线索状态、风险等级和风险动作。
   - 审核、投递、线索、风险展示元信息和 `getStatusMeta`。
   - 平台角色、平台权限码、权限定义和角色默认权限预设。
   - 通用 API 响应、错误响应、分页查询、日期范围、分页列表响应。
5. 增加类型级覆盖：
   - `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
   - 断言普通审核员不包含客服代录权限。
6. 修复 shared-kernel 跨端兼容：
   - 恢复 `applicationStatusLabelMap` 兼容导出，供企业端初始化页继续使用。
   - 保留 `PermissionCodes.JobRead` / `PermissionCodes.JobWrite` 兼容旧初始化示例。
   - 在 `packages/shared-kernel/README.md` 说明旧权限码是兼容项，不代表企业端正式权限契约。
7. 完成平台端 Ant Design 基础接入：
   - `apps/admin-web` 新增 `antd`、`@ant-design/nextjs-registry`、`@ant-design/icons`。
   - 当前解析版本：`antd@6.4.5`、`@ant-design/nextjs-registry@1.3.0`、`@ant-design/icons@6.2.5`。
   - 未添加 `@ant-design/v5-patch-for-react-19`，原因是当前安装的是 antd v6，不是 antd v5。
   - `apps/admin-web/src/app/layout.tsx` 使用 `AntdRegistry` 包裹应用。
   - 新增 `apps/admin-web/src/app/antd-provider.tsx`，集中配置 `ConfigProvider`、`App` 和 AntD token。
   - 初始化页已切换到 AntD `Layout`、`Menu`、`Card`、`Tag`、`Badge`、`Button`、`Typography` 等组件。
8. 修复 AntD v6 小问题：
   - 将 `apps/admin-web/src/app/page.tsx` 中 3 处 `Space direction="vertical"` 改为 `Space orientation="vertical"`。
   - 已用 `rg 'direction="vertical"' apps/admin-web` 确认无残留。
9. 已完成 AntD 标准后台壳整理：
   - 使用 `Layout`、`Sider`、`Header`、`Content`、`Menu`、`Breadcrumb`、`Card`、`Statistic`、`Table`、`Tag`、`Badge`、`Button`、`Typography`。
   - 侧边导航改为 `Sider theme="dark"` + `Menu theme="dark" mode="inline"`。
   - 内容区取消窄居中策略，后台内容按 `Row` / `Col` / `Card` / `Table` 铺开。
   - 页面保留平台语义：工作台、审核中心、投递线索池、风控中心、系统设置、角色权限、操作日志、系统配置。
   - 运营提醒从 antd v6 deprecated `List` 改为紧凑 `Table`，避免 dev overlay warning。
   - `Statistic valueStyle` 已改为 antd v6 的 `styles.content`。
10. 已完成本轮 P0 菜单路由矩阵返工：
   - 抽出 `apps/admin-web/src/features/admin-shell.tsx`，所有页面共享深色 inline 侧栏、页头、面包屑和顶部操作区。
   - 新增 `apps/admin-web/src/features/platform-pages.tsx`，集中放置平台端 mock 列表页骨架。
   - 新增统一页面布局组件 `AdminPageShell`，所有 P0 页面外层统一使用 `admin-page-stack` / `admin-page-fill`。
   - `/` 与 `/dashboard`：平台工作台。
   - `/audit`：审核中心。
   - `/leads`：投递线索池。
   - `/risk`：风控中心。
   - `/settings/roles`：角色权限。
   - `/settings/logs`：操作日志。
   - `/settings/configs`：系统配置。
   - 每个核心路由都有页头、面包屑、说明、操作按钮、筛选区或工作台统计区、至少 5 条 mock 表格数据、Tag/Badge 状态展示、操作列和右侧业务辅助模块。
11. 已完成本轮 UI 质量门整改：
   - 修复/避免重复按钮：Shell 顶栏已移除“导出”等页面业务动作，只保留通知、账号标识、退出等跨页面动作；页面主按钮只保留在对应页面页头。
   - 统一菜单页面长度/最小高度：`admin-content`、`admin-page-stack`、`admin-page-fill` 统一可用视口高度策略，让不同菜单切换时主体不会半屏结束或底部留白明显跳动。
   - 所有 P0 页面底部都有表格或业务辅助模块补足，首屏下半部分有有效内容。
12. 范围控制：
   - 未触碰 `apps/mp`。
   - 未修改 `apps/enterprise-web` 页面代码。
   - 未修改 `packages/shared-kernel`。
   - 未修改 `apps/api`。
   - 未新增真实业务状态、权限或 DTO。

## 未完成

1. 未开始 `ADMIN-02 平台账号登录与会话壳`。
2. 未建立 `apps/api/src/modules/foundation`、`domain`、`apps/admin-bff` 模块。
3. 已有审核中心、线索池、风控中心、角色权限、操作日志、系统配置的 UI 骨架；未实现真实业务页面逻辑、真实 API 数据和真实权限联动。
4. 未实现平台端真实 API client、登录态、菜单权限返回协议。
5. 未提交当前改动。

## 验证结果

最近一次已通过验证：

```bash
pnpm --filter @nuanyi/shared-kernel typecheck
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
npx -y @ant-design/cli usage ./apps/admin-web/src --format json
npx -y @ant-design/cli lint ./apps/admin-web/src --format json
rg 'direction="vertical"' apps/admin-web
rg 'direction="vertical"|Alert message|max-width' apps/admin-web
rg 'direction="vertical"|Alert message|max-width|valueStyle' apps/admin-web/src
```

验证结论：

1. `shared-kernel` typecheck 通过。
2. `shared-kernel` build 通过。
3. 企业端 typecheck 通过，确认 `applicationStatusLabelMap` 兼容导出已恢复。
4. 平台端 lint 通过。
5. 平台端 typecheck 通过。
6. 平台端 build 通过。
7. `apps/admin-web/src` 中无 `Space direction="vertical"`、`Alert message`、`max-width`、`valueStyle` 残留。
8. AntD CLI usage 扫描到 `Layout`、`Menu`、`Card`、`Statistic`、`Table`、`Tabs`、`Badge`、`Breadcrumb`、`Button`、`Form`、`Input`、`Select`、`Typography` 等组件。
9. AntD CLI lint 通过，`deprecated/a11y/usage/performance` issues 均为 0。
10. `next build` 产物路由包含 `/`、`/dashboard`、`/audit`、`/leads`、`/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs`。
11. Shell 顶栏按钮经浏览器检查仅包含“通知”“退出”，无页面业务按钮。
12. 页面页头按钮经浏览器检查无与 Shell 顶栏重复的同名按钮。
13. 每个 P0 路由的 `contentHeight` 和 `admin-page-stack` 高度均满足可用视口高度策略。

浏览器验收：

1. 本地页面：`http://127.0.0.1:3100`。
2. 已重启 Next dev server 后逐路由验收，避免新建 route 目录未被旧 dev server 路由表识别。
3. 1440x900 与 1920x1080 均通过：
   - `/`：平台工作台，侧栏选中“工作台”，表格 5 行，首屏下半部分有统计/表格/提醒内容，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/dashboard`：平台工作台，侧栏选中“工作台”，表格 5 行，首屏下半部分有统计/表格/提醒内容，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/audit`：审核中心，侧栏选中“审核中心”，筛选项 5 个，表格 5 行，右侧处理规范模块存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/leads`：投递线索池，侧栏选中“投递线索池”，筛选项 5 个，表格 5 行，右侧跟进提醒模块存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/risk`：风控中心，侧栏选中“风控中心”，Tabs + 筛选项 4 个，表格 5 行，右侧风险提醒模块存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/settings/roles`：角色权限，侧栏选中“角色权限”，筛选项 3 个，表格 5 行，右侧权限检查清单存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/settings/logs`：操作日志，侧栏选中“操作日志”，筛选项 4 个，表格 5 行，右侧审计提醒模块存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
   - `/settings/configs`：系统配置，侧栏选中“系统配置”，筛选项 3 个，表格 5 行，右侧配置检查清单存在，页面高度策略一致，无重复同名按钮，console warning/error 为空。
4. 截图路径：
   - `/tmp/nuanyi-admin-routes-dashboard-root-1440x900.png`
   - `/tmp/nuanyi-admin-routes-dashboard-root-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-dashboard-1440x900.png`
   - `/tmp/nuanyi-admin-routes-dashboard-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-audit-1440x900.png`
   - `/tmp/nuanyi-admin-routes-audit-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-leads-1440x900.png`
   - `/tmp/nuanyi-admin-routes-leads-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-risk-1440x900.png`
   - `/tmp/nuanyi-admin-routes-risk-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-roles-1440x900.png`
   - `/tmp/nuanyi-admin-routes-roles-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-logs-1440x900.png`
   - `/tmp/nuanyi-admin-routes-logs-1920x1080.png`
   - `/tmp/nuanyi-admin-routes-configs-1440x900.png`
   - `/tmp/nuanyi-admin-routes-configs-1920x1080.png`
5. 本轮质量门截图路径：
   - `/tmp/nuanyi-admin-quality-dashboard-root-1440x900.png`
   - `/tmp/nuanyi-admin-quality-dashboard-root-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-dashboard-1440x900.png`
   - `/tmp/nuanyi-admin-quality-dashboard-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-audit-1440x900.png`
   - `/tmp/nuanyi-admin-quality-audit-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-leads-1440x900.png`
   - `/tmp/nuanyi-admin-quality-leads-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-risk-1440x900.png`
   - `/tmp/nuanyi-admin-quality-risk-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-roles-1440x900.png`
   - `/tmp/nuanyi-admin-quality-roles-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-logs-1440x900.png`
   - `/tmp/nuanyi-admin-quality-logs-1920x1080.png`
   - `/tmp/nuanyi-admin-quality-configs-1440x900.png`
   - `/tmp/nuanyi-admin-quality-configs-1920x1080.png`

## 风险

1. 当前工作区是 detached HEAD，且当前改动未提交；后续如需提交，应先确认是否创建或切换到工作分支。
2. `PermissionCodes.JobRead` / `PermissionCodes.JobWrite` 仅为兼容旧初始化示例保留。
3. 平台端正式权限应使用 `PlatformPermissionCode`。
4. 企业端后续正式权限需要单独建立企业端权限命名空间，不能让平台权限覆盖或替代企业端权限。
5. `applicationStatusLabelMap` 是兼容导出；新代码优先使用 `applicationStatusMeta` 或 `getStatusMeta('application', status)`。
6. Ant Design 基础接入是 `ADMIN-02` 前置条件；后续平台页面优先使用 AntD 后台组件，不再用 Tailwind class 作为主要组件体系。
7. 当前 `antd@6.4.5` 不需要 React 19 的 v5 patch；如果未来锁到 antd v5，需要在应用入口最先 import `@ant-design/v5-patch-for-react-19`。
8. 使用 AntD 组件的页面应作为 Client Component，避免 Next.js 构建收集阶段在 Server Component 中直接评估依赖 React context 的组件链路。
9. antd v6 使用 `Space orientation="vertical"`；不要再使用 v5 的 `Space direction="vertical"`。
10. antd v6 `List` 当前会触发 deprecated warning，本轮已避免使用；后续如需列表型展示，优先用 `Table`、`Card` 自定义结构或确认官方替代组件。
11. antd v6 `Statistic valueStyle` 已弃用，后续用 `styles.content`。
12. 本轮页面内的状态、风险、权限文案均为 UI mock，不是共享业务契约；进入真实业务前必须回到公共底座/API 模块设计。
13. 新增 Next App Router 路由后，浏览器验收需要重启 dev server，避免旧 dev server 没有识别新 route 目录导致假 404。
14. 后续新增页面时必须继续遵守两个 UI 质量门：Shell 不放页面业务按钮；所有菜单页使用统一页面高度策略并在底部放业务相关补足模块。

## 下一步

恢复开发时建议顺序：

1. 先确认当前 detached HEAD 改动如何处理：创建分支、提交，或由组长统一收口。
2. `ADMIN-02` 下一轮建议从真实登录页和会话壳开始，继续复用本轮 `AdminShell`，不要再回到单页堆卡片模式。
3. 进入真实登录/API 前，先补后端基础模块边界：
   - `apps/api/src/modules/foundation/auth`
   - `apps/api/src/modules/foundation/rbac`
   - `apps/api/src/modules/foundation/audit-log`
   - `apps/api/src/modules/apps/admin-bff`
4. 平台端页面继续开发时，沿用本轮 AntD 标准后台壳：
   - `Layout`
   - `Menu`
   - `Button`
   - `Form`
   - `Input`
   - `Card`
   - `Table`
   - `Tabs`
   - `Tag`
   - `Badge`
   - `Drawer`
   - `Modal` / `Popconfirm`
   - `Typography`
5. 继续遵守公共底座规则：状态、权限、DTO、日志、线索、审核、代录等共享规则不得散落在页面里。

## 最近修改文件

文档：

1. `docs/tasks/ADMIN-PREP/task-spec.md`
2. `docs/tasks/ADMIN-PREP/task-handoff.md`
3. `docs/superpowers/plans/2026-06-26-admin-shared-contracts.md`

平台端：

1. `apps/admin-web/package.json`
2. `apps/admin-web/src/app/antd-provider.tsx`
3. `apps/admin-web/src/app/layout.tsx`
4. `apps/admin-web/src/app/page.tsx`
5. `apps/admin-web/src/app/globals.css`
6. `apps/admin-web/src/app/dashboard/page.tsx`
7. `apps/admin-web/src/app/audit/page.tsx`
8. `apps/admin-web/src/app/leads/page.tsx`
9. `apps/admin-web/src/app/risk/page.tsx`
10. `apps/admin-web/src/app/settings/roles/page.tsx`
11. `apps/admin-web/src/app/settings/logs/page.tsx`
12. `apps/admin-web/src/app/settings/configs/page.tsx`
13. `apps/admin-web/src/features/admin-shell.tsx`
14. `apps/admin-web/src/features/platform-pages.tsx`

共享契约：

1. `packages/shared-kernel/README.md`
2. `packages/shared-kernel/package.json`
3. `packages/shared-kernel/tsconfig.typecheck.json`
4. `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
5. `packages/shared-kernel/src/status/audit.ts`
6. `packages/shared-kernel/src/status/application.ts`
7. `packages/shared-kernel/src/status/lead.ts`
8. `packages/shared-kernel/src/status/risk.ts`
9. `packages/shared-kernel/src/status/index.ts`
10. `packages/shared-kernel/src/meta/index.ts`
11. `packages/shared-kernel/src/enums/index.ts`
12. `packages/shared-kernel/src/permissions/index.ts`
13. `packages/shared-kernel/src/contracts/index.ts`

依赖锁：

1. `pnpm-lock.yaml`
