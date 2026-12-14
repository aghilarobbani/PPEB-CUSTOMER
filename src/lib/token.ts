// Penyimpanan Bearer token Sanctum untuk akun orang tua.
// Bisa di-subscribe (useSyncExternalStore) agar UI langsung berubah saat token disimpan atau dihapus,
// termasuk saat pengguna keluar atau masuk dari tab lain.
const TOKEN_KEY = 'ppeb_customer_token'

const listeners = new Set<() => void>()

function notify(): void {
  listeners.forEach((listener) => listener())
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // abaikan: storage tidak tersedia
  }
  notify()
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // abaikan: storage tidak tersedia
  }
  notify()
}

export function subscribeToken(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === TOKEN_KEY || event.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
