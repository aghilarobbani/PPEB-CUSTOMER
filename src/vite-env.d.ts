/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  /** "true" untuk menyalakan Batal daftar (WC-10, tahap Nanti). */
  readonly VITE_FEATURE_CANCEL_REGISTRATION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
