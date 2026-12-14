import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { ReportSubjectScore } from '../../types/report'
import { useReportContext } from './reportContext'

// Rapor · Ringkasan (WC-20, WC-23): skor total, peringkat, benar/salah/kosong, waktu, skor per mapel,
// dan posisi anak di antara peserta jadwal yang sama tanpa nama/skor peserta lain.

function minutes(seconds: number | null): string {
  if (seconds == null) return '—'
  if (seconds < 60) return 'kurang dari 1 menit'
  return `${Math.round(seconds / 60)} menit`
}

function score(value: number | null | undefined): string {
  if (value == null) return '—'
  return Number.isInteger(value) ? String(value) : value.toLocaleString('id-ID', { maximumFractionDigits: 1 })
}

const primaryLink =
  'inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'
const secondaryLink =
  'inline-flex items-center justify-center rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas'

export default function ReportSummaryPage() {
  const { report, childName } = useReportContext()
  const totalQuestions = report.correct_count + report.wrong_count + report.blank_count

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <StatCard
          label="Skor total"
          value={`${score(report.total_score)} / 100`}
          note={`Benar ${report.correct_count} dari ${totalQuestions} soal`}
        />
        <StatCard
          label="Peringkat"
          value={
            report.rank == null
              ? '—'
              : report.participant_count != null
                ? `${report.rank} dari ${report.participant_count}`
                : String(report.rank)
          }
          note="Skor sama, peringkat sama"
        />
        <StatCard
          label="Benar · Salah · Kosong"
          value={`${report.correct_count} · ${report.wrong_count} · ${report.blank_count}`}
          note="Seluruh mata pelajaran"
        />
        <StatCard
          label="Waktu pengerjaan"
          value={minutes(report.duration_seconds)}
          note={report.total_duration_minutes ? `Dari total ${report.total_duration_minutes} menit` : undefined}
        />
      </div>

      {report.subjects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {report.subjects.map((subject) => (
            <SubjectCard key={subject.subject_id} subject={subject} />
          ))}
        </div>
      ) : null}

      <section className="rounded-xl border bg-white p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-text">Posisi di antara peserta jadwal yang sama</h2>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:gap-12">
          <Figure label={`Skor ${childName}`} value={score(report.total_score)} />
          {report.average_score != null ? <Figure label="Rata-rata peserta" value={score(report.average_score)} /> : null}
          {report.top_score != null ? <Figure label="Skor tertinggi" value={score(report.top_score)} /> : null}
          {report.participant_count != null ? <Figure label="Jumlah peserta" value={String(report.participant_count)} /> : null}
        </dl>
        <p className="mt-4 text-sm text-muted">Rapor tidak menampilkan nama dan skor peserta lain.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link to="analisis" className={primaryLink}>
            Lihat analisis keunggulan
          </Link>
          <Link to="nomor" className={secondaryLink}>
            Lihat detail per nomor
          </Link>
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border bg-white p-5 sm:p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold text-text tabular-nums">{value}</p>
      {note ? <p className="mt-2 text-sm text-muted">{note}</p> : null}
    </div>
  )
}

function SubjectCard({ subject }: { subject: ReportSubjectScore }) {
  const value = subject.score ?? 0
  const rows: { label: string; value: ReactNode; className: string }[] = [
    { label: 'Benar', value: `${subject.correct_count} soal`, className: 'text-success' },
    { label: 'Salah', value: `${subject.wrong_count} soal`, className: 'text-danger' },
    { label: 'Kosong', value: `${subject.blank_count} soal`, className: 'text-text' },
    { label: 'Waktu pengerjaan', value: minutes(subject.duration_seconds), className: 'text-text' },
  ]

  return (
    <section className="rounded-xl border bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-text">{subject.name ?? 'Mata pelajaran'}</h2>
        <p className="text-3xl font-bold text-primary tabular-nums">{score(subject.score)}</p>
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-canvas"
        role="progressbar"
        aria-label={`Skor ${subject.name ?? ''}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} />
      </div>
      <dl className="mt-4 flex flex-col gap-2.5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className={`font-medium ${row.className}`}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-text tabular-nums">{value}</dd>
    </div>
  )
}
