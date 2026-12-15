import { Link, useSearchParams } from 'react-router'
import Container from '../components/Container'
import ScheduleCard from '../components/schedule/ScheduleCard'
import Button from '../components/ui/Button'
import Notice, { noticeActionClass } from '../components/ui/Notice'
import Tabs from '../components/ui/Tabs'
import { useSchedules } from '../hooks/useSchedules'
import { getErrorMessage } from '../lib/apiError'

// WC-06: daftar jadwal try out dan remedial (remedial hanya untuk anak yang berhak, RB-07; disaring backend).

type Filter = 'semua' | 'tryout' | 'remedial'

const TABS: { value: Filter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'tryout', label: 'Try out' },
  { value: 'remedial', label: 'Remedial' },
]

const EMPTY_TEXT: Record<Filter, string> = {
  semua: 'Belum ada jadwal try out. Jadwal berikutnya segera diumumkan.',
  tryout: 'Belum ada jadwal try out. Jadwal berikutnya segera diumumkan.',
  remedial: 'Belum ada jadwal remedial untuk anak ini.',
}

function parseFilter(value: string | null): Filter {
  return value === 'tryout' || value === 'remedial' ? value : 'semua'
}

export default function SchedulesPage() {
  const [params, setParams] = useSearchParams()
  const filter = parseFilter(params.get('tipe'))
  // Ambil semua sekali lalu saring di sini: pindah tab tanpa memuat ulang.
  const schedules = useSchedules()

  const setFilter = (value: Filter) =>
    setParams(value === 'semua' ? {} : { tipe: value }, { replace: true, preventScrollReset: true })

  const items = (schedules.data?.data ?? []).filter((schedule) => filter === 'semua' || schedule.type === filter)

  return (
    <Container className="py-10 sm:py-12">
      <h1 className="text-3xl font-bold text-text">Jadwal Try Out</h1>
      <p className="mt-2 text-muted">Semua try out gratis selama masa uji coba. Maks. 30 peserta per jadwal.</p>

      {/* RB-05: banner hanya tampil selama profil belum lengkap; status dari backend. */}
      {schedules.data && !schedules.data.meta.profile_complete ? (
        <Notice
          tone="warning"
          className="mt-6"
          action={
            <Link to="/profil" className={noticeActionClass}>
              Lengkapi profil
            </Link>
          }
        >
          Profil anak belum lengkap. Lengkapi profil dulu supaya bisa mendaftar try out.
        </Notice>
      ) : null}

      <Tabs
        tabs={TABS}
        value={filter}
        onChange={setFilter}
        variant="underline"
        ariaLabel="Jenis jadwal"
        className="mt-6"
      />

      <div className="mt-6" role="tabpanel">
        {schedules.isPending ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat jadwal">
            {[0, 1, 2].map((key) => (
              <div key={key} className="h-72 animate-pulse rounded-xl border bg-white" />
            ))}
          </div>
        ) : schedules.isError ? (
          <div role="alert" className="rounded-xl border bg-white p-6">
            <p className="text-sm text-danger">{getErrorMessage(schedules.error, 'Jadwal gagal dimuat.')}</p>
            <Button variant="secondary" className="mt-4" onClick={() => void schedules.refetch()}>
              Coba lagi
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white px-6 py-10 text-center text-sm text-muted">
            {EMPTY_TEXT[filter]}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((schedule) => (
              <ScheduleCard key={schedule.id} schedule={schedule} />
            ))}
          </div>
        )}
      </div>
    </Container>
  )
}
