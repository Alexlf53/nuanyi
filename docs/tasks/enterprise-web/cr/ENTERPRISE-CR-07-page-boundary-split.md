# ENTERPRISE-CR-07 页面边界拆分

只拆一个明确的企业端业务页面边界，保持 adapter/facade/action helper 负责 API、权限和错误态，页面组件负责展示与交互编排；不改 API、DTO、状态机或用户可见业务行为。

验收：目标页面 source guard、企业端 typecheck/build、`git diff --check`、handoff、commit、clean 全通过。
