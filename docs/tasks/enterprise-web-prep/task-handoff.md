# 企业端开发准备交接

更新日期：2026-06-26

## 当前进度

已完成企业端开发准备的上下文阅读、公共底座判断、企业端任务切片拆解和首个可开发切片建议。

## 已完成

- 已阅读仓库入口和公共底座文档：
  - `AGENTS.md`
  - `README.md`
  - `agent.md`
  - `docs/architecture/public-foundation.md`
  - `docs/checklists/public-foundation-adoption.md`
  - `packages/shared-kernel/README.md`
- 已阅读企业端相关产品与技术文档：
  - `PRODUCT.md`
  - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
  - `docs/tech/2026-06-25-暖益MVP技术方案.md`
  - `docs/tech/2026-06-26-暖益MVP任务拆解.md`
- 已检查当前工程骨架：
  - `apps/enterprise-web` 是 Next.js 初始化工程，当前首页只用于验证 `shared-kernel` 引用。
  - `packages/shared-kernel` 已有初始化入口，但状态、权限和 DTO 仍是示例级。
  - `apps/api` 是 NestJS 初始化骨架，尚未形成企业端 auth/RBAC/domain 模块。
- 已新增 `docs/tasks/enterprise-web-prep/task-spec.md`，记录企业端任务拆解和首个切片建议。

## 未完成

- 尚未实现企业端页面、路由、布局或 API client。
- 尚未扩展 `packages/shared-kernel` 的企业端权限码、角色码、DTO。
- 尚未补充 `apps/api` 企业端登录或会话接口。
- 尚未运行工程验证命令，因为本次只做开发准备文档，不做代码改动。

## 当前卡点

没有阻塞。下一步可以从 `EW-B02 企业登录与工作台壳` 开始实施。

需要实施前确认或在切片中固化的细节：

- 企业端登录是否只使用手机号 + 密码，还是保留账号名登录展示文案。
- 当前账号信息接口路径是否采用 `/api/v1/enterprise/auth/session`。
- 首个切片是否允许使用 mock adapter 先支撑前端开发，待 API B02/A05 就绪后替换真实请求。

## 下一步建议

建议开新任务目录：

```text
docs/tasks/EW-B02/
├── task-spec.md
└── task-handoff.md
```

`EW-B02` 的实施顺序建议：

1. 在 `packages/shared-kernel` 补齐企业端角色码、权限码、数据范围码和当前会话 DTO。
2. 在 `apps/enterprise-web` 建立 API client 边界和 mock session adapter。
3. 新增登录页、受保护布局、导航配置和无权限页。
4. 用企业管理员和企业 HR 两组 mock session 验证菜单权限差异。
5. 跑 `pnpm --filter @nuanyi/shared-kernel typecheck` 和 `pnpm --filter @nuanyi/enterprise-web typecheck`。

## 最近修改文件

- `docs/tasks/enterprise-web-prep/task-spec.md`
- `docs/tasks/enterprise-web-prep/task-handoff.md`

## 接手前必须先读

1. `AGENTS.md`
2. `docs/architecture/public-foundation.md`
3. `docs/checklists/public-foundation-adoption.md`
4. `docs/tasks/enterprise-web-prep/task-spec.md`
5. 本文件

## 验证结果

本轮为文档准备任务，未改动应用代码，未运行 lint/typecheck。

已执行：

```bash
git status --short --branch
```

结果显示当前处于 detached HEAD，且在新增本文档前没有已显示的改动。
