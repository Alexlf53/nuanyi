/// <reference types="@dcloudio/types" />

interface ImportMetaEnv {
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly VITE_MP_JOB_DATA_SOURCE?: 'mock' | 'api';
  readonly VITE_MP_API_BASE_URL?: string;
  readonly VITE_MP_SESSION_USER_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent<Record<string, never>, Record<string, never>, unknown>;
  export default component;
}

declare module '*.png' {
  const source: string;
  export default source;
}
