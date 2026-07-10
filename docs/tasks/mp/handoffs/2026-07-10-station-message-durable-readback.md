# MP-F04-STATION-MESSAGE-DURABLE-READBACK-01

日期：2026-07-10
负责人：小邓（小程序）

## 本轮改动

1. 消息列表和未读数只通过 API-A07 的持久化读路径读取，不再读取本地 fixture 或 `uni` Storage 成功数据。
2. 单条已读、全部已读成功后重新读取消息列表和未读数，确保页面状态以服务端读回为准。
3. API 返回的 `relatedType/relatedId` 直接驱动消息跳转；移除消息 adapter 对 `mockTarget` 的依赖。
4. API 失败时返回空数据并显示自然错误提示，不展示假消息。

## 验证

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-durable-readback-source.ts
/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/node_modules/.bin/vue-tsc --noEmit
/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/node_modules/.bin/uni build -p h5
git diff --check
```

结果：源码边界检查、typecheck、H5 build、diff check 通过；构建有既有 Sass legacy JS API deprecation warning。

## 预览 / 风险

1. 未启动独立 dev server；H5 构建可执行，但未完成真实 API 数据读回和消息页预览/HTTP 验收。
2. 小程序仍不生成消息、不改业务状态机；站内消息来源和已读状态完全由 API-A07 提供。
3. 仅保留 fixture 中其他旧页面仍使用的 `mockTarget` 类型兼容字段，消息 API mapper 不再生成该字段。

## Git

分支：`feat/mp-f04-station-message-readback`
提交：`289508bc`
