# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：`main` 已合入小程序职位可见性修复与 status adapter boundary slim 两个切片。
- 当前分支：`test/mp-job-real-api-preview-smoke-20260707`。
- 最近完成任务 1：`MP-ENTERPRISE-PUBLISHED-JOBS-VISIBILITY-01`；修复小程序职位页把 API 加载失败静默降级成空列表的问题，并补企业端职位上架后小程序可见的 API 应用层回归守卫。
- 最近完成任务 2：`MP-STATUS-ADAPTER-BOUNDARY-SLIM-01`；为小程序状态展示/adapter 边界做第一刀小切片，收回 `我的` 页认证 badge tone 的页面硬编码。
- 最近完成任务 3：`MP-JOB-APPLY-ENTRY-READINESS-GUARD-02`；补强职位详情到投递入口的 source guard，锁住 readiness 缺失、API failure、fallback/mock 文案不得被误写成投递成功或可投递完成态。
- 最近完成任务 4：`MP-PUBLISHED-JOB-LIST-SOURCE-GUARD-01`；补强职位列表/详情 source guard，锁住本地 mock、fallback、API failure 或 publicationState 本地判断不得伪装成企业端已上架真实职位。
- 当前任务：`MP-JOB-REAL-API-PREVIEW-SMOKE-01`；补小程序真实 API 本机预览 smoke 与“待用户验收”手动路径，确认 `VITE_MP_JOB_DATA_SOURCE=api`、`VITE_MP_API_BASE_URL=http://127.0.0.1:3001` 条件下 list/detail seam 能消费已发布职位，失败时继续保持 error/retry，不 fallback mock。
- 行为边界：职位可见性修复不改 shared-kernel 状态/DTO/权限码，不新增本地职位 fixture；status adapter 切片不改职位、投递、面试、残疾人认证、求职期望的用户可见业务结果，只把既有 badge tone 规则从页面组件回收到 adapter/view model；职位投递入口与已上架职位两刀都只改 verify/docs，不改 runtime 页面和 adapter 行为；当前真实 API 预览 smoke 这刀只改小程序 scripts/docs，交付“验收前置自检通过/待用户验收”，不宣称用户验收完成或生产闭环完成。
- 验证结果：职位可见性修复已通过真实 HTTP smoke、API job-posting flow、API typecheck、小程序 job API source/mapper/request guards、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；status adapter 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；职位投递入口 guard 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；已上架职位 source guard 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；职位详情错误态切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；当前真实 API 预览 smoke 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`，测试职位标题 `小程序预览联调职位 1783403690949`、职位 ID `job-6`、API base `http://127.0.0.1:3001`，预览目录时间 `2026-07-07 13:55:18 CST`。Sass legacy JS API warning 仍是既有非阻断。
