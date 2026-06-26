# 企业端开发交接

更新日期：2026-06-26

## 1. 任务边界

主目录：`apps/enterprise-web`

负责人称呼：小蒋。

组长称呼：老梁。

企业端负责：

1. 企业账号登录后的工作台体验。
2. 企业认证与企业资料维护。
3. 职位发布、编辑、提交审核、上下架。
4. 简历处理、投递查看、面试邀约。
5. 企业侧账号与权限展示。

不负责：

1. 小程序端 UI 和求职者流程。
2. 平台端审核、线索、客服跟进页面。
3. 后端业务规则的私自实现。

## 2. 当前状态

| 项目 | 状态 |
| --- | --- |
| 会话标题 | 暖益｜企业端开发 |
| 负责人称呼 | 小蒋 |
| 线程 ID | `019f01da-b2bd-7592-88a0-b17e49c5acf6` |
| worktree | `/Users/hada6/.codex/worktrees/678b/MVP` |
| Git 状态 | detached HEAD，未提交 |
| 当前切片 | `EW-B02 企业登录与工作台壳`，AntD 后台范式视觉返工中 |
| 当前 PR | 无 |
| 小程序影响 | 未触碰 `apps/mp` |
| 平台端影响 | 未触碰 `apps/admin-web` |

## 3. 已完成

1. 已完成企业端开发准备文档：`docs/tasks/enterprise-web-prep/`。
2. 已完成 `EW-B02` 首个可开发切片。
3. 已补企业端共享契约：
   - 企业角色码。
   - 企业权限码。
   - 企业数据范围。
   - 企业 session DTO。
   - 企业认证状态 `CompanyAuthStatus` 与展示元信息。
4. 已实现企业端登录页、工作台壳、侧边导航、移动端横向导航、无权限面板和模块占位页。
5. 已实现管理员与 HR 两组 mock session：
   - 管理员手机号：`13800000000`
   - HR 手机号：`13900000000`
6. 已从手写样式/Tailwind 后台壳纠偏为 Ant Design 组件优先后台壳，但第一次视觉验收未通过：截图显示整体仍偏自定义白板后台，不像标准 Ant Design 管理后台。
7. 已接入企业端 Ant Design 依赖：
   - `antd@6.4.5`
   - `@ant-design/nextjs-registry`
   - `@ant-design/icons`
8. 已在 `apps/enterprise-web/src/app/layout.tsx` 使用 `AntdRegistry`。
9. 已处理 AntD v6 细节：
   - `Space` 使用 `orientation`，不使用 v5 的 `direction`。
   - 使用 AntD 复合组件的 shell、占位组件、dashboard 卡片拆为 client component。
   - 避免 server page 直接渲染 AntD 复合组件导致运行时 undefined。

## 4. 验证结果

企业端成员已记录并通过：

```bash
pnpm --filter @nuanyi/shared-kernel typecheck
pnpm --filter @nuanyi/enterprise-web exec tsc -p tsconfig.tests.json
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/enterprise-web lint
pnpm --filter @nuanyi/enterprise-web build
```

组长已复跑并通过静态验证：

```bash
pnpm --filter @nuanyi/enterprise-web lint
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/enterprise-web build
```

浏览器验收记录：

1. 打开 `http://localhost:3000/login`，确认 AntD 登录表单、手机号 label、密码 label、登录按钮可见。
2. 使用手机号 `13900000000` 登录，确认进入 `http://localhost:3000/dashboard`。
3. HR 视角隐藏账号管理和角色管理，保留职位管理、简历管理、面试邀请等入口。
4. 成员已记录浏览器 warning/error 日志为空。

补充验收结论：

1. 用户截图验收确认：当前 `/dashboard` 虽使用 AntD 组件，但视觉不符合标准 Ant Design 管理后台范式。
2. 问题不是“未安装或未引用 AntD”，而是“缺少 AntD 后台页头、面包屑、操作区、统计卡片、列表/待办信息密度等标准后台组织方式”。
3. 组长已向企业端会话下发第二次 UI 返工指令，限制只改企业端 shell、dashboard 和 handoff，不允许扩业务、不允许修改 shared-kernel。

## 5. 未完成

1. 尚未接入真实后端登录接口。
2. 尚未实现企业注册、入驻认证、企业资料维护的真实表单和接口。
3. 尚未实现职位、简历、面试的真实业务列表和写入。
4. 尚未实现后端 RBAC、审计日志和状态历史。
5. 仍保留 Next 初始化带入的 Tailwind devDependencies 和 `postcss.config.mjs`，但业务 UI 已切换为 Ant Design 组件优先。本轮暂不做依赖清理，避免扩大范围。

## 6. 公共底座影响

企业端 worktree 修改了 `packages/shared-kernel`，包括：

1. `packages/shared-kernel/package.json`
2. `packages/shared-kernel/src/contracts/index.ts`
3. `packages/shared-kernel/src/permissions/index.ts`
4. `packages/shared-kernel/src/meta/index.ts`
5. `packages/shared-kernel/src/status/index.ts`
6. `packages/shared-kernel/src/__tests__/enterprise-session-contract.test.ts`

注意：

1. 平台端 worktree 也修改了 `packages/shared-kernel`。
2. 下一步必须由组长统一做 shared-kernel 集成。
3. 企业端不得直接覆盖平台端共享契约。
4. 后续新增职位状态、审核状态、投递状态、权限码、DTO 时，先回组长会话登记。

## 7. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| shared-kernel 与平台端冲突 | 高风险 | 先做独立 shared-kernel 集成切片，合并契约。 |
| AntD v6 + App Router 运行时边界 | 已发现并处理 | AntD 复合组件优先放 client component；浏览器验收不可省。 |
| AntD 视觉验收未过 | 高风险 | 企业端会话已收到返工指令，必须按标准 AntD 后台范式重做工作台视觉，并重新截图验收。 |
| 真实 API 未就绪 | 中风险 | 下一步先补 API auth/session 或保持 mock adapter 边界清晰。 |
| 企业端与平台端发布绑定 | 已澄清 | 两端分开 PR、分开部署；共享契约变更单独协调。 |

## 8. 下一步建议

1. 先完成 AntD 后台范式视觉返工，用户截图验收通过前不要声明企业端 AntD 迁移完成。
2. 若继续企业端账号体系，优先让 `apps/api` 提供：
   - `/api/v1/enterprise/auth/login`
   - `/api/v1/enterprise/auth/session`
3. 若继续企业资料链路，进入 `EW-B06 企业注册与入驻认证前端`。
4. 若继续招聘供给侧，进入 `EW-D01 职位列表和职位发布表单`，但必须先补职位状态/审核状态共享契约。

## 9. 接手必读

1. `AGENTS.md`
2. `docs/lead/engineering-dashboard.md`
3. `docs/tasks/enterprise-web/task-handoff.md`
4. 企业端 worktree 内的 `docs/tasks/EW-B02/task-handoff.md`
5. `docs/architecture/public-foundation.md`
6. `docs/checklists/public-foundation-adoption.md`
7. `docs/tech/2026-06-25-暖益MVP技术方案.md`
