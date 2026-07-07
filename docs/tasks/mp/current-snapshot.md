# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：`main` 已合入小程序职位可见性修复与 status adapter boundary slim 两个切片。
- 最近完成任务 1：`MP-ENTERPRISE-PUBLISHED-JOBS-VISIBILITY-01`；修复小程序职位页把 API 加载失败静默降级成空列表的问题，并补企业端职位上架后小程序可见的 API 应用层回归守卫。
- 最近完成任务 2：`MP-STATUS-ADAPTER-BOUNDARY-SLIM-01`；为小程序状态展示/adapter 边界做第一刀小切片，收回 `我的` 页认证 badge tone 的页面硬编码。
- 行为边界：职位可见性修复不改 shared-kernel 状态/DTO/权限码，不新增本地职位 fixture；status adapter 切片不改职位、投递、面试、残疾人认证、求职期望的用户可见业务结果，只把既有 badge tone 规则从页面组件回收到 adapter/view model。
- 验证结果：职位可见性修复已通过真实 HTTP smoke、API job-posting flow、API typecheck、小程序 job API source/mapper/request guards、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；status adapter 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`。Sass legacy JS API warning 仍是既有非阻断。
