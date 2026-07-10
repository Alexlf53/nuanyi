# ENTERPRISE-F01-AVATAR-LOGO-FALLBACK-01

日期：2026-07-10

## 任务

企业端统一企业 logo 兜底展示：logo 为空时按企业名或简称生成文字头像，避免企业壳和公司资料页出现空白 logo。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-shell/company-logo-avatar.tsx`：新增 `CompanyLogoAvatar` 和 `getCompanyLogoAvatarText`，优先企业简称、其次企业全称，最多展示 4 个字，空值兜底“企业”。
- `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`：企业壳侧栏品牌位复用统一文字头像；当前 session 无 logo URL 字段，仅使用企业名称兜底。
- `apps/enterprise-web/src/features/enterprise-pages/company/basic-info-card.tsx`：公司资料只读态和编辑态 Logo 位复用统一头像；有 `logoFileRef.fileUrl` 时展示真实图片，无 URL 时展示文字头像。
- `apps/enterprise-web/src/app/globals.css`：补企业 logo 头像在侧栏和资料页的基础样式。
- `apps/enterprise-web/src/features/enterprise-shell/company-logo-avatar.typecheck.ts`：锁定简称优先、企业全称 fallback、空值 fallback 的取字规则。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 服务

- 已启动企业端 dev 服务：`http://127.0.0.1:3002`。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/company`：HTTP 200。

## 风险 / 未完成

- `EnterpriseSession.company` 当前没有 logo URL 字段，企业壳只能展示企业名称文字头像；后续如 session 增加企业 logo URL，可直接传入 `CompanyLogoAvatar.src`。
- 未发现 `/jobs`、`/applications` 当前有企业 logo 图片展示位；本轮不为这些页面新增业务字段或额外展示区。
