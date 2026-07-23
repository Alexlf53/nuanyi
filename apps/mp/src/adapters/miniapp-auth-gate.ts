import { clearMiniappSession, hasMiniappSession } from './miniapp-session';
import { registerMiniappSession401Recovery } from './miniapp-session-recovery';

const MINIAPP_PENDING_ROUTE_STORAGE_KEY = 'nuanyi-miniapp-pending-route';
const MINIAPP_LOGIN_TOAST_DURATION = 1500;
const MINIAPP_LOGIN_REDIRECT_DELAY = MINIAPP_LOGIN_TOAST_DURATION + 100;
const AUTH_ROUTES = new Set(['/pages/auth/login', '/pages/auth/reset-password']);

let redirectingToLogin = false;

function normalizeRoute(url: string) {
  const route = url.trim().split('?')[0] ?? '';
  return route.startsWith('/') ? route : `/${route}`;
}

export function isPublicNavigation(url: string) {
  const route = normalizeRoute(url);
  return route === '/pages/jobs/index' || AUTH_ROUTES.has(route);
}

export function rememberMiniappPendingRoute(url: string) {
  const normalized = normalizeRoute(url);
  if (!url.trim() || !normalized.startsWith('/pages/') || AUTH_ROUTES.has(normalized)) {
    return;
  }

  uni.setStorageSync(MINIAPP_PENDING_ROUTE_STORAGE_KEY, url);
}

function resolveCurrentRoute() {
  const runtime = globalThis as typeof globalThis & {
    getCurrentPages?: () => Array<{ route?: string; $page?: { fullPath?: string } }>;
  };
  const pages = runtime.getCurrentPages?.() ?? [];
  const current = pages[pages.length - 1];
  return current?.$page?.fullPath || (current?.route ? `/${current.route}` : '/pages/jobs/index');
}

export function recoverMiniappSessionFrom401() {
  clearMiniappSession();
  redirectToMiniappLogin(resolveCurrentRoute());
}

registerMiniappSession401Recovery(recoverMiniappSessionFrom401);

export function consumeMiniappPendingRoute() {
  const value = uni.getStorageSync(MINIAPP_PENDING_ROUTE_STORAGE_KEY);
  uni.removeStorageSync(MINIAPP_PENDING_ROUTE_STORAGE_KEY);
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function requireMiniappLogin(targetUrl = '/pages/jobs/index') {
  if (hasMiniappSession()) {
    return true;
  }

  rememberMiniappPendingRoute(targetUrl);
  redirectToMiniappLogin();
  return false;
}

export function redirectToMiniappLogin(targetUrl?: string) {
  if (targetUrl) {
    rememberMiniappPendingRoute(targetUrl);
  }

  if (redirectingToLogin) {
    return;
  }

  redirectingToLogin = true;
  setTimeout(() => {
    uni.showToast({ title: '请先登录', icon: 'none', duration: MINIAPP_LOGIN_TOAST_DURATION, mask: true });
  }, 0);
  setTimeout(() => {
    uni.reLaunch({ url: '/pages/auth/login' });
  }, MINIAPP_LOGIN_REDIRECT_DELAY);
}

export function resetMiniappLoginRedirectState() {
  redirectingToLogin = false;
}

export function installMiniappNavigationGate() {
  type NavigationArgs = { url: string };
  type NavigationInterceptor = { invoke: (args: NavigationArgs) => NavigationArgs | false };
  type UniWithInterceptors = typeof uni & { addInterceptor: (name: 'navigateTo' | 'switchTab' | 'redirectTo' | 'reLaunch', interceptor: NavigationInterceptor) => void };
  const runtime = uni as UniWithInterceptors;
  const guard: NavigationInterceptor = {
    invoke(args) {
      if (hasMiniappSession() || isPublicNavigation(args.url)) {
        return args;
      }

      redirectToMiniappLogin(args.url);
      return false;
    },
  };

  runtime.addInterceptor('navigateTo', guard);
  runtime.addInterceptor('switchTab', guard);
  runtime.addInterceptor('redirectTo', guard);
  runtime.addInterceptor('reLaunch', guard);
}
