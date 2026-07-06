# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-job-expectation-edit-guard-pack-20260706`；范围只含 `apps/mp` 求职期望页面/adapter/source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-JOB-EXPECTATION-EDIT-GUARD-PACK-02`；补求职期望编辑交互 seam、字段校验/无障碍文案 guard 与 preview evidence。
- 求职期望 edit seam：`pages/jobs/expectations` 继续只消费 `job-expectation-adapter` view model；展示新增/编辑/删除 readiness 动作、薪资方式、求职状态、工作城市/期望职位/多城市/薪资/行业 helper、至少 1 条/最多 3 条/必填/面议边界。
- 禁止项：本轮不接真实推荐算法、不接求职期望保存 API、不新增 shared-kernel 字典；页面/adapter 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics，不出现保存成功、提交成功、生产闭环、推荐算法完成等口径。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 18:08:07 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是求职状态/城市/行业/薪资面议公共字典与契约、就业支持/无障碍偏好字段、真实求职期望保存 API、推荐/匹配算法。
