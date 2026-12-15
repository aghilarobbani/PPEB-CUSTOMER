import { Link } from 'react-router'
import { formatDate, formatTime, TIME_ZONE_LABEL } from '../../lib/datetime'
import { ExamHeaderBar, ExamIdentity } from './ExamHeader'

// Layar selesai (WC-18, WC-19): semua mapel terkumpul, rapor terbuka setelah jadwal berakhir.

export default function FinishedScreen({
  scheduleName,
  studentLine,
  studentName,
  finishedAt,
  resultsOpenAt,
}: {
  scheduleName: string
  studentLine: string
  studentName: string | null
  finishedAt: string | null
  resultsOpenAt: string
}) {
  return (
    <div className="min-h-screen bg-canvas">
      <ExamHeaderBar>
        <ExamIdentity scheduleName={scheduleName} studentLine={studentLine} />
      </ExamHeaderBar>

      <main className="px-4 py-12 sm:py-20">
        <div className="mx-auto max-w-lg rounded-2xl border bg-white p-6 text-center sm:p-10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10 text-success">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="mt-6 text-2xl font-bold text-text">Try out selesai!</h1>
          <p className="mt-3 text-muted">
            Jawaban {studentName ?? 'anak'} sudah terkumpul
            {finishedAt ? ` pukul ${formatTime(finishedAt)} ${TIME_ZONE_LABEL}` : ''}.
          </p>

          <div className="mt-6 rounded-xl bg-primary/10 px-5 py-4 text-sm text-text">
            <p>Rapor, peringkat, dan pembahasan terbuka</p>
            <p className="mt-1 font-bold text-primary">
              {formatDate(resultsOpenAt)} pukul {formatTime(resultsOpenAt)} {TIME_ZONE_LABEL}
            </p>
            <p className="mt-1">setelah jadwal berakhir</p>
          </div>

          <Link
            to="/jadwal-saya"
            replace
            className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90 sm:w-auto"
          >
            Kembali ke Jadwal Saya
          </Link>
        </div>
      </main>
    </div>
  )
}
