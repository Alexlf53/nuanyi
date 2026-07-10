# 2026-07-10 admin-real-api-smoke-closeout-01

## 主题
平台投递线索池真实 API 主链 smoke 收口。

## 本轮改动
- 清理 `/leads` 详情页用户可见工程味文案，把“跟进记录占位”改回业务文案“跟进记录”。
- 同步更新 `/leads` smoke source typecheck，保持页面展示与本地校验一致。
- 复核当前 adapter 主链：列表、详情、分配、跟进、完单、SLA 标红、代录状态入口均仍走 `/admin/application-leads` 与对应 write endpoints。

## Smoke 记录
- `curl -I http://127.0.0.1:3003/leads` 返回 HTTP 200。
- 本地 `http://127.0.0.1:3001/api/v1/health` 当前不可达，未能做真实 write action 联调。

## 验证
- `pnpm --filter @nuanyi/admin-web build`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `git diff --check`

## Stop line
- 当前 stop line 在本地 API 环境：3001 未启动，无法现场确认真实接口回包是否完整覆盖分配 / 跟进 / 完单 / 代录状态后的 detail 刷新。
- 若 `override-status`、`assign`、`follow-records`、`complete` 其中任一接口不返回最新 detail shape，需由 API 统一补齐；平台端不硬造成功或本地拼接历史。
