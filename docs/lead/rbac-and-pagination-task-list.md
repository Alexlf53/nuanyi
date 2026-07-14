# RBAC 升级与分页收口任务清单

更新日期：2026-07-14

本清单合并当前未收口的 Prisma 分页任务与 RBAC 升级任务。每个任务必须独立完成验证、handoff、commit 和 clean 后，才能进入下一项。

## 执行规则

1. 派活要具体，任务要够细
2. API 每次只处理一个任务切片，不并行修改多个查询域或账号域。
3. 平台端、企业端只能消费已正式定义的 API/DTO，不得用 mock 或静态权限矩阵伪造成功。
4. 涉及 schema 的任务必须包含 migration、回填策略和 PostgreSQL 重启读回验证。
5. 保留当前 header session seam；本清单不引入 JWT、Redis 或真实登录体系。

## P0：已有实现先合入

### `API-PERF-JOB-QUERY-PAGINATION-MINIAPP-01`

负责人：小习

状态：已合入；contract 收口提交 `7f1669ec`，handoff 对齐提交 `c06209a7`。

结果：小程序公开职位 Prisma 分页 contract 已收口；本轮仅补 contract/handoff，未改运行时代码。

### `API-PERF-JOB-QUERY-PAGINATION-ENTERPRISE-01`

负责人：小习

状态：已合入；提交 `9136ddf5` 已在当前分支。

结果：企业职位 Prisma 分页已合入，company/status/filter/page/pageSize/count 查询已落地。

### `API-PERF-JOB-AUDIT-KEYWORD-CONTRACT-01`

负责人：小习

状态：主线代码已体现，可视为已落地；当前清单已同步收口。

结果：平台职位审核 keyword 服务端筛选契约已在主线生效并完成文档收口。

## P0：平台员工账号底座

### `API-A05-RBAC-MULTI-ROLE-CONTRACT-01`

负责人：小习

状态：已合入；收口提交 `af0c7463`、`8a76856b`。

结果：角色、账号角色绑定、角色状态、保留角色和审计 DTO 已统一。

### `API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`

负责人：小习

状态：已合入；统一收口提交 `6ca1caaa`、映射修正提交 `5f9bc988`。

结果：`RbacAccountRole` 多对多关系、角色生命周期字段、migration 与回填已完成；运行时真源已切到账号-角色关系表。

### `API-A05-ADMIN-ACCOUNT-RUNTIME-CRUD-01`

负责人：小习

状态：已合入；已被统一收口提交 `6ca1caaa` 覆盖。

结果：平台员工账号 list/create/enable-disable 真实 API 已并入统一收口。

### `API-A05-RBAC-ACCOUNT-ROLE-BINDING-01`

负责人：小习

状态：已合入；已被统一收口提交 `6ca1caaa` 覆盖。

结果：账号角色查询、绑定、解绑能力已并入统一收口。

## P1：角色生命周期与运行时

### `API-A05-RBAC-ROLE-CREATE-01`

状态：已合入；已被统一收口提交 `6ca1caaa` 覆盖。

结果：自定义角色创建、编码唯一校验、权限初始绑定已并入统一收口。

### `API-A05-RBAC-ROLE-LIFECYCLE-01`

状态：已合入；已被统一收口提交 `6ca1caaa` 覆盖。

结果：角色 disable/delete 与保留角色保护已并入统一收口。

### `API-A05-RBAC-MULTI-ROLE-RESOLUTION-01`

状态：已合入；统一收口提交 `6ca1caaa`，platform/admin surface 修正提交 `5f9bc988`。

结果：运行时已按多个角色计算权限并集。

### `API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01`

状态：基础三刀已合入 `main`：enterprise company scope 提交 `00a2475d`，platform reviewer scope 提交 `798da0c0`，miniapp self scope 提交 `1d2636a8`。语义统一尾项已继续收口一刀：enterprise jobs `submit` 越权语义统一提交 `e3f5b6fc` 已进专用主线工作链。

说明：本任务是 MVP 阶段必须完成的基础数据范围约束，用于防止越权；当前目标不是做“用户可配置的数据范围平台”，而是先完成后端硬边界收口。

当前进度：

- 已完成：enterprise company scope 第一最小切片，enterprise jobs 的 list/detail/write contract 已补齐并合入 `main`。
- 已完成：platform reviewer scope 第二最小切片，残疾证审核 list/detail/write contract 已补齐并合入 `main`。
- 已完成：miniapp self scope 第三最小切片，小程序 applications 本人范围 contract 已补齐并合入 `main`。
- 已完成：enterprise jobs `submit` 越权写路径从安全 `404` 统一成结构化 `403`，提交 `e3f5b6fc`。
- 待完成：继续按业务族补其它 detail/write 的 404/403 语义统一收口。

后续非 MVP 增量（不并入本任务）：数据范围从固定后端规则升级为“角色/账号可配置策略”。

### `API-A05-ADMIN-ACCOUNT-MINIMAL-CONTRACT-01`

负责人：小习

状态：已完成并合入专用主线工作链；提交 `b1c21c07`。

结果：平台账号最小正式契约已落地，已解锁平台端账号列表真实读回。

### `API-A05-ENTERPRISE-ACCOUNT-ROLE-BINDING-RELATION-ALIGN-01`

负责人：小习

状态：未开始；这是 `17dda490` 合入后的必要收口任务。风险已确认：如果继续沿用 `5fea4d65` 的旧“只改 roleCode 投影”写链，企业账号绑定/解绑后真实权限不会跟着变化。

目标：把企业账号绑定/解绑正式写链对齐到 `rbac_account_roles` 真源，不能再只写 `roleCode`。

最小范围：

- 企业账号角色查询从真实关系表读回
- replace 绑定 / 解绑正式写 `rbac_account_roles`
- 当前可继续只支持 `0/1` 个角色，但写链必须是真关系表
- `roles[]` 读模型与真实关系表一致

验收：绑定后真实权限生效；解绑后真实权限失效；contract/test 能证明 relation 写链与 real session 读链一致；typecheck、build、diff check 通过。

依赖：`API-A05-RBAC-MULTI-ROLE-POSTGRES-E2E-01` 第一刀、`API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`。

### `API-A05-ADMIN-ACCOUNT-WRITE-ACTIONS-01`

负责人：小习

状态：已合入当前工作链；平台账号新增、启停与真实读回由 `75ee2944`、`2258080f`、`e727233e` 收口。

目标：补平台账号写动作最小正式 API，在已完成的平台账号列表契约基础上继续解锁新增与启停。

最小范围：

- `POST /api/v1/admin/settings/accounts`
- `PATCH /api/v1/admin/settings/accounts/:accountId/status`
- 结构化错误、最小 DTO、审计记录

验收：平台端可基于真实 API 完成新增账号、启停账号并重新读回；contract、typecheck、build、diff check 通过。

依赖：`API-A05-ADMIN-ACCOUNT-MINIMAL-CONTRACT-01`、`API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`。

### `API-A05-ADMIN-ACCOUNT-ROLE-BINDING-01`

负责人：小习

状态：已合入当前工作链；平台账号角色查询、绑定、解绑与 PostgreSQL 读回由 `75ee2944`、`2258080f`、`e727233e` 收口。

目标：补平台账号角色查询、绑定、解绑正式 API，并把写链对齐到 `rbac_account_roles` 真源。

最小范围：

- 查询某账号当前绑定角色
- 绑定角色
- 解绑角色
- 读链 / 写链都以 `rbac_account_roles` 为真源，不再只依赖 `roleCode`

验收：平台账号绑定/解绑后真实权限变化可读回；contract、typecheck、build、diff check 通过。

依赖：`API-A05-ADMIN-ACCOUNT-WRITE-ACTIONS-01`、`API-A05-RBAC-ACCOUNT-ROLE-SCHEMA-01`。

### `API-A05-ENTERPRISE-ACCOUNT-MULTI-ROLE-REPLACE-01`

负责人：小习

状态：未开始；当前企业账号绑定 API 仍只支持 `roleIds` 为 `0/1`。

目标：把企业账号从单角色写口升级成真正多角色 replace。

最小范围：

- `roleIds[]` 支持多个角色
- 真实写入 `rbac_account_roles`
- `roles[]` 读模型与真实关系表一致
- 不再把单选角色当作长期约束

验收：一个企业账号可同时绑定多个角色；绑定/解绑后真实权限按并集变化；contract、typecheck、build、diff check 通过。

依赖：`API-A05-ENTERPRISE-ACCOUNT-ROLE-BINDING-RELATION-ALIGN-01`、`API-A05-RBAC-MULTI-ROLE-RESOLUTION-01`。

### `API-A05-ENTERPRISE-ROLE-LIFECYCLE-01`

负责人：小习

状态：未开始。

目标：补企业角色完整生命周期，不再只停在权限读回/保存。

最小范围：

- 新增角色
- 启停角色
- 删除角色
- 保留角色保护
- 已绑定账号保护

验收：企业角色可 create / disable / delete；保留角色与已绑定账号保护生效；contract、typecheck、build、diff check 通过。

依赖：`API-A05-RBAC-ROLE-CREATE-01`、`API-A05-RBAC-ROLE-LIFECYCLE-01`、`API-A05-ENTERPRISE-ACCOUNT-MULTI-ROLE-REPLACE-01`。

## P1：前端接入

### `ADMIN-A05-ACCOUNT-MULTI-ROLE-READBACK-01`

负责人：小毛

状态：已完成并合入当前工作链；平台账号页最小真实列表读回提交 `54b39a98` 已完成，新增/启停提交 `d54d5e52` 已完成，账号角色绑定/解绑提交 `e31841b1` 已完成。

结果：平台账号页已完成账号列表真实读回、新增、启停、角色绑定/解绑与 fail-closed 错误态。

### `ADMIN-A05-ACCOUNT-LIFECYCLE-RUNTIME-01`

负责人：小毛

状态：已完成并合入当前工作链；提交 `d54d5e52` 已补平台账号新增、启停、失败态提示与列表重新读回，提交 `e31841b1` 已补账号角色查询、绑定、空数组解绑与保存后读回。

目标：补平台账号管理页运行时闭环。

最小范围：

- 新增账号
- 启停账号
- 角色绑定 / 解绑
- 失败态提示

验收：平台账号管理页可基于真实 API 完成新增、启停、绑定、解绑并真实读回；不引入 mock 或本地假数据。

依赖：`API-A05-ADMIN-ACCOUNT-WRITE-ACTIONS-01`、`API-A05-ADMIN-ACCOUNT-ROLE-BINDING-01`。

### `ADMIN-A05-CUSTOM-ROLE-LIFECYCLE-01`

负责人：小毛

状态：已继续推进并合入当前工作链；平台角色生命周期页运行时接入提交 `63d9faed` 已完成。当前已具备新增角色、启停角色、删除角色、保留角色保护、绑定账号保护失败反馈。

结果：平台角色页已接入新增、启停、删除、保留角色保护和绑定账号保护失败反馈。

### `ENTERPRISE-A05-ACCOUNT-MULTI-ROLE-READBACK-01`

负责人：小蒋

状态：已继续推进并合入当前工作链；企业账号页后半段运行时接入提交 `62c529b5` 已完成。当前已具备账号角色列表真实读回、绑定角色、解绑角色、无效角色/停用角色/权限失败提示。PostgreSQL smoke 仍待真实环境。

结果：企业账号页已完成角色列表真实读回、绑定/解绑和失败态提示；PostgreSQL smoke 仍待单独验收。

### `ENTERPRISE-A05-ACCOUNT-MULTI-ROLE-RUNTIME-02`

负责人：小蒋

状态：预备第一刀已合入当前工作链；提交 `71d1349f` 已把企业账号页收成多角色读回友好结构，并显式保留当前 API 只支持 0/1 个 `roleIds` 的写口约束。真正多角色写入仍等待 API 前置。

目标：把企业账号页从当前单选角色运行时升级成真正多角色运行时。

最小范围：

- 多角色选择
- 多角色绑定 / 解绑
- 多角色读回
- 多角色并集下的菜单 / 按钮 / 页面权限表现收口

验收：企业账号页可处理多个角色并真实读回；前端行为与 API 的多角色 replace 契约一致。

依赖：`API-A05-ENTERPRISE-ACCOUNT-MULTI-ROLE-REPLACE-01`。

### `ENTERPRISE-A05-ROLE-LIFECYCLE-RUNTIME-01`

负责人：小蒋

状态：未开始。

目标：补企业角色管理页运行时闭环。

最小范围：

- 新增角色
- 启停角色
- 删除角色
- 保留角色保护
- 已绑定账号保护失败提示

验收：企业角色页基于真实 API 完成 lifecycle 动作并真实读回；不引入 mock 或静态真源。

依赖：`API-A05-ENTERPRISE-ROLE-LIFECYCLE-01`。

### `ENTERPRISE-A05-ACCOUNT-POSTGRES-SMOKE-01`

负责人：小蒋

状态：阻塞，等待本地 API/PostgreSQL 可连接。

目标：单独验收现有企业员工账号闭环，不把它和多角色 UI 改造混在一起。

验收：创建员工、角色读回、初始密码 `123456` 登录、`mustChangePassword` 读回、改密、重启 API 后新密码登录均基于真实 PostgreSQL 完成。

依赖：企业员工账号 API；不依赖自定义角色生命周期。

## P2：最终验收与清理

### `API-A05-RBAC-MULTI-ROLE-POSTGRES-E2E-01`

状态：第一刀已合入专用主线，提交 `f88bc2d3`；当前只打通了 enterprise 真链路，admin / miniapp 仍未纳入同一批 E2E。

结果：enterprise 真链路第一刀已打通；admin / miniapp 仍待补齐。

### `API-A05-RBAC-LEGACY-ROLECODE-CLEANUP-01`

状态：未开始。

目标：确认运行时、session 和前端不再依赖单一 `roleCode`，再单独评估删除旧字段。

依赖：多角色 E2E 通过。

## 检查点

### Checkpoint A：账号基础

- [x] 三个分页提交已完成 CR/合入或主线收口
- [x] RBAC contract、schema migration、回填和账号 CRUD 通过
- [ ] PostgreSQL 重启读回通过（当前仅 enterprise 真链路第一刀已进主线）

### Checkpoint B：多角色运行时

- [x] 角色生命周期和账号绑定通过
- [x] 多角色权限并集通过
- [x] 基础 data scope 三类主范围已落地（enterprise company / 平台审核员 / 小程序本人）
- [ ] 平台端和企业端真实 API 读回部分完成：平台角色权限读回已接真源；enterprise real session 已切到 `rbac_account_roles` 真源；企业绑定/解绑写链与企业端页面接入均已完成；平台账号 API 最小契约与平台账号页真实列表读回均已完成；平台角色生命周期页运行时接入也已完成。当前主要剩平台账号完整生命周期、企业账号真正多角色 replace、企业角色完整生命周期，以及企业端真实 PostgreSQL smoke。

### Checkpoint C：最终收口

- [ ] 多角色 PostgreSQL E2E 通过
- [ ] 旧 `roleCode` 仅保留必要兼容，不再作为运行时唯一真源

## 推荐顺序

1. API / 平台端收口平台账号完整生命周期：新增、启停、角色绑定/解绑。
2. 企业端执行 `ENTERPRISE-A05-ACCOUNT-POSTGRES-SMOKE-01` 真实验收。
3. API / 企业端收口企业账号真正多角色 replace 与企业角色完整生命周期。
4. API 继续收口 data scope 其它业务族的 404 / 403 语义统一。
5. 继续扩展 PostgreSQL E2E，补 admin / miniapp 真链路，最后清理旧 `roleCode` 依赖。
