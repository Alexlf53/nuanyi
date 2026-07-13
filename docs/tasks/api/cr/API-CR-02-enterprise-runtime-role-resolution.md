# API-CR-02 Enterprise Runtime Role Resolution

## 目标

按 ADR-001 的 RBAC 模型，从持久化账号/角色/权限映射解析企业运行时 `requestContext`；删除企业运行时硬编码管理员角色和权限 fallback。

## 前置

`API-CR-01-AUTH-SOURCE-UNIFICATION` 已合入；先读取 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`。本轮不提前读取 CR-03 至 CR-05。

## 实施范围

1. 补齐或复用企业账号与角色权限映射的 Prisma 读模型；不复制 Aegis 的 Java/Spring 代码。
2. `session -> role mapping -> permissions -> requestContext` 必须是一条真实运行链。
3. 企业管理员、HR 等已有角色按持久化权限解析；解析失败拒绝，不默认管理员。
4. 保持现有路由元数据、DTO 和结构化 401/403 契约。

## 验收

- 管理员 token 获得持久化权限，HR token 不获得账号/角色管理权限。
- 重启后两类 token 的角色和权限保持一致。
- 未知 role、缺失映射和跨企业 token 均拒绝，不能扩大权限。
- 真实 PostgreSQL/HTTP contract、typecheck、build、diff check、handoff、clean 全通过。

## 非目标

不覆盖全量路由 guard、历史角色迁移语义、三端前端改造、首次登录弹窗和数据范围查询；这些由后续任务负责。
