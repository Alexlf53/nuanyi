# MP-F01-AVATAR-LOGO-FALLBACK-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 新增统一 `EntityAvatar` 组件和 `getEntityAvatarText()` 规则：
   - 用户头像无图片时按姓名/显式头像文字兜底。
   - 企业 logo 无图片时按企业名前 4 个字兜底。
   - 有 `imageUrl` 时直接展示真实图片。
2. 我的页、我的页大字模式、简历首页统一使用文字头像兜底。
3. 职位列表、职位详情、投递记录卡片、投递详情摘要卡统一使用企业 logo/文字兜底。
4. Job/API mapper 透传可选 `companyLogoUrl/logoUrl`；没有真实 URL 时只展示企业名文字，不造本地图片数据。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 本轮只做展示兜底，不改头像/logo 上传、认证、资料保存、OSS、缓存或新增接口。
2. 当前 API 若未返回 `companyLogoUrl/logoUrl`，页面展示文字 logo；后续 API 返回真实 URL 后同一组件会展示图片。
3. 本轮只改小程序和小程序 handoff，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序组件、页面和 adapter runtime 改动，已执行小程序 typecheck/build。
2. 未启动 dev server；继续沿现有小程序预览链路验收。
