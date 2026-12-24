/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RPC_URL_MAINNET?: string
  readonly VITE_RPC_URL_DEVNET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
