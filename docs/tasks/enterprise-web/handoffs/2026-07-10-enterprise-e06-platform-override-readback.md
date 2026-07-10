# ENTERPRISE-E06-PLATFORM-OVERRIDE-READBACK-01

## 改动

- `/interviews` 列表新增“状态来源”，从面试状态历史 latest source 读回：企业、平台客服、求职者、系统或未记录。
- `/interviews` 详情状态历史补充来源、操作人、时间和前后状态，不把平台线索内部状态混入企业端面试状态。
- 面试详情缺失字段空态改为自然中文“未填写”，去掉用户可见工程提示。
- applications 侧现有列表/详情已展示状态来源和处理历史；本轮未新增平台代录写入口。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- 已重启企业端服务：`http://127.0.0.1:3002`。
- `/applications` HTTP 200；`/interviews` HTTP 200。

## 边界与风险

- 最新 `origin/main` 未包含 `docs/tasks/enterprise-web/current-task.json`，本轮按派工消息中的 E06 任务口径执行。
- 不改 API、shared-kernel、平台端、小程序端。
- 不做平台代录写入口、人才搜索、VIP、复杂权限或复杂日程。
- API 如果不返回更细操作人姓名，只展示当前 `operatorId`；企业端不硬拼客服身份或伪造历史。
