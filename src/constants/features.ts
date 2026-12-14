// Fitur yang UI-nya sudah siap tetapi belum masuk MVP-1 / belum didukung backend.
// Nyalakan lewat .env.local saat pengembangan; biarkan mati di build rilis sampai backend siap.
export const FEATURES = {
  /** WC-10 Batal daftar (tahap Nanti). Butuh endpoint POST /my-registrations/{id}/cancel. */
  cancelRegistration: import.meta.env.VITE_FEATURE_CANCEL_REGISTRATION === 'true',
} as const
