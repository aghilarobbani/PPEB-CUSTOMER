import { Link } from 'react-router'
import { TIME_ZONE_LABEL, formatDate, formatTime } from '../../lib/datetime'

// Rapor belum terbuka (RB-09): dipakai dari daftar rapor (tombol Lihat) dan saat backend menjawab 403.
export default function ReportNotOpenCard({ opensAt, message }: { opensAt?: string | null; message?: string }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-xl border bg-white px-6 py-12 text-center sm:py-16">
      <span
        className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary"
        aria-hidden="true"
      >
        i
      </span>
      <h1 className="mt-5 text-xl font-bold text-text sm:text-2xl">Rapor belum terbuka</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
        {message ??
          'Rapor, peringkat, dan pembahasan terbuka setelah jadwal berakhir supaya semua peserta selesai lebih dulu.'}
      </p>
      {opensAt ? (
        <p className="mt-4 text-lg font-bold text-primary sm:text-xl">
          {formatDate(opensAt)} · {formatTime(opensAt)} {TIME_ZONE_LABEL}
        </p>
      ) : null}
      <Link
        to="/rapor"
        className="mt-6 inline-flex items-center justify-center rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas"
      >
        Kembali ke daftar rapor
      </Link>
    </div>
  )
}
