# 小程序求职期望与住址主流程收口

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`C03 求职期望管理 + C04 唯一住址管理可演示主流程`

## 2. 完成点

1. 求职期望页补齐列表、新增、编辑、删除、设置当前期望。
2. 限制最多 3 条，至少保留 1 条，并保证始终只有 1 条当前期望。
3. 新增住址管理页，支持唯一住址的读取和保存，字段先保留地址文本、经度、纬度。
4. “我的”里的住址管理入口已接到住址页。

## 3. 边界

1. 当前未接真实 API、地图选点、定位授权、地理编码。
2. API 未合入时先走本地存储演示，不宣称生产写入已完成。
3. 后续真实接口到位后，优先替换 `job-expectation-store.ts` 和 `address-adapter.ts` 的读写。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```
