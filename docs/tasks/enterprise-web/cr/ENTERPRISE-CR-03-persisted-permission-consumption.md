# ENTERPRISE-CR-03 Persisted Permission Consumption

## 目标

企业端角色、权限和导航授权只消费 API-CR-02 返回的持久化权限结果，不再依赖 cookie `roleCode` 推导权限或本地静态角色矩阵。

## 只读范围

1. `apps/enterprise-web/src/features/enterprise-session`
2. 企业 RBAC API client、角色/账号页面和导航 permission facade
3. API-CR-02 的真实 auth/RBAC HTTP contract 与共享 DTO

## 实施范围

1. 登录后或 session refresh 时读取 API 权限结果，并让页面权限 facade、角色页和导航消费该结果。
2. 请求统一携带 Bearer token；401/403 显示现有统一错误态，不回退管理员权限。
3. 保留稳定展示元信息和现有 DTO，不在前端新增权限码、角色映射或业务状态机。

## 验收

- Admin/HR/Readonly 的菜单、按钮和角色页权限来自 API 读回，刷新/重启后保持一致。
- HR 访问 RBAC 管理动作得到结构化 403，未登录得到 401。
- 移除本地 roleCode/静态 permission 作为授权真源的路径；typecheck、build、真实 API smoke、diff check、handoff、commit、clean 全部通过。

## 边界

本轮只消费 API 已有权限合同，不修改 API、shared-kernel、业务 DTO、账号 CRUD 或首次改密交互。
