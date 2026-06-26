import { NoPermissionPanel } from '../../features/enterprise-shell/protected-page';

export default function NoPermissionPage() {
  return (
    <main className="enterprise-content">
      <div className="enterprise-content-inner">
        <NoPermissionPanel />
      </div>
    </main>
  );
}
