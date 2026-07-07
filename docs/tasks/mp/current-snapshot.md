# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：`main` 已合入小程序职位可见性修复与 status adapter boundary slim 两个切片。
- 当前分支：`fix/mp-job-detail-error-runtime-state-20260707`。
- 最近完成任务 1：`MP-ENTERPRISE-PUBLISHED-JOBS-VISIBILITY-01`；修复小程序职位页把 API 加载失败静默降级成空列表的问题，并补企业端职位上架后小程序可见的 API 应用层回归守卫。
- 最近完成任务 2：`MP-STATUS-ADAPTER-BOUNDARY-SLIM-01`；为小程序状态展示/adapter 边界做第一刀小切片，收回 `我的` 页认证 badge tone 的页面硬编码。
- 最近完成任务 3：`MP-JOB-APPLY-ENTRY-READINESS-GUARD-02`；补强职位详情到投递入口的 source guard，锁住 readiness 缺失、API failure、fallback/mock 文案不得被误写成投递成功或可投递完成态。
- 最近完成任务 4：`MP-PUBLISHED-JOB-LIST-SOURCE-GUARD-01`；补强职位列表/详情 source guard，锁住本地 mock、fallback、API failure 或 publicationState 本地判断不得伪装成企业端已上架真实职位。
- 当前任务：`MP-JOB-DETAIL-ERROR-RUNTIME-STATE-01`；把职位详情页对真实 jobs detail API 的失败消费从“catch 后静默成 `undefined`”收口为 `api / unavailable / error` 三态安全 seam，页面只消费 adapter 给出的中文 runtime copy 与 retry/back 动作。
- 行为边界：职位可见性修复不改 shared-kernel 状态/DTO/权限码，不新增本地职位 fixture；status adapter 切片不改职位、投递、面试、残疾人认证、求职期望的用户可见业务结果，只把既有 badge tone 规则从页面组件回收到 adapter/view model；职位投递入口与已上架职位两刀都只改 verify/docs，不改 runtime 页面和 adapter 行为；当前职位详情错误态这刀只改小程序 detail adapter/page 与 verify/docs，不宣称职位/投递链路生产闭环。
- 验证结果：职位可见性修复已通过真实 HTTP smoke、API job-posting flow、API typecheck、小程序 job API source/mapper/request guards、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；status adapter 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；职位投递入口 guard 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；已上架职位 source guard 切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`；当前职位详情错误态切片已通过定向与全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`，预览目录时间 `2026-07-07 13:36:56 CST`。Sass legacy JS API warning 仍是既有非阻断。
