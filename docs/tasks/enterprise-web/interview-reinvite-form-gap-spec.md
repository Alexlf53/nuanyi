# 企业端再次邀约表单缺口规格

更新日期：2026-07-02

任务编号：`ENTERPRISE-INTERVIEW-REINVITE-FORM-GAP-SPEC-01`

负责人：小蒋（企业端）

## 1. 背景

企业端 `/interviews` 已在 `ENTERPRISE-INTERVIEW-ACTIONS-API-INTEGRATION-01` 中接入真实面试动作 API。

当前“再次邀约”已满足最小联调能力：

1. 企业端列表/Drawer 在以下面试状态展示“再次邀约”按钮：
   - `已拒绝`
   - `已取消`
   - `已超时`
   - `面试通过`
   - `暂未通过`
2. 点击后由企业端 adapter 调用：
   - `POST /api/v1/enterprise/interviews/:interviewId/actions/reinvite`
3. 成功后页面会：
   - 刷新面试列表
   - 刷新当前详情 Drawer
   - 若 API 返回新的 `interviewId`，Drawer 切到新待确认面试

当前实现不伪造成功，也不在 TSX 直接拼 action URL；但请求 body 仍走空对象最小兼容，尚未表达产品上“再次邀约需重新填写面试安排”的完整契约。

## 2. 当前实现事实

### 2.1 企业端 adapter 现状

文件：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`

当前边界：

1. `reinvite` 由 `buildInterviewActionRequest()` 统一构造请求：
   - path：`/enterprise/interviews/:interviewId/actions/reinvite`
   - method：`POST`
   - body：`{}`
2. 真实调用开关：
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED=true`
3. `executeEnterpriseInterviewAction()` 成功后只依赖 API 返回：
   - `previousInterview`
   - `interview`
4. 企业端不会在前端本地改状态、伪造状态历史或本地生成新 interview。

### 2.2 页面现状

文件：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`

当前边界：

1. 页面动作可见性来自 `getInterviewActionDescriptors()`。
2. 页面调用动作只走 `executeEnterpriseInterviewAction()`。
3. 页面不直接 `fetch`，不直接拼 `/enterprise/interviews/...` URL。
4. 页面当前没有“再次邀约表单”，也没有本地自造字段：
   - 面试时间
   - 方式
   - 地点/链接
   - 联系人
   - 联系电话
   - 备注

### 2.3 API/shared-kernel 当前事实

当前 shared-kernel / API 层存在的相关字段：

1. `InterviewActionRequestDto` 当前只暴露：
   - `remark?: string`
   - `scheduledAt?: string`
   - `contactMethod?: string`
2. 但领域已有更完整的邀约字段来源：
   - `interviewTime`
   - `interviewMethod`
   - `interviewAddress`
   - `contactName`
   - `contactMobile`
   - `remark`
3. 企业端 interview read DTO 已有展示层字段：
   - `scheduledAt`
   - `contactMethod`
   - `addressOrLink`
   - `contactPhone`
4. 当前企业端 `reinvite` API application service 只把以下字段透传到 domain：
   - `scheduledAt -> interviewTime`
   - `contactMethod -> interviewMethod`
   - `remark`
5. 当前 API application service 未透传：
   - `地点/链接`
   - `联系人`
   - `联系电话`

结论：

1. 企业端不能自行补一套“再次邀约表单已完成”的前端契约。
2. 这属于 API / shared-kernel / 企业端三方协同规格，必须先确认 request DTO、校验规则和错误处理，再做 UI 表单。

## 3. 当前风险

### 3.1 业务风险

1. 用户可能理解“再次邀约”意味着重新填写完整面试安排，但当前实际只发空 body。
2. 若后续产品要求重新指定时间/方式/联系人，而企业端仍沿用空 body，会导致：
   - 新面试记录缺少关键安排字段
   - 企业误以为安排已成功复制/重填
   - 页面展示“待补充”类低噪音 fallback，容易被误解为 API 已完整支持

### 3.2 契约风险

1. shared-kernel 当前 `InterviewActionRequestDto` 与 domain 可接收字段不完全对齐。
2. 企业端若先行发明字段名，例如：
   - `addressOrLink`
   - `contactPhone`
   - `contactName`
   会与 API/domain 内部字段命名产生双轨。
3. 若不先定义错误码和 4xx 语义，企业端后续做表单时很容易只能显示模糊 toast。

### 3.3 交互风险

1. 再次邀约是否必须重填“面试时间”当前没有明确口径。
2. 若允许“沿用上一轮安排”，也需要 API/shared-kernel 定义明确默认值来源。
3. 当前没有专门表单，企业端不应通过隐藏默认值偷偷提交旧数据。

## 4. 建议确认的后续契约

### 4.1 Request DTO 候选字段

建议由 API/shared-kernel 明确 `reinvite` 最终使用的 request DTO；企业端不先行定版，但建议至少覆盖：

1. `scheduledAt`
   - 面试时间
   - 建议使用 ISO datetime
2. `contactMethod`
   - 面试方式
   - 候选值建议与现有读模型/领域语义统一
3. `addressOrLink` 或等价源头字段
   - 线下面试地点 / 线上会议链接
4. `contactName`
   - 企业联系人/面试官展示名
5. `contactPhone`
   - 联系电话
6. `remark`
   - 备注

注意：

1. 字段名应以 shared-kernel 为唯一对外契约源。
2. 企业端不得自行决定到底使用 `addressOrLink` 还是 `interviewAddress`，必须等待 API/shared-kernel 统一。

### 4.2 校验规则待确认项

建议后续由 API/shared-kernel/产品共同确认：

1. `scheduledAt` 是否必填。
2. `contactMethod` 是否必填。
3. 当 `contactMethod=video` 时：
   - 是否必须提供会议链接。
4. 当 `contactMethod=onsite` 时：
   - 是否必须提供线下面试地点。
5. 当 `contactMethod=phone` 时：
   - 是否允许地址为空。
6. `contactName` 是否必填。
7. `contactPhone` 是否必填，以及校验格式。
8. `remark` 最大长度。
9. 再次邀约是否允许完全复用上一轮安排而不重填。

### 4.3 默认值策略待确认

候选方案需明确二选一或组合，不应由企业端单端猜测：

1. 空表单：
   - 企业每次再次邀约都重新填写
2. 预填上一轮数据：
   - 可编辑后提交
3. 最小兼容模式：
   - 不弹表单，直接提交空 body
   - 仅作为联调过渡态，不作为最终产品交互

当前建议：

1. 在正式规格落定前，企业端继续保留“最小兼容模式”。
2. 最终若做表单，建议采用“预填上一轮数据，可编辑后提交”，减少重复录入。

### 4.4 错误码 / 错误语义待确认

建议 API/shared-kernel 后续明确至少以下错误场景：

1. 当前状态不可再次邀约
   - 例如已不是 `rejected/cancelled/expired/passed/not_passed`
2. 缺少必填字段
3. 时间格式非法
4. 联系方式格式非法
5. 线上/线下方式与地点/链接不匹配
6. 作用域或登录态失效
7. interview 不存在

企业端期望：

1. 这些错误应返回结构化 4xx，而不是 500。
2. 页面可据此映射成短中文提示，而不是只能显示“操作失败”。

## 5. 企业端当前落地策略

在 API/shared-kernel 正式规格确认前，企业端维持以下策略：

1. 保留“再次邀约”动作可点，不降级为禁用。
2. 继续走真实 API action endpoint，不回退前端假成功。
3. 保持请求 body 最小兼容，不在 TSX 或 adapter 中偷偷补默认表单字段。
4. 页面只增加低噪音提示，明确：
   - 当前再次邀约走最小 API 兼容
   - 如需重填面试安排，等待后续契约

## 6. 后续建议拆刀

建议后续由老梁按以下顺序派工：

1. `INTERVIEW-REINVITE-CONTRACT-ALIGN-01`
   - API/shared-kernel 明确 request DTO、字段名、校验规则、错误码
2. `ENTERPRISE-INTERVIEW-REINVITE-FORM-01`
   - 企业端基于正式契约实现再次邀约表单
3. `INTERVIEW-REINVITE-READBACK-01`
   - 确认再次邀约成功后的新 interview read model 字段完整性和展示回读

## 7. 本规格不做的事

1. 不修改 API。
2. 不修改 shared-kernel。
3. 不在企业端先行发明再次邀约表单字段。
4. 不把“再次邀约需重填”当成已完成能力写进页面。
