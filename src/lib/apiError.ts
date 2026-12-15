import axios from 'axios'

/** Ambil pesan error yang bisa ditampilkan ke pengguna dari respons Backend. */
export function getErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Coba lagi.'): string {
  if (!axios.isAxiosError(error)) return fallback
  if (!error.response) return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
  if (error.response.status === 429) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'

  const message = (error.response.data as { message?: unknown } | undefined)?.message
  return typeof message === 'string' && message ? message : fallback
}

/** Kode error khusus dari Backend, mis. `email_not_verified` (WC-02). */
export function getErrorCode(error: unknown): string | null {
  if (!axios.isAxiosError(error)) return null
  const code = (error.response?.data as { code?: unknown } | undefined)?.code
  return typeof code === 'string' ? code : null
}

/** Error per isian dari respons validasi Laravel (422). */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error) || error.response?.status !== 422) return {}
  const errors = (error.response.data as { errors?: Record<string, string[]> } | undefined)?.errors ?? {}
  return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, messages[0] ?? '']))
}
