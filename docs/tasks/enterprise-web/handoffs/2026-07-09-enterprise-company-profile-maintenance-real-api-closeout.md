# 2026-07-09 ENTERPRISE-C05-COMPANY-PROFILE-MAINTENANCE-REAL-API-01

任务状态：已完成；企业端 `/company` 企业资料维护页当前已按真实读写链路演示基础资料读取、编辑保存、保存后刷新回显。

本轮主题：企业资料保存后直接刷新并回显最新资料，不再停在中转成功页

本轮改动：

1. `/company` 保存企业资料后，继续走现有 company onboarding submit API。
2. 保存成功后立即重新读取当前企业资料，并把最新内容回写页面显示。
3. 读取不到最新资料时直接走失败态，不伪造保存成功。
4. logo / 营业执照继续复用 A04 prepare seam，提交仍带 `fileId/fileName/fileUrl/mimeType/fileSize`。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

页面完成点：

1. 企业资料首次加载读取当前资料。
2. 编辑 logo、营业执照、地址、行业、联系人等现有字段后可保存。
3. 保存成功后页面直接显示最新回读结果。
4. 保存失败或保存后读回失败时只显示安全中文。

还等 API 什么：

1. 当前仍复用 `/enterprise/company/onboarding` 读写企业资料。
2. 若后续拆出独立“企业资料维护”非审核态接口，再把当前页面从 onboarding seam 平滑切过去。
