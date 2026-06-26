import { UserRoleCode } from '@nuanyi/shared-kernel';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur">
        <p className="text-sm font-medium text-cyan-300">暖益平台端初始化完成</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">平台管理端骨架已就绪</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
          这里将承接审核、投递线索、客服跟进、风控与权限后台。当前页面用于验证平台端应用、TypeScript 工程和 shared-kernel 的共享常量链路。
        </p>
        <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5">
          <p className="text-sm text-slate-400">共享角色示例</p>
          <p className="mt-2 text-lg font-medium">{UserRoleCode.PlatformAdmin}</p>
        </div>
      </div>
    </main>
  );
}
