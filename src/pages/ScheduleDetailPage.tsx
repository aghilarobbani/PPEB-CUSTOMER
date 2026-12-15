import axios from 'axios'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import Container from '../components/Container'
import Badge from '../components/ui/Badge'
import { STATUS_BADGE } from '../components/schedule/scheduleStatus'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import { useAuth } from '../hooks/useAuth'
import { useRegisterSchedule, useSchedule } from '../hooks/useSchedules'
import { getErrorMessage } from '../lib/apiError'
import { TIME_ZONE_LABEL, formatDate, formatShortDate, formatTime, formatTimeRange } from '../lib/datetime'
import type { CustomerScheduleDetail } from '../types/schedule'

// WC-07: detail jadwal + Daftar sekali klik (gratis, langsung Terdaftar).

const RULES = [
  'Dikerjakan anak sendiri di laptop atau komputer dengan koneksi stabil.',
  'Satu soal per layar; boleh lompat nomor dan menandai ragu-ragu.',
  'Timer per mata pelajaran dihitung server. Jawaban tersimpan otomatis.',
  'Rapor, peringkat, dan pembahasan terbuka setelah jadwal berakhir.',
]

export default function ScheduleDetailPage() {
  const { scheduleId } = useParams()
  const query = useSchedule(scheduleId)

  if (query.isPending) {
    return (
      <Container className="py-10 sm:py-12">
        <div aria-busy="true" aria-label="Memuat jadwal" className="flex flex-col gap-6">
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-white" />
          <div className="h-64 animate-pulse rounded-xl border bg-white" />
        </div>
      </Container>
    )
  }

  if (query.isError) {
    const notFound = axios.isAxiosError(query.error) && query.error.response?.status === 404
    return (
      <Container className="py-10 sm:py-12">
        <Breadcrumb />
        <div role="alert" className="mt-6 rounded-xl border bg-white p-6">
          <p className="font-semibold text-text">{notFound ? 'Jadwal tidak ditemukan' : 'Jadwal gagal dimuat'}</p>
          <p className="mt-1 text-sm text-muted">
            {notFound
              ? 'Jadwal ini tidak tersedia atau tidak bisa diikuti anak ini.'
              : getErrorMessage(query.error)}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {notFound ? null : (
              <Button variant="secondary" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
            <Link to="/jadwal" className="inline-flex items-center text-sm font-semibold text-primary hover:underline">
              Kembali ke Jadwal Try Out
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  const schedule = query.data.data
  const status = STATUS_BADGE[schedule.public_status]

  return (
    <Container className="py-10 sm:py-12">
      <Breadcrumb current={schedule.name} />

      <div className="mt-6 flex flex-wrap gap-2">
        {schedule.is_remedial ? <Badge tone="warning">Remedial</Badge> : null}
        {schedule.is_registered ? <Badge tone="success">Terdaftar</Badge> : <Badge tone={status.tone}>{status.label}</Badge>}
        <Badge tone="success">Gratis</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold text-text sm:text-4xl">{schedule.name}</h1>

      {/* Di mobile kartu pendaftaran tampil lebih dulu (tepat di bawah judul); di desktop jadi kolom kanan. */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="lg:sticky lg:top-24 lg:order-2">
          <RegistrationCard schedule={schedule} refetch={query.refetch} />
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:order-1">
          <InfoCard schedule={schedule} />
          <SubjectsCard schedule={schedule} />
          <section className="rounded-xl border bg-white p-6">
            <h2 className="text-lg font-semibold text-text">Aturan singkat</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted marker:text-muted">
              {RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Container>
  )
}

function Breadcrumb({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/jadwal" className="font-medium text-primary hover:underline">
            Jadwal Try Out
          </Link>
        </li>
        {current ? (
          <>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li aria-current="page" className="min-w-0 truncate text-muted">
              {current}
            </li>
          </>
        ) : null}
      </ol>
    </nav>
  )
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-text sm:text-right">{children}</dd>
    </div>
  )
}

function InfoCard({ schedule }: { schedule: CustomerScheduleDetail }) {
  const { registration_opens_at: opens, registration_closes_at: closes } = schedule
  return (
    <section className="rounded-xl border bg-white p-6">
      <h2 className="text-lg font-semibold text-text">Informasi jadwal</h2>
      {schedule.description ? <p className="mt-2 text-sm leading-relaxed text-muted">{schedule.description}</p> : null}
      <dl className="mt-2">
        <InfoRow label="Tanggal">{formatDate(schedule.starts_at)}</InfoRow>
        <InfoRow label="Jam pelaksanaan">{formatTimeRange(schedule.starts_at, schedule.ends_at)}</InfoRow>
        {opens && closes ? (
          <InfoRow label="Pendaftaran">
            Dibuka {formatShortDate(opens)} · ditutup {formatShortDate(closes)}, {formatTime(closes)} {TIME_ZONE_LABEL}
          </InfoRow>
        ) : null}
        {/* RB-09: rapor terbuka saat jadwal berakhir. */}
        <InfoRow label="Rapor terbuka">
          {formatDate(schedule.ends_at)} pukul {formatTime(schedule.ends_at)} {TIME_ZONE_LABEL}
        </InfoRow>
        {schedule.shuffle_questions !== undefined ? (
          <InfoRow label="Urutan soal">{schedule.shuffle_questions ? 'Diacak per peserta' : 'Sama untuk semua peserta'}</InfoRow>
        ) : null}
      </dl>
    </section>
  )
}

function SubjectsCard({ schedule }: { schedule: CustomerScheduleDetail }) {
  const showCount = schedule.subjects.some((subject) => subject.question_count !== undefined)
  const count = (n: number | undefined) => (n === undefined ? '–' : `${n} soal`)

  return (
    <section className="overflow-hidden rounded-xl border bg-white">
      {/* Mobile: daftar bertumpuk (tabel 4 kolom terlalu sempit). */}
      <ul className="divide-y sm:hidden">
        {schedule.subjects.map((subject) => (
          <li key={subject.subject_id} className="p-5">
            <p className="font-semibold text-text">{subject.name}</p>
            <p className="mt-1 text-sm text-muted">
              {[showCount ? count(subject.question_count) : null, `${subject.duration_minutes} menit`, 'Pilihan ganda']
                .filter(Boolean)
                .join(' · ')}
            </p>
          </li>
        ))}
      </ul>

      <table className="hidden w-full text-left text-sm sm:table">
        <thead className="bg-canvas text-xs font-semibold tracking-wide text-muted uppercase">
          <tr>
            <th scope="col" className="px-6 py-3">
              Mata pelajaran
            </th>
            {showCount ? (
              <th scope="col" className="px-6 py-3">
                Jumlah soal
              </th>
            ) : null}
            <th scope="col" className="px-6 py-3">
              Durasi
            </th>
            <th scope="col" className="px-6 py-3">
              Jenis soal
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {schedule.subjects.map((subject) => (
            <tr key={subject.subject_id}>
              <td className="px-6 py-4 text-text">{subject.name}</td>
              {showCount ? <td className="px-6 py-4 text-text">{count(subject.question_count)}</td> : null}
              <td className="px-6 py-4 text-text">{subject.duration_minutes} menit</td>
              {/* Keputusan final: hanya pilihan ganda dengan satu jawaban benar (WC-15). */}
              <td className="px-6 py-4 text-text">Pilihan ganda</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

const mutedBoxClass = 'block w-full rounded-lg border bg-white px-4 py-2.5 text-center text-sm font-medium text-muted'

const primaryLinkClass =
  'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'

function RegistrationCard({
  schedule,
  refetch,
}: {
  schedule: CustomerScheduleDetail
  refetch: () => Promise<{ data?: { data: CustomerScheduleDetail } }>
}) {
  const { me } = useAuth()
  const register = useRegisterSchedule(String(schedule.id))
  const [result, setResult] = useState<'success' | 'full' | null>(null)

  const handleRegister = () => {
    register.mutate(undefined, {
      onSuccess: () => setResult('success'),
      // Backend belum memberi kode khusus untuk kuota penuh (hanya pesan 422), jadi status
      // diambil dari data jadwal terbaru: jika kini penuh, tampilkan modal "Kuota sudah penuh".
      onError: async () => {
        const fresh = (await refetch()).data?.data
        if (fresh && (fresh.register_block_reason === 'full' || fresh.seats_left <= 0)) setResult('full')
      },
    })
  }
  const filled = schedule.quota > 0 ? Math.min(100, (schedule.registered_count / schedule.quota) * 100) : 0
  const isFull = schedule.seats_left <= 0

  // Setelah berhasil, langsung tampil "terdaftar" tanpa menunggu data jadwal dimuat ulang (cegah klik ganda).
  const reason = register.isSuccess ? 'registered' : schedule.register_block_reason

  let action: ReactNode
  switch (reason) {
    case null:
      action = (
        <>
          <Button
            className="w-full py-3 font-semibold"
            disabled={register.isPending}
            onClick={handleRegister}
          >
            {register.isPending ? 'Mendaftarkan…' : 'Daftar sekarang'}
          </Button>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Sekali klik langsung terdaftar. Email konfirmasi dikirim ke{' '}
            <span className="font-medium text-text">{me?.user.email}</span>, pengingat H-1 dan 1 jam sebelum mulai.
          </p>
        </>
      )
      break
    case 'registered':
      action = (
        <>
          <p role="status" className="rounded-lg bg-success/10 px-4 py-3 text-sm text-success">
            {register.isSuccess ? register.data.message : 'Anak sudah terdaftar di jadwal ini.'}
          </p>
          <Link
            to="/jadwal-saya"
            className="mt-4 block w-full rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            Lihat di Jadwal Saya
          </Link>
        </>
      )
      break
    case 'profile_incomplete':
      action = (
        <>
          <p className="text-sm text-muted">Lengkapi data orang tua dan anak di Profil supaya bisa mendaftar.</p>
          <Link
            to="/profil"
            className="mt-4 block w-full rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            Lengkapi profil
          </Link>
        </>
      )
      break
    case 'full':
      action = <p className={mutedBoxClass}>Kuota penuh</p>
      break
    case 'not_open_yet':
      action = (
        <p className={mutedBoxClass}>
          {schedule.registration_opens_at
            ? `Pendaftaran dibuka ${formatShortDate(schedule.registration_opens_at)}, ${formatTime(schedule.registration_opens_at)} ${TIME_ZONE_LABEL}`
            : 'Segera dibuka'}
        </p>
      )
      break
    default:
      action = <p className={mutedBoxClass}>Pendaftaran ditutup</p>
  }

  return (
    <section className="rounded-xl border bg-white p-6 shadow-lg shadow-text/5">
      <p className="text-3xl font-bold text-text">Gratis</p>

      <div className="mt-5 flex items-baseline justify-between text-sm">
        <span className="text-muted">Kuota terisi</span>
        <span className="font-medium text-text">
          {schedule.registered_count} dari {schedule.quota}
        </span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-canvas"
        role="progressbar"
        aria-label="Kuota terisi"
        aria-valuemin={0}
        aria-valuemax={schedule.quota}
        aria-valuenow={schedule.registered_count}
      >
        <div className={`h-full rounded-full ${isFull ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${filled}%` }} />
      </div>
      <p className={`mt-3 text-sm ${isFull ? 'text-danger' : 'text-muted'}`}>
        {isFull ? 'Kursi sudah habis' : `${schedule.seats_left} kursi tersisa`}
      </p>

      {register.isError && result !== 'full' ? (
        <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
          {getErrorMessage(register.error, 'Pendaftaran gagal. Coba lagi.')}
        </p>
      ) : null}

      <div className="mt-5">{action}</div>

      <Modal
        open={result === 'success'}
        onClose={() => setResult(null)}
        iconTone="success"
        icon={
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-6" aria-hidden="true">
            <path d="M5 10.5l3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
        title="Berhasil terdaftar"
        description={
          <>
            {me?.student?.nickname || 'Anak'} terdaftar di {schedule.name}, {formatDate(schedule.starts_at)} pukul{' '}
            {formatTime(schedule.starts_at)} {TIME_ZONE_LABEL}. Pengingat dikirim lewat email H-1 dan 1 jam sebelum
            mulai.
          </>
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setResult(null)}>
              Tutup
            </Button>
            <Link to="/jadwal-saya" className={primaryLinkClass}>
              Lihat Jadwal Saya
            </Link>
          </>
        }
      />

      <Modal
        open={result === 'full'}
        onClose={() => setResult(null)}
        iconTone="warning"
        icon={<span className="text-2xl font-bold">!</span>}
        title="Kuota sudah penuh"
        description={`Kursi terakhir untuk ${schedule.name} sudah diambil peserta lain. Silakan pilih jadwal lain yang masih dibuka.`}
        actions={
          <Link to="/jadwal" className={primaryLinkClass}>
            Pilih jadwal lain
          </Link>
        }
      />
    </section>
  )
}
