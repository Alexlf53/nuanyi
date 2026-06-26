# admin-web 任务交接

更新日期：2026-06-26 14:07 CST
会话：小毛
组长：老梁

## 当前进度

平台端已完成 `ADMIN-02 平台账号登录与会话壳` 前置 UI 骨架整改：P0 菜单路由矩阵可访问，Ant Design 后台壳、暗色 inline 侧栏、页头、面包屑、筛选区、表格和右侧业务模块已具备可验收形态。本轮不接真实 API，不新增业务状态、权限或 DTO。

## 最新收口自检

1. 已复读 `AGENTS.md` 和本 handoff；当前 worktree 不存在 `docs/lead/code-comment-guidelines.md`、`docs/lead/web-admin-ui-quality-gate.md`。
2. `git status --short --branch` 显示仍处于 `HEAD (no branch)`；本轮收口只更新本 handoff。工作区仍有历史 `packages/shared-kernel` dirty changes，继续记录为待老梁集成处理。
3. `apps/admin-web/src/features/platform-pages.tsx` 不存在，平台页面已拆到 `platform-pages/*`。
4. `defaultOpenKeys` 无命中；settings 路由由受控 `openKeys` 展开。
5. `adminRouteMatrix` 统一派生 route meta 和 menu，`admin-shell.route-matrix.typecheck.ts` 覆盖 menu path/key 与 route meta 一致。
6. 关键中文短注释已覆盖 route/menu 展开策略、mock 状态/风险/权限边界和防半屏留白布局策略。
7. 逐路由浏览器验收结果已记录，覆盖 7 个 P0 路由的 1440x900 与 1920x1080。

## 本轮整改内容

1. `platform-pages.tsx` 已拆分为目录化页面结构，不再保留 700+ 行单文件：
   - `apps/admin-web/src/features/platform-pages/dashboard/dashboard-page.tsx`
   - `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - `apps/admin-web/src/features/platform-pages/risk/risk-page.tsx`
   - `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx`
   - `apps/admin-web/src/features/platform-pages/settings/logs-page.tsx`
   - `apps/admin-web/src/features/platform-pages/settings/configs-page.tsx`
   - `apps/admin-web/src/features/platform-pages/shared/*`
2. `admin-shell.tsx` 已移除 `defaultOpenKeys`，改为受控 `openKeys`。
3. `admin-shell.tsx` 新增 `adminRouteMatrix`，由统一 route matrix 派生 `adminRouteMeta` 和菜单项，降低路由、菜单、面包屑漂移风险。
4. `admin-shell.route-matrix.typecheck.ts` 已覆盖 P0 route meta 和 menu path/key 一致性。
5. 按老梁补充的注释规范补充中文短注释：
   - route meta/menu 展开策略。
   - 审核、线索、风控、角色、日志、配置 mock 数据边界。
   - 防止不同菜单页面半屏留白的页面高度策略。
6. 本轮只修改 `apps/admin-web` 和本 handoff；未修改 `packages/shared-kernel`、`apps/api`、`apps/enterprise-web`、`apps/mp`。

## 验证结果

已通过：

```bash
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
npx -y @ant-design/cli lint ./apps/admin-web/src --format json
rg 'defaultOpenKeys|direction="vertical"|Alert message|max-width|valueStyle' apps/admin-web/src
```

结果摘要：

1. `lint`：2026-06-26 14:07 CST 复跑通过。
2. `typecheck`：2026-06-26 14:07 CST 复跑通过，包含 route matrix/menu 一致性 typecheck。
3. `build`：2026-06-26 14:07 CST 复跑通过，产物包含 `/`、`/dashboard`、`/audit`、`/leads`、`/risk`、`/settings/configs`、`/settings/logs`、`/settings/roles`。
4. Ant Design CLI lint：2026-06-26 14:07 CST 复跑通过，`issues: []`。
5. deprecated/风险用法搜索：2026-06-26 14:07 CST 复查无命中。

## 浏览器逐路由验收

验收服务：`pnpm exec next start --port 3300`
浏览器：系统 Chrome + Playwright 自动检查
视口：1440x900、1920x1080

逐路由结论：

| 路由 | 1440 结论 | 1920 结论 |
| --- | --- | --- |
| `/dashboard` | 菜单选中“工作台”；5 行表格、7 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/audit` | 菜单选中“审核中心”；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/leads` | 菜单选中“投递线索池”；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/risk` | 菜单选中“风控中心”；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/settings/roles` | 菜单选中“角色权限”；“系统设置”展开；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/settings/logs` | 菜单选中“操作日志”；“系统设置”展开；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |
| `/settings/configs` | 菜单选中“系统配置”；“系统设置”展开；5 行表格、4 个卡片；主体填满视口；console warning/error 为空 | 同 1440 |

## 风险

1. 当前 worktree 仍处于 detached HEAD，且有未提交改动。
2. `packages/shared-kernel` 仍是 dirty 状态，但本轮未修改；归属由老梁统一处理。
3. `docs/lead/code-comment-guidelines.md` 在当前 worktree 未出现，本轮按老梁消息中的注释准则执行。
4. 页面 mock 数据、columns 和局部 row type 仍放在各页面组件内；当前可接受为 P0 UI 骨架，后续接真实 API 前建议抽到 fixtures/page model。
5. 未开始 `ADMIN-02` 真实登录、会话、权限联调或 API 接入。

## 下一步建议

1. 老梁确认 shared-kernel dirty changes 的归属后，再评估平台端 UI diff 是否可单独进入主线。
2. `ADMIN-02` 开始前，先设计登录/会话/权限的接口边界，不在页面内新增权限判断。
3. 接真实数据前，拆分 mock fixtures、table columns 和页面展示模型。

## 最近修改文件

1. `apps/admin-web/src/features/admin-shell.tsx`
2. `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`
3. `apps/admin-web/src/features/platform-pages/dashboard/dashboard-page.tsx`
4. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
5. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
6. `apps/admin-web/src/features/platform-pages/risk/risk-page.tsx`
7. `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx`
8. `apps/admin-web/src/features/platform-pages/settings/logs-page.tsx`
9. `apps/admin-web/src/features/platform-pages/settings/configs-page.tsx`
10. `apps/admin-web/src/features/platform-pages/shared/admin-page-shell.tsx`
11. `docs/tasks/admin-web/task-handoff.md`
