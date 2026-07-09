# 2026-07-09 ENTERPRISE-PLATFORM-OVERRIDE-READBACK-MVP-01

任务状态：已完成；企业端 `/applications` 详情已补平台客服代录状态来源和状态历史读回展示。

本轮主题：平台客服代录状态读回

本轮改动：

1. `DeliveryRecord` 新增状态历史摘要字段。
2. delivery mapper 把 API `statusHistory` 映射成可展示的来源、前后状态、操作人、备注、时间。
3. `/applications` 详情新增“状态来源与处理历史”区块，优先展示平台客服代录与企业/系统状态处理历史。
4. 状态处理提示文案去掉工程词，保留自然中文失败态。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

完成点：

1. 申请列表/详情可展示状态来源：企业 / 平台客服 / 系统。
2. 申请详情可展示代录/处理历史：来源、前后状态、操作人、备注、时间。
3. 企业自己更新状态后，详情最新历史也能显示企业来源。
4. API 没有历史字段时，页面只显示自然中文空态，不伪造历史。

仍缺什么：

1. 平台代录写接口不在本轮范围。
2. 更细的操作人姓名、客服身份说明仍依赖 API 继续补字段。
