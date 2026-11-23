// Penyimpanan Bearer token Sanctum untuk akun orang tua.
const TOKEN_KEY = 'ppeb_customer_token'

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
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // abaikan: storage tidak tersedia
  }
}
