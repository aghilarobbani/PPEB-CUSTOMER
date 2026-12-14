import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Container from '../../components/Container'
import Badge from '../../components/ui/Badge'
import type { BadgeTone } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useReports } from '../../hooks/useReports'
import { getErrorMessage } from '../../lib/apiError'
import { formatMediumDate, formatShortDate, formatTime } from '../../lib/datetime'
import type { ReportListItem } from '../../types/report'

// Rapor · daftar (WC-24, PRD 8.1): semua try out dan remedial yang pernah diikuti anak.
// Skor dan peringkat baru tampil setelah rapor terbit (RB-09).

const secondaryLink =
  'inline-flex items-center justify-center rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas'
const primaryLink =
  'inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'

type RowView = {
  status: { label: string; tone: BadgeTone }
  action: ReactNode
}

function viewOf(item: ReportListItem): RowView {
  if (item.result) {
    return {
      status: { label: 'Tersedia', tone: 'success' },
      action: (
        <Link to={`/rapor/${item.result.id}`} className={primaryLink}>
          Lihat rapor
        </Link>
      ),
    }
  }
  if (item.status === 'absent') {
    return { status: { label: 'Tidak hadir', tone: 'neutral' }, action: <span className="text-sm text-muted">Tidak ada rapor</span> }
  }
  if (item.status === 'in_progress' && !item.results_published) {
    return {
      status: { label: 'Sedang dikerjakan', tone: 'warning' },
      action: (
        <Link to={`/jadwal-saya/${item.registration_id}`} className={primaryLink}>
          Lanjutkan
        </Link>
      ),
    }
  }
  if (!item.results_published) {
    return {
      status: {
        label: `Terbuka ${formatShortDate(item.results_open_at)}, ${formatTime(item.results_open_at)}`,
        tone: 'neutral',
      },
      action: (
        <Link to={`/rapor/menunggu/${item.registration_id}`} className={secondaryLink}>
          Lihat
        </Link>
      ),
    }
  }
  // Rapor sudah terbit tetapi nilai belum selesai dihitung.
  return { status: { label: 'Sedang diproses', tone: 'warning' }, action: <span className="text-sm text-muted">Rapor belum siap</span> }
}

function TypeBadge({ item }: { item: ReportListItem }) {
  return item.schedule.is_remedial ? <Badge tone="warning">Remedial</Badge> : <Badge>Try out</Badge>
}

function scoreOf(item: ReportListItem): string {
  return item.result ? String(item.result.total_score) : '—'
}

function rankOf(item: ReportListItem): string {
  const result = item.result
  if (!result || result.rank == null) return '—'
  return result.participant_count != null ? `${result.rank} dari ${result.participant_count}` : String(result.rank)
}

export default function ReportsPage() {
  const { me } = useAuth()
  const query = useReports()
  const childName = me?.student?.nickname
  const items = query.data ?? []

  return (
    <Container className="py-10 sm:py-12">
      <h1 className="text-3xl font-bold text-text">Rapor</h1>
      <p className="mt-2 text-muted">
        {childName
          ? `Semua try out dan remedial yang pernah diikuti ${childName}.`
          : 'Semua try out dan remedial yang pernah diikuti anak.'}
      </p>

      {query.isPending ? (
        <div className="mt-8 flex flex-col gap-3" aria-busy="true" aria-label="Memuat rapor">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-20 animate-pulse rounded-xl border bg-white" />
          ))}
        </div>
      ) : query.isError ? (
        <div role="alert" className="mt-8 rounded-xl border bg-white p-6">
          <p className="text-sm text-danger">{getErrorMessage(query.error, 'Rapor gagal dimuat.')}</p>
          <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
            Coba lagi
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border bg-white px-6 py-14 text-center sm:py-16">
          <p className="text-lg font-bold text-text sm:text-xl">Belum ada rapor</p>
          <p className="mt-2 text-sm text-muted">Rapor muncul di sini setelah anak mengikuti try out.</p>
          <Link to="/jadwal" className={`${primaryLink} mt-6`}>
            Lihat jadwal try out
          </Link>
        </div>
      ) : (
        <>
          <ReportTable items={items} />
          <ReportCards items={items} />
          <p className="mt-6 text-sm text-muted">Remedial yang sudah selesai juga muncul di daftar ini dengan label Remedial.</p>
        </>
      )}
    </Container>
  )
}

/** Desktop/tablet (md+): tabel seperti desain. */
function ReportTable({ items }: { items: ReportListItem[] }) {
  const th = 'px-6 py-4 text-left text-xs font-semibold tracking-wide text-muted uppercase'
  return (
    <div className="mt-8 hidden overflow-x-auto rounded-xl border bg-white md:block">
      <table className="w-full min-w-[48rem]">
        <thead className="border-b bg-canvas">
          <tr>
            <th scope="col" className={th}>Try out</th>
            <th scope="col" className={th}>Jenis</th>
            <th scope="col" className={th}>Tanggal</th>
            <th scope="col" className={th}>Skor</th>
            <th scope="col" className={th}>Peringkat</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={th}>Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((item) => {
            const view = viewOf(item)
            return (
              <tr key={item.registration_id} className="text-text">
                <td className="px-6 py-5">{item.schedule.name}</td>
                <td className="px-6 py-5"><TypeBadge item={item} /></td>
                <td className="px-6 py-5 whitespace-nowrap">{formatMediumDate(item.schedule.starts_at)}</td>
                <td className="px-6 py-5 tabular-nums">{scoreOf(item)}</td>
                <td className="px-6 py-5 whitespace-nowrap">{rankOf(item)}</td>
                <td className="px-6 py-5 whitespace-nowrap"><Badge tone={view.status.tone}>{view.status.label}</Badge></td>
                <td className="px-6 py-3 whitespace-nowrap">{view.action}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Mobile: satu kartu per try out. */
function ReportCards({ items }: { items: ReportListItem[] }) {
  return (
    <ul className="mt-8 flex flex-col gap-4 md:hidden">
      {items.map((item) => {
        const view = viewOf(item)
        return (
          <li key={item.registration_id} className="rounded-xl border bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-text">{item.schedule.name}</h2>
              <TypeBadge item={item} />
            </div>
            <p className="mt-1 text-sm text-muted">{formatMediumDate(item.schedule.starts_at)}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Skor</dt>
                <dd className="mt-0.5 font-semibold text-text">{scoreOf(item)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Peringkat</dt>
                <dd className="mt-0.5 font-semibold text-text">{rankOf(item)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 [&>a]:w-full min-[400px]:[&>a]:w-auto">
              <Badge tone={view.status.tone}>{view.status.label}</Badge>
              {view.action}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
