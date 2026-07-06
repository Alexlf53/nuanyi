# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-job-expectation-module-seam-pack-20260706`；范围只含 `apps/mp` 求职期望页面/adapter seam/source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-JOB-EXPECTATION-MODULE-SEAM-PACK-01`；补求职期望入口、文档字段表单 seam、source guard 与 preview evidence。
- 求职期望 seam：职位页加号和我的页入口统一走 `jobExpectations` 导航；新增 `pages/jobs/expectations` 只消费 `job-expectation-adapter` view model，展示工作城市、期望职位、其他感兴趣城市、薪资要求、期望行业、求职状态和 3 项上限/至少 1 项提示。
- 禁止项：本轮不接真实推荐算法、不接求职期望保存 API、不新增 shared-kernel 字典；页面/adapter 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics，不出现保存成功、生产闭环、推荐算法完成等口径。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 17:53:43 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是求职状态/城市/行业/薪资面议公共字典与契约、就业支持/无障碍偏好字段、真实求职期望保存 API、推荐/匹配算法。
