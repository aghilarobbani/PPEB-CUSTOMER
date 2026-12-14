import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Container from '../components/Container'
import Badge from '../components/ui/Badge'
import type { BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { FEATURES } from '../constants/features'
import { useAuth } from '../hooks/useAuth'
import { useCancelRegistration, useMyRegistrations } from '../hooks/useMyRegistrations'
import { useServerClock } from '../hooks/useServerClock'
import { getErrorMessage } from '../lib/apiError'
import { TIME_ZONE_LABEL, formatCountdown, formatDate, formatMediumDate, formatShortDate, formatTime, formatTimeRange } from '../lib/datetime'
import type { MyRegistration, RegistrationStatus } from '../types/registration'

// WC-09: try out yang diikuti anak, status Terdaftar / Sedang mengerjakan / Selesai / Tidak hadir,
// dan hitung mundur ke waktu mulai (jam server). Batal daftar (WC-10, tahap Nanti) di balik FEATURES.cancelRegistration.

const STATUS: Record<RegistrationStatus, { label: string; tone: BadgeTone; description: string }> = {
  registered: { label: 'Terdaftar', tone: 'primary', description: 'Sudah daftar, menunggu jam mulai' },
  in_progress: { label: 'Sedang mengerjakan', tone: 'warning', description: 'Anak sedang di ruang try out' },
  finished: { label: 'Selesai', tone: 'success', description: 'Jawaban terkumpul, rapor terbuka setelah jadwal berakhir' },
  absent: { label: 'Tidak hadir', tone: 'neutral', description: 'Tidak memulai sampai jadwal berakhir' },
}

const secondaryLink =
  'inline-flex items-center justify-center rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas'
const primaryLink =
  'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'

function isUpcoming(registration: MyRegistration, now: number): boolean {
  return (
    (registration.status === 'registered' || registration.status === 'in_progress') &&
    Date.parse(registration.schedule.ends_at) > now
  )
}

export default function MySchedulesPage() {
  const { me } = useAuth()
  const query = useMyRegistrations()
  const now = useServerClock(query.data?.meta.server_now, query.dataUpdatedAt)

  const all = query.data?.data ?? []
  const upcoming = all
    .filter((r) => isUpcoming(r, now))
    .sort((a, b) => Date.parse(a.schedule.starts_at) - Date.parse(b.schedule.starts_at))
  const history = all
    .filter((r) => !isUpcoming(r, now))
    .sort((a, b) => Date.parse(b.schedule.starts_at) - Date.parse(a.schedule.starts_at))

  const childName = me?.student?.nickname

  return (
    <Container className="py-10 sm:py-12">
      <h1 className="text-3xl font-bold text-text">Jadwal Saya</h1>
      <p className="mt-2 text-muted">{childName ? `Try out yang diikuti ${childName}.` : 'Try out yang diikuti anak.'}</p>

      {query.isPending ? (
        <div className="mt-8 flex flex-col gap-4" aria-busy="true" aria-label="Memuat jadwal">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-24 animate-pulse rounded-xl border bg-white" />
          ))}
        </div>
      ) : query.isError ? (
        <div role="alert" className="mt-8 rounded-xl border bg-white p-6">
          <p className="text-sm text-danger">{getErrorMessage(query.error, 'Jadwal gagal dimuat.')}</p>
          <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
            Coba lagi
          </Button>
        </div>
      ) : all.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border bg-white px-6 py-14 text-center sm:py-16">
          <span
            className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary"
            aria-hidden="true"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-5">
              <path d="M10 4v12M4 10h12" strokeLinecap="round" />
            </svg>
          </span>
          <p className="mt-6 text-lg font-bold text-text sm:text-xl">Belum ada try out yang diikuti</p>
          <p className="mt-2 text-sm text-muted">Pilih jadwal yang sedang dibuka dan klik Daftar.</p>
          <Link to="/jadwal" className={`${primaryLink} mt-6`}>
            Lihat jadwal try out
          </Link>
        </div>
      ) : (
        <>
          <Section title="Akan datang" empty="Tidak ada try out yang akan datang.">
            {upcoming.map((registration) => (
              <RegistrationRow key={registration.id} registration={registration} now={now} childName={childName} />
            ))}
          </Section>
          <Section title="Riwayat" empty="Belum ada riwayat try out.">
            {history.map((registration) => (
              <RegistrationRow key={registration.id} registration={registration} now={now} childName={childName} />
            ))}
          </Section>
        </>
      )}

      {/* Keterangan status hanya berguna jika ada daftar yang ditampilkan. */}
      {all.length > 0 ? <StatusLegend /> : null}
    </Container>
  )
}

function Section({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {children.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed bg-white px-6 py-6 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">{children}</ul>
      )}
    </section>
  )
}

/** Kolom tengah: hitung mundur, skor, atau catatan. */
function Detail({ registration, now }: { registration: MyRegistration; now: number }) {
  const { schedule } = registration
  const starts = Date.parse(schedule.starts_at)

  let label: string
  let value: ReactNode
  let highlight = false

  switch (registration.status) {
    case 'registered':
      if (now < starts) {
        label = 'Mulai dalam'
        value = formatCountdown(starts - now)
        highlight = true
      } else {
        label = 'Sedang berlangsung'
        value = `Sampai ${formatTime(schedule.ends_at)} ${TIME_ZONE_LABEL}`
        highlight = true
      }
      break
    case 'in_progress':
      label = 'Status'
      value = `Berakhir ${formatTime(schedule.ends_at)} ${TIME_ZONE_LABEL}`
      break
    case 'finished':
      if (registration.result_id !== null && registration.total_score != null) {
        label = 'Skor'
        value =
          registration.rank != null && registration.participant_count != null
            ? `${registration.total_score} · peringkat ${registration.rank} dari ${registration.participant_count}`
            : String(registration.total_score)
      } else if (registration.result_id !== null) {
        label = 'Rapor'
        value = 'Sudah terbuka'
      } else {
        label = 'Rapor terbuka'
        value = `${formatShortDate(registration.results_open_at)}, ${formatTime(registration.results_open_at)} ${TIME_ZONE_LABEL}`
      }
      break
    default:
      label = 'Catatan'
      value = 'Tidak mengikuti try out'
  }

  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-0.5 font-semibold ${highlight ? 'text-primary' : 'text-text'}`}>{value}</p>
    </div>
  )
}

function Action({ registration }: { registration: MyRegistration }) {
  // Halaman instruksi (WC-13) berisi tombol Mulai yang aktif sesuai jam server.
  const instructions = `/jadwal-saya/${registration.id}`

  switch (registration.status) {
    case 'registered':
      return (
        <Link to={instructions} className={registration.can_start ? primaryLink : secondaryLink}>
          {registration.can_start ? 'Mulai try out' : 'Lihat instruksi'}
        </Link>
      )
    case 'in_progress':
      return (
        <Link to={instructions} className={primaryLink}>
          Lanjutkan
        </Link>
      )
    case 'finished':
      return registration.result_id !== null ? (
        <Link to={`/rapor/${registration.result_id}`} className={primaryLink}>
          Lihat rapor
        </Link>
      ) : (
        <span className={`${secondaryLink} cursor-default text-muted hover:bg-white`}>Rapor belum terbuka</span>
      )
    default:
      // RB-07: anak yang tidak hadir berhak ikut remedial jika jadwalnya dibuka.
      return (
        <Link to="/jadwal?tipe=remedial" className={secondaryLink}>
          Lihat remedial
        </Link>
      )
  }
}

function RegistrationRow({
  registration,
  now,
  childName,
}: {
  registration: MyRegistration
  now: number
  childName?: string | null
}) {
  const { schedule } = registration
  const status = STATUS[registration.status]

  return (
    <li className="grid gap-4 rounded-xl border bg-white p-5 sm:p-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_9rem_auto] md:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-text sm:text-lg">{schedule.name}</h3>
          {schedule.is_remedial ? <Badge tone="warning">Remedial</Badge> : null}
        </div>
        <p className="mt-1 text-sm text-muted">
          {formatDate(schedule.starts_at)} · {formatTimeRange(schedule.starts_at, schedule.ends_at)}
        </p>
      </div>

      {/* Mobile: detail dan status sebaris; desktop: kolom masing-masing. */}
      <div className="flex items-end justify-between gap-4 md:contents">
        <Detail registration={registration} now={now} />
        <div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-2 md:items-end md:justify-self-end [&>a]:w-full md:[&>a]:w-auto">
        <Action registration={registration} />
        {canCancel(registration, now) ? <CancelRegistration registration={registration} childName={childName} /> : null}
      </div>
    </li>
  )
}

/** WC-10: boleh batal selama masih Terdaftar, try out belum mulai, dan pendaftaran belum ditutup. */
function canCancel(registration: MyRegistration, now: number): boolean {
  if (!FEATURES.cancelRegistration || registration.status !== 'registered') return false
  const closes = registration.schedule.registration_closes_at
  const deadline = closes ? Date.parse(closes) : Date.parse(registration.schedule.starts_at)
  return now < deadline
}

function CancelRegistration({ registration, childName }: { registration: MyRegistration; childName?: string | null }) {
  const [open, setOpen] = useState(false)
  const cancel = useCancelRegistration()
  const { schedule } = registration
  const closes = schedule.registration_closes_at

  const close = () => {
    setOpen(false)
    cancel.reset()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-center px-1 py-1 text-sm font-medium text-danger hover:underline md:self-end"
      >
        Batal daftar
      </button>
      <ConfirmDialog
        open={open}
        title="Batalkan pendaftaran?"
        description={
          <>
            Kursi {childName || 'anak'} di {schedule.name} akan dikembalikan ke kuota.
            {closes
              ? ` Pembatalan bisa dilakukan sampai pendaftaran ditutup (${formatMediumDate(closes)}, ${formatTime(closes)} ${TIME_ZONE_LABEL}).`
              : null}
          </>
        }
        cancelLabel="Tidak jadi"
        confirmLabel="Ya, batalkan"
        isPending={cancel.isPending}
        error={cancel.isError ? getErrorMessage(cancel.error, 'Pembatalan gagal. Coba lagi.') : null}
        onCancel={close}
        onConfirm={() => cancel.mutate(registration.id, { onSuccess: close })}
      />
    </>
  )
}

function StatusLegend() {
  return (
    <section className="mt-8 rounded-xl border bg-white p-6">
      <h2 className="font-semibold text-text">Keterangan status</h2>
      <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(STATUS).map((status) => (
          <div key={status.label} className="flex flex-wrap items-center gap-2.5 text-sm">
            <dt>
              <Badge tone={status.tone}>{status.label}</Badge>
            </dt>
            <dd className="text-muted">{status.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
