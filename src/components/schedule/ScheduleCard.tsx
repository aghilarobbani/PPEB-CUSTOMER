import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatDate, formatShortDate, formatTimeRange } from '../../lib/datetime'
import type { CustomerScheduleCard, ScheduleCardBase } from '../../types/schedule'
import Badge from '../ui/Badge'
import { STATUS_BADGE } from './scheduleStatus'

// Kartu jadwal try out (WC-06): nama, tanggal, jam, durasi, label Gratis, sisa kuota, status.
// Menerima data tamu (ScheduleCardBase) maupun data orang tua yang login (CustomerScheduleCard).

type CardSchedule = ScheduleCardBase | CustomerScheduleCard

function isRegistered(schedule: CardSchedule): boolean {
  return 'is_registered' in schedule && schedule.is_registered
}

function subjectSummary(schedule: CardSchedule): string {
  const parts = [`${schedule.total_minutes} menit`, `${schedule.question_count} soal`]
  const names = schedule.subjects.map((subject) => subject.name).join(' & ')
  return parts.join(' · ') + (names ? ` (${names})` : '')
}

const disabledActionClass =
  'block w-full rounded-lg border bg-white px-4 py-2 text-center text-sm font-medium text-muted'

const detailLinkClass =
  'block w-full rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-primary/90'

const profileLinkClass =
  'block w-full rounded-lg border bg-white px-4 py-2 text-center text-sm font-semibold text-text transition-colors hover:bg-canvas'

type ActionKind = 'detail' | 'profile' | 'full' | 'not_open_yet' | 'closed'

/**
 * Orang tua yang login: ikuti register_block_reason dari backend (satu sumber aturan, RB-05).
 * Tamu: hanya dari public_status.
 */
function actionKind(schedule: CardSchedule): ActionKind {
  if ('register_block_reason' in schedule) {
    switch (schedule.register_block_reason) {
      case null:
      case 'registered': // tetap bisa membuka detail walau kuota penuh / pendaftaran ditutup
        return 'detail'
      case 'profile_incomplete':
        return 'profile'
      case 'full':
        return 'full'
      case 'not_open_yet':
        return 'not_open_yet'
      default:
        return 'closed'
    }
  }
  switch (schedule.public_status) {
    case 'dibuka':
      return 'detail'
    case 'penuh':
      return 'full'
    case 'segera_dibuka':
      return 'not_open_yet'
    default:
      return 'closed'
  }
}

function CardAction({ schedule }: { schedule: CardSchedule }) {
  switch (actionKind(schedule)) {
    case 'detail':
      return (
        <Link to={`/jadwal/${schedule.id}`} className={detailLinkClass}>
          Lihat detail
        </Link>
      )
    case 'profile':
      return (
        <Link to="/profil" className={profileLinkClass}>
          Lengkapi profil dulu
        </Link>
      )
    case 'full':
      return <p className={disabledActionClass}>Kuota penuh</p>
    case 'not_open_yet':
      return (
        <p className={disabledActionClass}>
          {schedule.registration_opens_at ? `Dibuka ${formatShortDate(schedule.registration_opens_at)}` : 'Segera dibuka'}
        </p>
      )
    case 'closed':
      return <p className={disabledActionClass}>Pendaftaran ditutup</p>
  }
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-text">{children}</dd>
    </div>
  )
}

export default function ScheduleCard({ schedule }: { schedule: CardSchedule }) {
  const status = STATUS_BADGE[schedule.public_status]
  const isFull = schedule.public_status === 'penuh'
  const filled = schedule.quota > 0 ? Math.min(100, (schedule.registered_count / schedule.quota) * 100) : 0

  return (
    <article className="flex flex-col rounded-xl border bg-white p-5">
      <div className="flex flex-wrap gap-2">
        {schedule.is_remedial ? <Badge tone="warning">Remedial</Badge> : null}
        {isRegistered(schedule) ? <Badge tone="success">Terdaftar</Badge> : <Badge tone={status.tone}>{status.label}</Badge>}
        <Badge tone="success">Gratis</Badge>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-text">{schedule.name}</h3>

      <dl className="mt-3 flex flex-col gap-2.5">
        <Row label="Tanggal">{formatDate(schedule.starts_at)}</Row>
        <Row label="Jam">{formatTimeRange(schedule.starts_at, schedule.ends_at)}</Row>
      </dl>
      <p className="mt-2.5 text-xs text-muted">{subjectSummary(schedule)}</p>

      <div className="mt-3 flex items-baseline justify-between text-sm">
        <span className="text-muted">Sisa kuota</span>
        <span className={`font-medium ${isFull ? 'text-danger' : 'text-text'}`}>
          {schedule.seats_left} dari {schedule.quota}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas"
        role="progressbar"
        aria-label="Kuota terisi"
        aria-valuemin={0}
        aria-valuemax={schedule.quota}
        aria-valuenow={schedule.registered_count}
      >
        <div className={`h-full rounded-full ${isFull ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${filled}%` }} />
      </div>

      <div className="mt-auto pt-4">
        <CardAction schedule={schedule} />
      </div>
    </article>
  )
}
