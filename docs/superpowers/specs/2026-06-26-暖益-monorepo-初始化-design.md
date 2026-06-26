# 暖益 Monorepo 初始化设计

日期：2026-06-26

## 1. 目标

为暖益 MVP 建立正式开发前可直接使用的 monorepo 工程底座，覆盖三端前端、后端 API、共享契约包、本地数据库与缓存运行环境、Prisma 迁移基线、NestJS 模块骨架与基础 CI。

本次设计要解决的问题不是业务功能落地，而是把后续 A01 公共工程初始化、A02 数据库迁移基线与 A03 通用枚举/契约的最小前提一次性搭好，避免后续业务开发时反复返工工程结构。

## 2. 范围内

### 2.1 工程结构

- 使用 `pnpm workspace` 管理 monorepo。
- 创建 `apps/mp`、`apps/enterprise-web`、`apps/admin-web`、`apps/api`。
- 创建 `packages/shared-kernel` 共享契约包。
- 提供根级 `package.json`、`pnpm-workspace.yaml`、`tsconfig.base.json`。

### 2.2 前端与后端初始化

- 小程序端使用 `uni-app + Vue 3 + TypeScript`。
- 企业端与平台端使用 `Next.js + React + TypeScript`。
- 后端使用 `NestJS + TypeScript`。
- 后端先建立 `foundation / domain / apps` 三层模块骨架。

### 2.3 数据与基础设施

- 保留并继续使用 `PostgreSQL`，以 Docker 本地开发环境为准。
- 保留 `Redis` 本地开发容器。
- 创建 `Prisma schema` 与首版迁移基线。
- 提供 `.env.example` 和本地开发数据库连接配置。

### 2.4 工程质量与协作

- 建立 lint、format、typecheck、build 脚本。
- 建立基础 GitHub Actions。
- 让 shared package 能被前后端引用。

## 3. 范围外

- 具体业务模块实现。
- RBAC、文件上传、审计日志、消息中心等完整底座实现。
- 复杂 DTO、完整 OpenAPI 文档与业务状态机。
- 小程序与 Web 页面级真实业务开发。

## 4. 总体方案

采用单仓 monorepo 结构，以 `pnpm workspace` 管理依赖和任务编排。

目录分层如下：

```text
.
├── apps/
│   ├── mp/
│   ├── enterprise-web/
│   ├── admin-web/
│   └── api/
├── packages/
│   └── shared-kernel/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── docs/
├── .github/workflows/
├── docker-compose.dev.yml
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── .env.example
```

## 5. 后端模块分层

后端按公共底座要求先建立清晰依赖方向：

```text
apps/bff -> domain -> foundation
shared-kernel -> 无业务运行时依赖
```

在 `apps/api/src/modules` 下先建立：

- `foundation`
  - `health`
  - `config`
  - `database`
- `domain`
  - `jobs`
  - `applications`
  - `interviews`
  - `audit-center`
  - `leads`
- `apps`
  - `miniapp-bff`
  - `enterprise-bff`
  - `admin-bff`

本次这些模块只做占位和依赖边界，不实现业务规则。

## 6. Shared Kernel 设计

`packages/shared-kernel` 只承载稳定共享契约，不放依赖框架的运行时代码。

首版目录：

```text
packages/shared-kernel/
  src/
    status/
    enums/
    meta/
    contracts/
    permissions/
```

首版先提供：

- 包导出入口
- TypeScript 构建配置
- 示例枚举与基础导出

## 7. Prisma 设计

`prisma/` 放在仓库根目录，作为整个 monorepo 的数据库入口，而不是只挂在 `apps/api` 内部。

原因：

- 数据库 schema 属于后端公共基础设施。
- CI、迁移、类型生成路径更统一。
- 后续扩展 Prisma Client 生成策略更简单。

首版 schema 只做初始化与最小验证表，不提前把所有业务表一次性硬塞进去。保留能验证迁移链路、数据库连接与后端集成即可。

## 8. 本地开发环境

本地开发以 Docker 为准：

- `PostgreSQL 16`
- `Redis 7`

`docker-compose.dev.yml` 作为统一启动入口，`.env.example` 提供默认变量模板。

## 9. CI 设计

GitHub Actions 首版只做基础工程门禁：

- 安装 pnpm 与依赖
- 运行 `lint`
- 运行 `typecheck`
- 运行 `build`

如果小程序端构建链过重，可先将其纳入 typecheck 与 lint，构建步骤在首版 CI 中单独控制，避免让初始化阶段 CI 过于脆弱。

## 10. 验收标准

- `pnpm install` 能成功。
- 四个应用目录与 shared package 结构完整。
- `docker compose -f docker-compose.dev.yml up -d` 可启动 PostgreSQL 与 Redis。
- Prisma 可执行首次迁移。
- API 可本地启动并返回基础健康检查。
- shared-kernel 能被至少一个前端应用和 API 成功引用。
- 仓库根级 `lint`、`typecheck`、`build` 能运行。
- GitHub Actions 配置完成。

## 11. 风险与约束

- 当前仓库原本是文档仓，脚手架初始化会一次性新增较多文件，需要控制范围，避免把业务实现混入初始化提交。
- `uni-app` 与 `Next.js` 的 monorepo 协同要优先保证可安装和可静态检查，不追求一步到位的完整发布配置。
- 共享规则必须优先进入 `packages/shared-kernel` 或后端分层骨架，不允许散落到页面目录。
- 不批量删除文件或目录，严格遵守仓库级删除限制。

