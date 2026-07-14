# RBAC 升级与分页收口任务清单

更新日期：2026-07-14

本清单合并当前未收口的 Prisma 分页任务与 RBAC 升级任务。每个任务必须独立完成验证、handoff、commit 和 clean 后，才能进入下一项。

## 执行规则

1. API 每次只处理一个任务切片，不并行修改多个查询域或账号域。
2. 平台端、企业端只能消费已正式定义的 API/DTO，不得用 mock 或静态权限矩阵伪造成功。
3. 涉及 schema 的任务必须包含 migration、回填策略和 PostgreSQL 重启读回验证。
4. 保留当前 header session seam；本清单不引入 JWT、Redis 或真实登录体系。

## P0：已有实现先合入

### `API-PERF-JOB-QUERY-PAGINATION-MINIAPP-01`

负责人：小习

状态：已实现，待 CR/合入。

目标：合入小程序公开职位 Prisma `where/orderBy/skip/take/count` 查询。

验收：公开状态、keyword/city/experience/education 筛选和 pagination 与现有 DTO 一致；contract、typecheck、build、diff check 通过。

当前提交：`6049f079`。

### `API-PERF-JOB-QUERY-PAGINATION-ENTERPRISE-01`

负责人：小习

状态：已实现，待 CR/合入。

目标：合入企业职位 company/status/filter/page/pageSize/count Prisma 查询。

验收：企业数据范围不变；分页和总数均由 Prisma 查询提供；contract、typecheck、build、diff check 通过。

当前提交：`9136ddf5`。

### `API-PERF-JOB-AUDIT-KEYWORD-CONTRACT-01`

负责人：小习

状态：已实现，待 CR/合入。

目标：合入平台职位审核 keyword 服务端查询契约。

验收：keyword 下推到 Prisma `where`；标题/企业名称筛选、分页、总数和未传 keyword 行为一致。

当前提交：`408f7da7`。

## P0：平台员工账号底座

### `API-A05-RBAC-MULTI-ROLE-CONTRACT-01`

负责人：小习

状态：已实现，待 CR/合入；提交 `d3824283`。

目标：先定义角色、账号角色绑定、角色状态、保留角色和审计 DTO。

验收：API、平台端、企业端使用同一份契约；契约明确角色数组、绑定/解绑结果和兼容期的 `roleCode`。

### `API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`

负责人：小习

状态：已实现，待 CR/合入；提交 `c9b3edae`。

目标：新增账号-角色多对多关系表、角色生命周期字段和 Prisma migration。

范围：新增 `RbacAccountRole`；为 `RbacRole` 增加 `protected/status`；回填现有 `AuthAccount.roleCode`；保留旧字段作为过渡兼容，不立即删除。运行时以账号-角色关系表为真源，不能再把 session 中的单一 `roleCode` 当作最终角色来源。

验收：一个账号可绑定多个角色，一个角色可绑定多个账号；唯一约束、索引、保留角色标记、角色状态、回填和重启读回通过。header session 只作为现有 seam，权限计算通过 `accountId` 读角色关系。

依赖：`API-A05-RBAC-MULTI-ROLE-CONTRACT-01`。

### `API-A05-ADMIN-ACCOUNT-RUNTIME-CRUD-01`

负责人：小习

状态：已实现，待 CR/合入；CR 修正提交 `6baadd2d`。

目标：实现平台员工账号 list/create/enable-disable 的真实 API、DTO、Prisma 读写和操作审计。

范围：复用 `auth_accounts`、现有 RBAC source、session seam 和 audit writer；本任务不实现多角色绑定。

验收：创建员工后 PostgreSQL 重启仍可读回；结构化 403/4xx；写操作有审计记录；初始密码规则沿用现有产品口径。

依赖：`API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`。

### `API-A05-RBAC-ACCOUNT-ROLE-BINDING-01`

负责人：小习

状态：已实现，待 CR/合入；CR 修正提交 `59d54cb6`。

目标：实现账号角色查询、批量绑定和解绑。

验收：只允许绑定有效角色；绑定/解绑后重新读回；跨平台、跨企业范围操作被拒绝；变更写审计日志。

依赖：`API-A05-ADMIN-ACCOUNT-RUNTIME-CRUD-01`、`API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`。

## P1：角色生命周期与运行时

### `API-A05-RBAC-ROLE-CREATE-01`

状态：已实现，待 CR/合入；CR 二次修正提交 `53434382`。

目标：实现自定义角色创建、编码唯一校验、权限初始绑定。

验收：`POST /roles` 成功写入并读回；重复编码返回结构化错误；系统保留角色不可覆盖。

依赖：多角色 schema、共享契约。

### `API-A05-RBAC-ROLE-LIFECYCLE-01`

状态：已实现，待 CR/合入；CR 修正提交 `783417d6`。

目标：实现角色 disable/delete 和保留角色保护。

验收：保留角色不可停用/删除；已绑定账号的角色不能直接删除；操作写审计日志。

依赖：`API-A05-RBAC-ROLE-CREATE-01`。

### `API-A05-RBAC-MULTI-ROLE-RESOLUTION-01`

状态：未开始。

目标：运行时按多个角色计算权限并集。

验收：任一角色拥有权限即可访问；角色停用或解绑后权限立即变化；结构化 403 保持一致。

依赖：账号角色绑定、角色权限持久化。

### `API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01`

状态：未开始。

目标：将多角色结果接入平台、企业、小程序数据范围。

验收：平台审核员、企业公司、求职者本人范围覆盖列表、详情和写操作；多角色不能越权扩大范围。

依赖：多角色权限解析。

## P1：前端接入

### `ADMIN-A05-ACCOUNT-MULTI-ROLE-READBACK-01`

负责人：小毛

状态：已派第一段确认，等待 API 分支合入后实现。

目标：平台员工管理页面接入账号列表、新增、多角色绑定、启停和真实读回。

依赖：平台员工账号 API、账号角色绑定 API。

### `ADMIN-A05-CUSTOM-ROLE-LIFECYCLE-01`

负责人：小毛

状态：已派第一段确认，等待 API 分支合入后实现。

目标：平台角色页面接入新增、编辑权限、启停、删除、保留角色保护和绑定账号保护。

依赖：角色生命周期 API。

### `ENTERPRISE-A05-ACCOUNT-MULTI-ROLE-READBACK-01`

负责人：小蒋

状态：已派第一段确认，等待 API 分支合入后实现；PostgreSQL smoke 仍待真实环境。

目标：企业员工页面从单一 roleCode 改为多角色展示、绑定/解绑和真实权限失败反馈。

依赖：多角色 schema、账号角色绑定 API。

### `ENTERPRISE-A05-ACCOUNT-POSTGRES-SMOKE-01`

负责人：小蒋

状态：阻塞，等待本地 API/PostgreSQL 可连接。

目标：单独验收现有企业员工账号闭环，不把它和多角色 UI 改造混在一起。

验收：创建员工、角色读回、初始密码 `123456` 登录、`mustChangePassword` 读回、改密、重启 API 后新密码登录均基于真实 PostgreSQL 完成。

依赖：企业员工账号 API；不依赖自定义角色生命周期。

## P2：最终验收与清理

### `API-A05-RBAC-MULTI-ROLE-POSTGRES-E2E-01`

状态：未开始。

目标：真实 PostgreSQL 验证创建角色、分配权限、创建账号、绑定多个角色、登录、停用角色、解绑和重启读回。

依赖：全部 API 和前端接入任务。

### `API-A05-RBAC-LEGACY-ROLECODE-CLEANUP-01`

状态：未开始。

目标：确认运行时、session 和前端不再依赖单一 `roleCode`，再单独评估删除旧字段。

依赖：多角色 E2E 通过。

## 检查点

### Checkpoint A：账号基础

- [ ] 三个分页提交完成 CR/合入
- [ ] RBAC contract、schema migration、回填和账号 CRUD 通过
- [ ] PostgreSQL 重启读回通过

### Checkpoint B：多角色运行时

- [ ] 角色生命周期和账号绑定通过
- [ ] 多角色权限并集和数据范围通过
- [ ] 平台端和企业端真实 API 读回通过

### Checkpoint C：最终收口

- [ ] 多角色 PostgreSQL E2E 通过
- [ ] 旧 `roleCode` 仅保留必要兼容，不再作为运行时唯一真源

## 推荐顺序

1. CR/合入三个职位分页提交。
2. 完成共享 contract 和账号-角色多对多 schema。
3. 完成平台员工账号 CRUD API。
4. 完成角色 create/disable/delete 和账号绑定。
5. 平台端接入员工账号与自定义角色页面。
6. 完成多角色权限解析和数据范围。
7. 企业端接入多角色页面。
8. 执行 PostgreSQL E2E，最后清理旧 `roleCode` 依赖。
