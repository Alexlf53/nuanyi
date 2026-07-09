# 小程序求职期望与住址真实 API 接线

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`C03/C04 从本地演示读写切到真实 API 主线`

## 2. 完成点

1. 求职期望 adapter 优先调用真实 API：列表、新增、编辑、删除、设当前。
2. 唯一住址 adapter 优先调用真实 API：读取、保存。
3. API 不可用时仍保留本地已存内容继续演示，但页面提示保持求职者中文，不暴露工程词。

## 3. 边界

1. 仍未接地图选点、定位授权、消息通知。
2. 页面结构基本不变，只切读写来源。
3. 若后端最终路由或字段和当前接线有出入，还需按 API 实际 contract 对齐。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```
