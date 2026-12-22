/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The commit of a deployed build (apps/api/Dockerfile). */
  readonly VITE_FPP_BUILD?: string
}

declare module '*.po' {
  export const messages: Record<string, unknown>
}
