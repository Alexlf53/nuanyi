# ADR-001: API RBAC 复用 Aegis 权限模型

## Status

Accepted

## Date

2026-07-13

## Context

当前 API RBAC 的问题不在权限码本身，而在认证真源、角色解析、路由 guard 和数据范围之间存在多套实现。Aegis 是可参考的成熟 RBAC 后台项目：

- 来源：[OOMEcho/aegis](https://github.com/OOMEcho/aegis)
- 许可证：MIT
- 模型：账号/角色、角色/权限、URL/按钮/数据范围授权、统一当前用户上下文。

Aegis 使用 Java/Spring Security/MyBatis，不能直接搬运行时代码到 NestJS/Prisma。

## Decision

API-CR-02 至 API-CR-05 按 Aegis 的权限模型和请求链重构，保留暖益的技术栈与业务契约：

1. 登录后由 Prisma session 解析当前账号、surface、company/user scope。
2. 统一形成 `requestContext`，路由 guard 和业务数据范围都消费它。
3. 角色、权限码、角色权限映射使用 Prisma 持久化来源；不再以硬编码管理员权限作为运行时真源。
4. 路由权限继续使用现有 `RequireRoutePermission` 元数据；Aegis 的 URL/按钮/数据三级模型映射为路由 guard、前端权限消费、查询/写入数据范围。
5. 每个 CR 只实现一个边界，并用真实 PostgreSQL/HTTP contract 验收；不复制 Aegis 的 Java 认证过滤器、JWT 实现或 ORM。

## Scope Mapping

| Aegis 能力 | 暖益落点 |
| --- | --- |
| 账号/角色关系 | `auth_accounts` + 后续角色映射 Prisma 模型 |
| 角色/权限关系 | `rbac_roles`、`rbac_permissions`、`rbac_role_permissions` |
| URL/按钮权限 | `RequireRoutePermission` + 三端消费契约 |
| 数据权限 | foundation data-scope policy，按平台/企业/求职者范围执行 |
| 当前用户上下文 | `session-adapter` -> `requestContext` |

## Non-goals

- 不引入 Java/Spring 运行时或新的 RBAC 依赖。
- 不复制 Aegis 的 JWT、Redis、文件、限流、通知等无关模块。
- 不在前端重新实现授权；前端只消费 API 返回的权限与 403。
- 不把首次登录弹窗或强制改密策略混入 RBAC 重构。

## Implementation Order

`API-CR-01` 先完成企业认证真源；随后按 `02 -> 03 -> 04 -> 05` 顺序推进角色解析、路由覆盖、历史角色迁移语义和真实账号/RBAC E2E。每项完成真实 contract、typecheck、build、handoff 和 clean 后才能进入下一项。
