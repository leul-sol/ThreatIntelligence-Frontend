/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PROJECT1_API_URL: string;
  readonly VITE_PROJECT2_API_URL: string;
  readonly VITE_PROJECT3_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
