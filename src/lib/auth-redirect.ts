/**
 * Tujuan setelah login hanya boleh path internal ("/jadwal", "/rapor?x=1").
 * Menolak URL penuh dan "//domain" agar tidak bisa dipakai sebagai open redirect.
 */
export function safeRedirectPath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback
  }
  // Jangan kembali ke halaman auth setelah login.
  const path = value.split(/[?#]/)[0]
  if (['/masuk', '/daftar', '/cek-email', '/verifikasi-email', '/lupa-password', '/atur-ulang-password'].includes(path)) return fallback
  return value
}
