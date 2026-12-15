import { Link, Navigate, useParams } from 'react-router'
import Container from '../../components/Container'
import Button from '../../components/ui/Button'
import { useReports } from '../../hooks/useReports'
import { getErrorMessage } from '../../lib/apiError'
import ReportNotOpenCard from './ReportNotOpenCard'

// /rapor/menunggu/:registrationId — rapor try out yang belum terbit (RB-09), dibuka dari tombol "Lihat"
// di daftar rapor. Jika rapornya ternyata sudah terbit, langsung diarahkan ke rapor tersebut.

export default function ReportPendingPage() {
  const { registrationId } = useParams()
  const query = useReports()
  const item = query.data?.find((entry) => entry.registration_id === Number(registrationId))

  if (item?.result) return <Navigate to={`/rapor/${item.result.id}`} replace />

  return (
    <Container className="py-10 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/rapor" className="font-medium text-primary hover:underline">
              Rapor
            </Link>
          </li>
          {item ? (
            <>
              <li aria-hidden="true" className="text-muted">
                /
              </li>
              <li aria-current="page" className="min-w-0 truncate text-muted">
                {item.schedule.name}
              </li>
            </>
          ) : null}
        </ol>
      </nav>

      {query.isPending ? (
        <div className="mt-6 h-72 animate-pulse rounded-xl border bg-white" aria-busy="true" aria-label="Memuat rapor" />
      ) : query.isError ? (
        <div role="alert" className="mt-6 rounded-xl border bg-white p-6">
          <p className="text-sm text-danger">{getErrorMessage(query.error, 'Rapor gagal dimuat.')}</p>
          <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
            Coba lagi
          </Button>
        </div>
      ) : !item ? (
        <div className="mt-6 rounded-xl border bg-white p-6">
          <p className="font-semibold text-text">Rapor tidak ditemukan</p>
          <Link to="/rapor" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            Kembali ke daftar rapor
          </Link>
        </div>
      ) : item.status === 'absent' ? (
        <ReportNotOpenCard message="Anak tidak mengikuti try out ini, jadi tidak ada rapor." />
      ) : (
        <ReportNotOpenCard opensAt={item.results_open_at} />
      )}
    </Container>
  )
}
