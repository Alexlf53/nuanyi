# ADMIN-E12 Application Lead Runtime Readback

## 改动

- 新增 `acceptance:lead-readback`，通过 API 列表读取首条线索并验证详情读回一致。
- 数据库无投递线索时输出 `no-leads`，不手工写库。

## 验证

- 当前本地 API 已读到真实线索，列表首条与详情 `leadId` 一致。
- 平台端 typecheck、build、diff check 通过。

## 风险

- 无线索环境会跳过详情读取并输出 `no-leads`；当前本地环境已覆盖详情一致性校验。

## Git

- 主线集成提交待定。
