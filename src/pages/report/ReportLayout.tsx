import axios from 'axios'
import { Link, NavLink, Outlet, useParams } from 'react-router'
import Container from '../../components/Container'
import Button from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useReports, useReportSummary } from '../../hooks/useReports'
import { getErrorMessage } from '../../lib/apiError'
import { TIME_ZONE_LABEL, formatDate, formatTime } from '../../lib/datetime'
import ReportNotOpenCard from './ReportNotOpenCard'
import type { ReportOutletContext } from './reportContext'

// Rapor · detail (WC-20 s.d. WC-23, PRD 8.1): judul, identitas, dan tab. Tiap tab punya URL sendiri
// agar bisa dibagikan/di-bookmark dan tombol Kembali browser bekerja.

const TABS = [
  { to: '', label: 'Ringkasan', end: true },
  { to: 'analisis', label: 'Analisis keunggulan', end: false },
  { to: 'nomor', label: 'Detail per nomor', end: false },
] as const

export default function ReportLayout() {
  const { resultId } = useParams()
  const { me } = useAuth()
  const query = useReportSummary(resultId)
  // Jam terbit diambil dari daftar rapor (biasanya sudah ada di cache) sampai ringkasan mengirim ends_at.
  const list = useReports()
  const listItem = list.data?.find((item) => item.result?.id === Number(resultId))

  if (query.isPending) {
    return (
      <Container className="py-10 sm:py-12">
        <Breadcrumb />
        <div className="mt-6 h-10 w-2/3 animate-pulse rounded-lg bg-white" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Memuat rapor">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-32 animate-pulse rounded-xl border bg-white" />
          ))}
        </div>
      </Container>
    )
  }

  if (query.isError) {
    const status = axios.isAxiosError(query.error) ? query.error.response?.status : undefined
    if (status === 403) {
      // RB-09: jam terbit tidak dikirim pada 403; daftar rapor tidak menautkan ke rapor yang belum terbit.
      return (
        <Container className="py-10 sm:py-12">
          <Breadcrumb />
          <ReportNotOpenCard />
        </Container>
      )
    }
    const title = status === 404 ? 'Rapor tidak ditemukan' : 'Rapor gagal dimuat'
    const description =
      status === 404 ? 'Rapor ini tidak tersedia untuk akun kamu.' : getErrorMessage(query.error, 'Rapor gagal dimuat.')
    return (
      <Container className="py-10 sm:py-12">
        <Breadcrumb />
        <div role="alert" className="mt-6 rounded-xl border bg-white p-6">
          <p className="font-semibold text-text">{title}</p>
          <p className="mt-1 text-sm text-muted">{description}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {status === 404 ? null : (
              <Button variant="secondary" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
            <Link
              to="/rapor"
              className="inline-flex items-center rounded-lg border bg-white px-4 py-2 text-sm font-semibold text-text hover:bg-canvas"
            >
              Kembali ke Rapor
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  const report = query.data
  const student = me?.student
  const publishedAt = report.schedule.ends_at ?? listItem?.results_open_at
  const meta = [
    student?.full_name,
    formatDate(report.schedule.starts_at),
    report.participant_count != null ? `${report.participant_count} peserta` : null,
    publishedAt ? `terbit ${formatTime(publishedAt)} ${TIME_ZONE_LABEL}` : null,
  ].filter(Boolean)

  const context: ReportOutletContext = {
    report,
    childName: student?.nickname || student?.full_name?.split(' ')[0] || 'anak',
  }

  return (
    <Container className="py-10 sm:py-12">
      <Breadcrumb current={report.schedule.name} />

      <h1 className="mt-6 text-2xl font-bold text-text sm:text-3xl">Rapor {report.schedule.name}</h1>
      <p className="mt-2 text-muted">{meta.join(' · ')}</p>

      <nav aria-label="Bagian rapor" className="mt-8 flex gap-6 overflow-x-auto border-b sm:gap-8">
        {TABS.map((tab) => (
          <NavLink
            key={tab.label}
            to={tab.to}
            end={tab.end}
            replace
            className={({ isActive }) =>
              `-mb-px border-b-2 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:text-base ${
                isActive ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6">
        <Outlet context={context} />
      </div>
    </Container>
  )
}

function Breadcrumb({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/rapor" className="font-medium text-primary hover:underline">
            Rapor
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
