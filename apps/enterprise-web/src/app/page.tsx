import { ApplicationStatus, applicationStatusLabelMap } from '@nuanyi/shared-kernel';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-10 shadow-sm ring-1 ring-slate-200">
        <p className="text-sm font-medium text-teal-700">暖益企业端初始化完成</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">企业招聘工作台骨架已就绪</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          当前页面用于验证 Next.js、TypeScript 与 shared-kernel 的联通情况，后续企业认证、职位发布、简历处理与面试邀约会在这个应用中继续开发。
        </p>
        <div className="mt-8 rounded-2xl bg-slate-100 p-5">
          <p className="text-sm text-slate-500">共享状态示例</p>
          <p className="mt-2 text-lg font-medium">
            {ApplicationStatus.Submitted} / {applicationStatusLabelMap[ApplicationStatus.Submitted]}
          </p>
        </div>
      </div>
    </main>
  );
}
