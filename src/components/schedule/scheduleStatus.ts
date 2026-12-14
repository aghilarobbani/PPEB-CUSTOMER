import type { SchedulePublicStatus } from '../../types/schedule'
import type { BadgeTone } from '../ui/Badge'

/** Label dan warna badge status jadwal (WC-06), dipakai kartu dan halaman detail. */
export const STATUS_BADGE: Record<SchedulePublicStatus, { label: string; tone: BadgeTone }> = {
  dibuka: { label: 'Pendaftaran dibuka', tone: 'primary' },
  penuh: { label: 'Penuh', tone: 'warning' },
  segera_dibuka: { label: 'Segera dibuka', tone: 'neutral' },
  ditutup: { label: 'Pendaftaran ditutup', tone: 'neutral' },
}
