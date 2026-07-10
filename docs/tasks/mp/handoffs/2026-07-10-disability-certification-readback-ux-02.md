# MP-B04-DISABILITY-CERTIFICATION-READBACK-UX-02

日期：2026-07-10
负责人：小邓（小程序）

## 本轮改动

1. 认证页复用既有服务端读回模型展示认证状态、认证进度、脱敏证件信息和每份材料的安全摘要；单材料旧调用保持兼容。
2. 驳回状态展示 API 返回的驳回原因和重新提交提示；提交后重新读取当前认证状态。
3. 认证信息读取或提交失败时只显示自然错误态和重试入口，隐藏上传和提交操作；服务端状态禁止写入时同样不开放重复提交。
4. 材料区域仅展示安全摘要，不在本轮新增文件查看、真实二进制上传或 OSS 接入。

## 验证

1. `node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-certification-readback-source.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp build`：通过。
4. `git diff --check`：通过。

## 范围与风险

1. 本轮不改 API、shared-kernel、认证状态机、消息读回、文件上传或 OSS。
2. 本轮按代码块移植旧候选 `ad7676cd` 的运行时代码；未移植旧任务 JSON 或 handoff，且已基于最新 main 重新验证。
3. 待审核、通过、驳回及多材料的真实页面读回仍依赖已有 API 数据进行联调；本轮源码检查为静态边界校验。

## Git

分支：`feat/mp-certification-readback-ux-02`
运行时提交：`3dbce429 feat: show certification readback states`
