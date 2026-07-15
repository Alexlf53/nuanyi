# ADR-002: 平台端 MVP Token 存储边界

## 状态

Accepted

## 日期

2026-07-15

## 背景

平台端当前登录 API 返回短期 session 数据，浏览器通过统一 `admin-api-client.ts` 将其写入 `nuanyi.admin.session`，业务 API 从同一 seam 读取并发送 Bearer。当前 MVP 仍有一部分 API 兼容 account header；它们不是前端授权真源，菜单、页面和按钮仍须基于 session permissions，服务端必须校验认证与权限。

直接把 localStorage token 迁移到 BFF 或 HttpOnly cookie 会同时改变 API、代理、CSRF 与登出契约，超出当前 MVP header seam 的收口范围。

## 决策

MVP 阶段保留单一 `localStorage + Bearer` session seam：

- 只有 `admin-api-client.ts` 负责序列化与读取平台 session；登录成功后只通过 `saveAdminSession` 写入。
- 业务请求和受控材料预览只从 `getAdminSession()` 取得 token，并以 `Authorization: Bearer <token>` 发送。
- accountId、roleCode 和兼容 header 只能作为既有传输兼容口，不能扩展为前端权限或身份真源。
- 不在本 ADR 中引入 BFF、HttpOnly cookie 或改造 API。

## MVP 禁止项

- token 不得出现在 URL query/hash、路径、跳转参数、分析事件或下载文件名中。
- token 不得写入 console、日志、监控标签、toast、错误文案或接口响应展示。
- 不得用 mock、demo 或环境变量 fallback 伪造平台高权限 session。
- 不得在页面、adapter 或新 client 中新增第二套 token 读写；不得把 accountId/roleCode header 当作前端授权判断。

## 已知风险

localStorage 可被同源 XSS 读取；本决策只限制扩散，不能消除该风险。MVP 期间必须维持严格输入输出边界、避免不可信脚本与 HTML 注入，并继续由 API 校验 Bearer 和权限。

## 后果与后续

生产级认证任务应以独立迁移完成以下事项，再 supersede 本 ADR：

- BFF 或同源认证边界，使用 HttpOnly、Secure、SameSite cookie。
- CSRF 防护与服务端请求来源校验。
- session 到期刷新、显式登出、服务端撤销与多端失效策略。
- 删除 localStorage token、旧 account header 兼容口及对应前端迁移代码。
