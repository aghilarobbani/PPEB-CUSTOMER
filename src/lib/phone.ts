/** "0812-3456 7890" → "081234567890"; tanda + di depan dipertahankan (aturan backend: ^\+?[0-9]{9,15}$). */
export function normalizePhone(phone: string): string {
  const trimmed = phone.trim()
  return (trimmed.startsWith('+') ? '+' : '') + trimmed.replace(/\D/g, '')
}

/** Pesan error nomor WhatsApp, atau undefined jika valid. */
export function validatePhone(phone: string): string | undefined {
  if (!phone.trim()) return 'Nomor WhatsApp wajib diisi.'
  const digits = normalizePhone(phone).replace('+', '')
  if (/[^\d\s+()-]/.test(phone) || digits.length < 9 || digits.length > 15) {
    return 'Nomor WhatsApp hanya boleh berisi angka (9–15 digit).'
  }
  return undefined
}
