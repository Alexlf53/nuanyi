# 2026-07-09 ENTERPRISE-PLATFORM-OVERRIDE-READBACK-CLOSEOUT-01

任务状态：已完成；企业端 `/applications` 已把平台客服代录状态读回闭环收成可演示状态。

本轮主题：平台客服代录状态读回 closeout

本轮改动：

1. 申请列表新增“状态来源”列，清楚展示企业 / 平台客服 / 系统。
2. 申请详情继续展示状态来源，并补齐状态处理历史空态收口。
3. 详情历史继续展示来源、前后状态、操作人、备注、时间。
4. 企业自己再次处理后，详情刷新回显时会体现企业来源，不伪造平台历史。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

完成点：

1. 列表和详情都可看到状态来源。
2. 详情可看到平台客服代录/企业处理历史。
3. API 没给字段时只显示自然中文空态。
4. 用户可见工程词已收掉。

仍缺什么：

1. 平台代录写接口仍不在本轮范围。
2. 若 API 后续补更细操作人展示字段，企业端可继续按真实字段增强展示。
