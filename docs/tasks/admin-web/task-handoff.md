# 平台端开发交接

更新日期：2026-06-26

## 1. 任务边界

主目录：`apps/admin-web`

负责人称呼：小毛。

组长称呼：老梁。

平台端负责：

1. 平台账号登录后的管理工作台体验。
2. 企业入驻审核、职位审核、残疾证审核。
3. 投递线索、客服跟进、企业催办。
4. 平台代录状态与留痕展示。
5. 风控、权限、操作日志、配置类后台页面。

不负责：

1. 小程序端 UI 和求职者流程。
2. 企业端职位发布和企业工作台页面。
3. 消息模块反向驱动业务状态。

## 2. 当前状态

| 项目 | 状态 |
| --- | --- |
| 会话标题 | 暖益｜平台端开发 |
| 负责人称呼 | 小毛 |
| 线程 ID | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` |
| worktree | `/Users/hada6/.codex/worktrees/6fd7/MVP` |
| Git 状态 | detached HEAD，未提交 |
| 当前切片 | `ADMIN-02` 前置：平台端 AntD 标准后台壳与浏览器验收 |
| 当前 PR | 无 |
| 小程序影响 | 未触碰 `apps/mp` |
| 企业端影响 | 未修改 `apps/enterprise-web` 页面代码 |

## 3. 已完成

1. 已完成平台端开发准备文档：`docs/tasks/ADMIN-PREP/`。
2. 已完成 `ADMIN-01 平台端共享契约预备`。
3. 已补平台端 P0 共享契约：
   - 审核类型与审核状态。
   - 投递状态。
   - 投递线索状态。
   - 风险等级与风险动作。
   - 平台角色与平台权限码。
   - 权限定义和角色默认权限预设。
   - 通用 API 响应、错误响应、分页查询、日期范围、分页列表响应。
4. 已新增类型覆盖：
   - `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
   - 覆盖普通审核员不包含客服代录权限。
5. 已修复跨端兼容：
   - 恢复 `applicationStatusLabelMap` 兼容导出。
   - 保留并说明 `PermissionCodes.JobRead/JobWrite` 是旧初始化示例兼容。
   - 确认平台端正式权限应使用 `PlatformPermissionCode`。
6. 已完成平台端 Ant Design 基础接入：
   - `antd@6.4.5`
   - `@ant-design/nextjs-registry`
   - `@ant-design/icons`
7. 已在 `apps/admin-web/src/app/layout.tsx` 使用 `AntdRegistry`。
8. 已新增 `apps/admin-web/src/app/antd-provider.tsx`，集中配置 `ConfigProvider`、`App`、主题 token。
9. 已将初始化页切换到 AntD 组件：
   - `Layout`
   - `Menu`
   - `Card`
   - `Tag`
   - `Badge`
   - `Button`
   - `Typography`
10. 已修复 AntD v6 的 `Space direction="vertical"`，改为 `Space orientation="vertical"`。

## 4. 验证结果

平台端成员已记录并通过：

```bash
pnpm --filter @nuanyi/shared-kernel typecheck
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
rg 'direction="vertical"' apps/admin-web
```

组长已复跑并通过：

```bash
pnpm --filter @nuanyi/shared-kernel typecheck
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
```

## 5. 未完成

1. 未建立 `apps/api/src/modules/foundation`、`domain`、`apps/admin-bff` 模块。
2. 未实现平台登录、当前账号、菜单权限返回协议。
3. 未实现审核中心、线索池、风控中心、系统设置等页面。
4. 未把平台共享契约接入真实 `apps/admin-web` 页面或 `apps/api` 接口。
5. 未做浏览器级平台端截图验收；当前只完成静态验证和 build。

## 6. 公共底座影响

平台端 worktree 修改了 `packages/shared-kernel`，包括：

1. `packages/shared-kernel/README.md`
2. `packages/shared-kernel/package.json`
3. `packages/shared-kernel/tsconfig.typecheck.json`
4. `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
5. `packages/shared-kernel/src/status/*`
6. `packages/shared-kernel/src/meta/index.ts`
7. `packages/shared-kernel/src/enums/index.ts`
8. `packages/shared-kernel/src/permissions/index.ts`
9. `packages/shared-kernel/src/contracts/index.ts`

注意：

1. 企业端 worktree 也修改了 `packages/shared-kernel`。
2. 下一步必须由组长统一做 shared-kernel 集成。
3. 平台端不得直接覆盖企业端共享契约。
4. `applicationStatusLabelMap` 是兼容导出，新代码优先使用 `applicationStatusMeta` 或 `getStatusMeta('application', status)`。
5. `PermissionCodes.JobRead/JobWrite` 仅为旧初始化示例兼容，不代表企业端正式权限。

## 7. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| shared-kernel 与企业端冲突 | 高风险 | 先做独立 shared-kernel 集成切片，合并契约。 |
| AntD v6 API 差异 | 已处理一项 | `Space` 使用 `orientation`，不要使用 v5 的 `direction`。 |
| AntD + App Router server/client 边界 | 中风险 | 使用 AntD 组件的页面优先作为 client component；后续页面需浏览器验收。 |
| 真实 API 未就绪 | 中风险 | 下一步先补 API auth/rbac/admin-bff 边界。 |
| 企业端与平台端发布绑定 | 已澄清 | 两端分开 PR、分开部署；共享契约变更单独协调。 |

## 8. 下一步建议

1. 小毛已由老梁重新启动：先推进 `apps/admin-web` 的 AntD 标准后台壳和浏览器级验收，不要继续摸鱼，也不要扩 shared-kernel。
2. 本轮只允许修改 `apps/admin-web` 和平台端 handoff；不得触碰 `packages/shared-kernel`、`apps/api`、`apps/enterprise-web`、`apps/mp`。
3. 平台端页面必须贴近 Ant Design 标准后台体验，优先使用深色 inline `Sider/Menu`、页头、面包屑、操作区、统计卡片、表格/列表信息密度。
4. 完成后必须运行 `@ant-design/cli` usage/lint、`admin-web lint/typecheck/build`，并做 1440/1920 浏览器截图验收，确认 warning/error 为空。
5. 后续进入 `ADMIN-02 平台账号登录与会话壳` 前，建议由老梁或 API 侧小习先补 API 基础边界：
   - `apps/api/src/modules/foundation/auth`
   - `apps/api/src/modules/foundation/rbac`
   - `apps/api/src/modules/foundation/audit-log`
   - `apps/api/src/modules/apps/admin-bff`
6. 后续审核、线索、风控、权限状态不得在页面内硬编码，必须消费 `packages/shared-kernel` 或 API 返回契约。

## 9. 接手必读

1. `AGENTS.md`
2. `docs/lead/engineering-dashboard.md`
3. `docs/tasks/admin-web/task-handoff.md`
4. 平台端 worktree 内的 `docs/tasks/ADMIN-PREP/task-handoff.md`
5. `docs/architecture/public-foundation.md`
6. `docs/checklists/public-foundation-adoption.md`
7. `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`
8. `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
9. `docs/tech/2026-06-26-暖益MVP任务拆解.md`
