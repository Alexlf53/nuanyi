# MP-CR-06 页面边界拆分

只拆一个明确的小程序业务页面边界，保持 adapter/composable 提供 API 数据、权限和错误态，页面组件不复制 DTO 或业务状态机；不改 API、投递、认证或消息语义。

验收：目标页面 source guard、小程序 typecheck/vite build、`git diff --check`、handoff、commit、clean 全通过。
