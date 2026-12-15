// Waktu dari backend selalu UTC (ISO 8601); tampilan memakai zona Indonesia (NF-08).
// Default WIB (keputusan 13 Des 2026); pilihan WIB/WITA per pengguna menyusul.

export const DEFAULT_TIME_ZONE = { id: 'Asia/Jakarta', label: 'WIB' } as const

const { id: TZ, label: TZ_LABEL } = DEFAULT_TIME_ZONE

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: TZ,
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const shortDateFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: TZ, day: 'numeric', month: 'short' })
const mediumDateFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })

/** "Sabtu, 6 Des 2026" */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}

/** "10 Des" */
export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(new Date(iso))
}

/** "08.00–09.30 WIB" */
export function formatTimeRange(startIso: string, endIso: string): string {
  return `${timeFormatter.format(new Date(startIso))}–${timeFormatter.format(new Date(endIso))} ${TZ_LABEL}`
}

/** "08.00" */
export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso))
}

/** "WIB" */
export const TIME_ZONE_LABEL = TZ_LABEL

/** "6 hari 14 jam 22 menit", "13 hari 14 jam", "kurang dari 1 menit". Bagian bernilai 0 dihilangkan. */
export function formatCountdown(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000)
  if (totalMinutes < 1) return 'kurang dari 1 menit'
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  return [days && `${days} hari`, hours && `${hours} jam`, minutes && `${minutes} menit`].filter(Boolean).join(' ')
}

/** "5 Des 2026" */
export function formatMediumDate(iso: string): string {
  return mediumDateFormatter.format(new Date(iso))
}

/** "00:14:32"; di atas 24 jam: "2 hari 03:14:32". */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86_400)
  const pad = (n: number) => String(n).padStart(2, '0')
  const clock = `${pad(Math.floor((total % 86_400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
  return days > 0 ? `${days} hari ${clock}` : clock
}
