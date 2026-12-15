import axios from 'axios'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Container from '../components/Container'
import Badge from '../components/ui/Badge'
import type { BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Checkbox from '../components/ui/Checkbox'
import Notice from '../components/ui/Notice'
import { useAuth } from '../hooks/useAuth'
import { MIN_EXAM_WIDTH, useDeviceCheck } from '../hooks/useDeviceCheck'
import type { CheckResult } from '../hooks/useDeviceCheck'
import { useRegistration, useStartAttempt } from '../hooks/useMyRegistrations'
import { useServerClock } from '../hooks/useServerClock'
import { getErrorMessage } from '../lib/apiError'
import { TIME_ZONE_LABEL, formatClock, formatCountdown, formatDate, formatTime, formatTimeRange } from '../lib/datetime'
import type { RegistrationDetail } from '../types/registration'

type DeviceCheck = ReturnType<typeof useDeviceCheck>

// WC-13: instruksi sebelum mulai. Tombol Mulai aktif hanya di jendela jadwal, untuk anak berstatus Terdaftar,
// dan setelah paket soal terkunci (RB-04, RB-06). Semua keputusan dari backend (can_start/start_block_reason);
// hitung mundur memakai jam server.

const STATIC_RULES = [
  'Satu soal per layar. Pakai panel nomor untuk melompat ke nomor mana pun dan kembali kapan saja.',
  'Tandai ragu-ragu untuk soal yang ingin dicek lagi.',
  'Setiap jawaban tersimpan otomatis. Jika koneksi putus, masuk lagi dan lanjutkan dengan sisa waktu yang benar.',
  'Waktu dihitung server, bukan jam perangkat.',
  'Saat waktu habis, jawaban otomatis terkumpul.',
  'Kerjakan sendiri tanpa bantuan orang lain.',
]

function subjectsRule(registration: RegistrationDetail): string | null {
  const subjects = [...registration.subjects].sort((a, b) => a.sort_order - b.sort_order)
  if (subjects.length === 0) return null
  const total = subjects.reduce((sum, subject) => sum + subject.question_count, 0)
  const parts = subjects.map((s) => `${s.name} (${s.question_count} soal, ${s.duration_minutes} menit)`)
  return `Ada ${total} soal pilihan ganda dengan satu jawaban benar: ${parts.join(' lalu ')}.`
}

export default function InstructionsPage() {
  const { registrationId } = useParams()
  const query = useRegistration(registrationId)
  const { me } = useAuth()
  // Sekali untuk satu halaman: hasilnya dipakai kartu Cek perangkat dan dikirim saat Mulai (client_info).
  const device = useDeviceCheck()

  if (query.isPending) {
    return (
      <Container className="py-10 sm:py-12">
        <div aria-busy="true" aria-label="Memuat instruksi" className="flex flex-col gap-6">
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-white" />
          <div className="h-72 animate-pulse rounded-xl border bg-white" />
        </div>
      </Container>
    )
  }

  if (query.isError) {
    const notFound =
      axios.isAxiosError(query.error) && [403, 404].includes(query.error.response?.status ?? 0)
    return (
      <Container className="py-10 sm:py-12">
        <Breadcrumb />
        <div role="alert" className="mt-6 rounded-xl border bg-white p-6">
          <p className="font-semibold text-text">{notFound ? 'Pendaftaran tidak ditemukan' : 'Instruksi gagal dimuat'}</p>
          <p className="mt-1 text-sm text-muted">{notFound ? 'Buka try out dari halaman Jadwal Saya.' : getErrorMessage(query.error)}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {notFound ? null : (
              <Button variant="secondary" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
            <Link to="/jadwal-saya" className="inline-flex items-center text-sm font-semibold text-primary hover:underline">
              Kembali ke Jadwal Saya
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  const registration = query.data.data
  const { schedule } = registration
  const firstRule = subjectsRule(registration)

  return (
    <Container className="py-10 sm:py-12">
      <Breadcrumb current />
      <h1 className="mt-6 text-3xl font-bold text-text sm:text-4xl">{schedule.name}</h1>
      <p className="mt-2 text-muted">
        {[formatDate(schedule.starts_at), formatTimeRange(schedule.starts_at, schedule.ends_at), me?.student?.full_name]
          .filter(Boolean)
          .join(' · ')}
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <aside className="lg:sticky lg:top-24 lg:order-2">
          <StartCard
            registration={registration}
            serverNow={query.data.meta.server_now}
            receivedAt={query.dataUpdatedAt}
            refetch={query.refetch}
            device={device}
          />
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:order-1">
          <section className="rounded-xl border bg-white p-6">
            <h2 className="text-lg font-semibold text-text">Aturan ujian</h2>
            <ol className="mt-4 flex list-decimal flex-col gap-3 pl-5 text-sm leading-relaxed text-text marker:font-medium marker:text-primary">
              {[firstRule, ...STATIC_RULES].filter(Boolean).map((rule) => (
                <li key={rule} className="pl-1">
                  {rule}
                </li>
              ))}
            </ol>
          </section>
          <DeviceCheckCard device={device} />
        </div>
      </div>
    </Container>
  )
}

function Breadcrumb({ current = false }: { current?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/jadwal-saya" className="font-medium text-primary hover:underline">
            Jadwal Saya
          </Link>
        </li>
        {current ? (
          <>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li aria-current="page" className="text-muted">
              Instruksi sebelum mulai
            </li>
          </>
        ) : null}
      </ol>
    </nav>
  )
}

interface CardState {
  badge: { label: string; tone: BadgeTone }
  title: string
  body?: ReactNode
  /** Tombol Mulai/Lanjutkan ditampilkan (aktif atau tidak). */
  showStart: boolean
  canStart: boolean
  /** Centang "sudah membaca aturan" wajib sebelum mulai pertama kali. */
  needsConsent: boolean
}

function StartCard({
  registration,
  serverNow,
  receivedAt,
  refetch,
  device,
}: {
  registration: RegistrationDetail
  serverNow: string
  receivedAt: number
  /** Harus stabil antar render (query.refetch) agar effect di bawah tidak berulang. */
  refetch: () => unknown
  device: DeviceCheck
}) {
  const navigate = useNavigate()
  const start = useStartAttempt(registration.id)
  const [agreed, setAgreed] = useState(false)
  const now = useServerClock(serverNow, receivedAt, 1000)
  const { schedule } = registration
  const startsAt = Date.parse(schedule.starts_at)
  const reachedStart = now >= startsAt

  // Begitu hitung mundur habis, minta status terbaru ke server (tombol Mulai ditentukan backend).
  useEffect(() => {
    if (reachedStart && registration.start_block_reason === 'not_started') refetch()
  }, [reachedStart, registration.start_block_reason, refetch])

  const startTime = `${formatTime(schedule.starts_at)} ${TIME_ZONE_LABEL}`
  const endTime = `${formatTime(schedule.ends_at)} ${TIME_ZONE_LABEL}`
  const isResume = registration.status === 'in_progress'

  let state: CardState
  switch (registration.start_block_reason) {
    case null:
      state = isResume
        ? {
            badge: { label: 'Sedang berjalan', tone: 'warning' },
            title: 'Lanjutkan try out',
            body: `Jawaban yang sudah dipilih tetap tersimpan. Jadwal berakhir pukul ${endTime}.`,
            showStart: true,
            canStart: true,
            needsConsent: false,
          }
        : {
            badge: { label: 'Sudah waktunya', tone: 'success' },
            title: 'Try out sudah bisa dimulai',
            // Sisa jendela pelaksanaan dari jam server (berdetak tiap detik, tampil per menit).
            body: `Sisa waktu pelaksanaan: ${formatCountdown(Date.parse(schedule.ends_at) - now)}.`,
            showStart: true,
            canStart: true,
            needsConsent: true,
          }
      break
    case 'not_started':
      state = {
        badge: { label: 'Belum waktunya', tone: 'neutral' },
        title: `Tombol Mulai aktif pukul ${startTime}`,
        body: (
          <>
            <p className="text-4xl font-bold tracking-tight text-primary tabular-nums sm:text-5xl" aria-live="off">
              {formatClock(startsAt - now)}
            </p>
            <p className="mt-3 text-xs text-muted">Hitung mundur ke waktu mulai</p>
          </>
        ),
        showStart: true,
        canStart: false,
        needsConsent: true,
      }
      break
    case 'question_set_not_ready':
      state = {
        badge: { label: 'Belum siap', tone: 'warning' },
        title: 'Soal sedang disiapkan',
        body: 'Admin sedang menyiapkan paket soal. Halaman ini diperbarui otomatis; tunggu sebentar.',
        showStart: true,
        canStart: false,
        needsConsent: true,
      }
      break
    case 'ended':
      state = {
        badge: { label: 'Jadwal berakhir', tone: 'neutral' },
        title: 'Waktu try out sudah lewat',
        body: 'Lihat status dan rapor di Jadwal Saya.',
        showStart: false,
        canStart: false,
        needsConsent: false,
      }
      break
    default:
      state =
        registration.status === 'finished'
          ? {
              badge: { label: 'Selesai', tone: 'success' },
              title: 'Jawaban sudah dikumpulkan',
              body: `Rapor terbuka setelah jadwal berakhir, pukul ${endTime}.`,
              showStart: false,
              canStart: false,
              needsConsent: false,
            }
          : {
              badge: { label: 'Tidak bisa dimulai', tone: 'neutral' },
              title: 'Try out ini tidak bisa dimulai',
              body: 'Status pendaftaran tidak lagi aktif. Lihat Jadwal Saya.',
              showStart: false,
              canStart: false,
              needsConsent: false,
            }
  }

  const handleStart = () => {
    start.mutate(
      {
        user_agent: navigator.userAgent,
        viewport: device.viewport,
        latency_ms: device.latencyMs,
      },
      // Ruang Try Out tampil layar penuh di luar layout (PRD 8.1).
      { onSuccess: (data) => navigate(`/ujian/${data.attempt.id}`) },
    )
  }

  const disabled = !state.canStart || (state.needsConsent && !agreed) || start.isPending

  return (
    <section className="rounded-xl border bg-white p-6 shadow-lg shadow-text/5">
      <Badge tone={state.badge.tone}>{state.badge.label}</Badge>
      <h2 className="mt-3 text-xl font-bold text-text">{state.title}</h2>
      {state.body ? <div className="mt-4 text-sm leading-relaxed text-muted">{state.body}</div> : null}

      {state.showStart ? (
        <>
          {state.needsConsent ? (
            <Checkbox
              wrapperClassName="mt-5"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              label="Saya sudah membaca aturan dan siap mengerjakan"
            />
          ) : null}

          {start.isError ? (
            <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
              {getErrorMessage(start.error, 'Try out gagal dimulai. Coba lagi.')}
            </p>
          ) : null}

          <Button className="mt-5 w-full py-3 font-semibold" disabled={disabled} onClick={handleStart}>
            {start.isPending ? 'Membuka ruang try out…' : isResume ? 'Lanjutkan try out' : 'Mulai try out'}
          </Button>
        </>
      ) : (
        <Link
          to="/jadwal-saya"
          className="mt-5 block w-full rounded-lg border bg-white px-4 py-3 text-center text-sm font-semibold text-text transition-colors hover:bg-canvas"
        >
          Kembali ke Jadwal Saya
        </Link>
      )}
    </section>
  )
}

const CHECK_ICON: Record<CheckResult['state'], { className: string; symbol: ReactNode }> = {
  ok: {
    className: 'bg-success/10 text-success',
    symbol: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-3.5" aria-hidden="true">
        <path d="M5 10.5l3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  warning: { className: 'bg-warning/20 text-warning', symbol: <span className="text-sm font-bold">!</span> },
  fail: { className: 'bg-danger/10 text-danger', symbol: <span className="text-sm font-bold">×</span> },
  checking: {
    className: 'bg-canvas text-muted',
    symbol: <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />,
  },
}

const CHECK_LABEL: Record<CheckResult['state'], string> = {
  ok: 'lolos',
  warning: 'perlu perhatian',
  fail: 'gagal',
  checking: 'sedang diperiksa',
}

function DeviceCheckCard({ device }: { device: DeviceCheck }) {
  const rows: { label: string; result: CheckResult }[] = [
    { label: 'Koneksi internet', result: device.connection },
    { label: 'Browser', result: device.browser },
    { label: 'Ukuran layar', result: device.screen },
  ]

  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-text">Cek perangkat</h2>
        {device.connection.state === 'fail' || device.connection.state === 'warning' ? (
          <button type="button" onClick={device.recheck} className="text-sm font-medium text-primary hover:underline">
            Cek ulang
          </button>
        ) : null}
      </div>

      {/* NF-07: ruang ujian untuk laptop/desktop. Di ponsel tidak diblokir, tetapi diberi peringatan. */}
      {device.viewport.width < MIN_EXAM_WIDTH ? (
        <Notice tone="warning" className="mt-4">
          Ruang try out dirancang untuk laptop atau komputer (lebar layar minimal {MIN_EXAM_WIDTH} px). Sebaiknya anak
          mengerjakan dari laptop atau komputer.
        </Notice>
      ) : null}

      <ul className="mt-4 flex flex-col gap-4">
        {rows.map(({ label, result }) => (
          <li key={label} className="flex items-start gap-3 text-sm sm:items-center">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full ${CHECK_ICON[result.state].className}`}
              aria-hidden="true"
            >
              {CHECK_ICON[result.state].symbol}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span className="font-medium text-text">
                {label}
                <span className="sr-only">: {CHECK_LABEL[result.state]}</span>
              </span>
              <span className={`sm:text-right ${result.state === 'ok' || result.state === 'checking' ? 'text-muted' : 'text-text'}`}>
                {result.value}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
