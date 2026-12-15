import { useParams } from 'react-router'
import Badge from '../../components/ui/Badge'
import type { BadgeTone } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useReportAnalysis } from '../../hooks/useReports'
import { getErrorMessage } from '../../lib/apiError'
import type { AnalysisCompetency, AnalysisCompetencyRef, BandCode, ReportAnalysis } from '../../types/report'

// Rapor · Analisis keunggulan (WC-22, PRD 5.6): hasil mesin aturan di backend, tanpa AI.
// Frontend hanya menampilkan; kategori, keunggulan, profil, dan narasi semuanya dari server.

const BAND_STYLE: Record<BandCode, { tone: BadgeTone; bar: string; label: string }> = {
  unggul: { tone: 'success', bar: 'bg-success', label: 'Unggul' },
  baik: { tone: 'primary', bar: 'bg-primary', label: 'Baik' },
  berkembang: { tone: 'warning', bar: 'bg-warning', label: 'Berkembang' },
  perlu_penguatan: { tone: 'danger', bar: 'bg-danger', label: 'Perlu penguatan' },
}

// Ambang usulan PRD 5.6c, dipakai di catatan kaki selama backend belum mengirim `bands`.
const DEFAULT_BANDS_TEXT = 'Unggul ≥ 85 · Baik ≥ 70 · Berkembang ≥ 50 · Perlu penguatan < 50'

function bandsText(analysis: ReportAnalysis): string {
  if (!analysis.bands?.length) return DEFAULT_BANDS_TEXT
  const sorted = [...analysis.bands].sort((a, b) => b.min_score - a.min_score)
  return sorted
    .map((band, index) =>
      index === sorted.length - 1 && band.min_score <= 0
        ? `${band.label} < ${sorted[index - 1]?.min_score ?? 0}`
        : `${band.label} ≥ ${band.min_score}`,
    )
    .join(' · ')
}

/** Saran latihan ditulis tutor sebagai teks; tiap baris (boleh diawali "-" atau "•") jadi satu butir. */
function suggestionItems(text: string | null | undefined): string[] {
  if (!text) return []
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean)
}

function formatScore(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toLocaleString('id-ID', { maximumFractionDigits: 1 })
}

export default function ReportAnalysisPage() {
  const { resultId } = useParams()
  const query = useReportAnalysis(resultId)

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Memuat analisis">
        <div className="h-14 animate-pulse rounded-xl bg-white" />
        <div className="h-40 animate-pulse rounded-xl bg-white" />
        <div className="h-80 animate-pulse rounded-xl border bg-white" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <div role="alert" className="rounded-xl border bg-white p-6">
        <p className="text-sm text-danger">{getErrorMessage(query.error, 'Analisis gagal dimuat.')}</p>
        <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
          Coba lagi
        </Button>
      </div>
    )
  }

  const analysis = query.data
  const profile = analysis.nearest_profile
  const suggestions = suggestionItems(profile?.practice_suggestion)
  const hasAnalysis = analysis.competencies.length > 0

  return (
    <div className="flex flex-col gap-6">
      <div role="note" className="flex items-start gap-3 rounded-xl bg-warning/15 px-5 py-4 text-sm text-text">
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-warning" aria-hidden="true" />
        <p>
          {analysis.disclaimer || 'Analisis pendukung, bukan penilaian resmi.'} Dihitung dengan rumus dan aturan tetap
          dari kisi-kisi TKA SD, tanpa AI.
        </p>
      </div>

      {!hasAnalysis ? (
        <p className="rounded-xl border border-dashed bg-white px-6 py-14 text-center text-sm text-muted">
          Analisis keunggulan belum tersedia untuk rapor ini.
        </p>
      ) : (
        <>
          {profile || analysis.narrative ? (
            <section className="rounded-xl bg-primary/10 px-5 py-6 sm:px-7" aria-labelledby="profile-title">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">Profil terdekat</p>
              {profile ? (
                <h2 id="profile-title" className="mt-2 text-xl font-bold text-text sm:text-2xl">
                  {profile.code} · {profile.name}
                </h2>
              ) : null}
              {analysis.narrative ? (
                <p className="mt-3 leading-relaxed text-text italic">“{analysis.narrative}”</p>
              ) : null}
            </section>
          ) : null}

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
            <CompetencyTable analysis={analysis} />

            <div className="flex flex-col gap-6">
              <ScoreList
                title={analysis.strengths.some((item) => item.relative) ? 'Kekuatan relatif' : 'Keunggulan'}
                titleClass="text-success"
                items={analysis.strengths}
                empty="Belum ada kompetensi yang menonjol."
              />
              <ScoreList
                title="Perlu dilatih"
                titleClass="text-warning"
                items={analysis.weaknesses}
                empty="Tidak ada kompetensi yang perlu latihan khusus."
              />
              {suggestions.length > 0 ? (
                <section className="rounded-xl border bg-white p-5 sm:p-6">
                  <h2 className="text-lg font-semibold text-text">Saran latihan</h2>
                  <ul className="mt-3 flex list-disc flex-col gap-3 pl-5 text-sm leading-relaxed text-muted marker:text-muted">
                    {suggestions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        </>
      )}

      {analysis.rule_version != null ? (
        <p className="text-xs text-muted">
          Versi basis aturan: v{String(analysis.rule_version).replace(/^v/i, '')} · Rapor yang sudah terbit tidak
          berubah jika narasi atau ambang diperbarui.
        </p>
      ) : null}
    </div>
  )
}

function CompetencyTable({ analysis }: { analysis: ReportAnalysis }) {
  return (
    <section className="rounded-xl border bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-text">Skor per kompetensi</h2>
      <ul className="mt-4 flex flex-col gap-4 sm:gap-3">
        {analysis.competencies.map((competency) => (
          <CompetencyRow key={competency.competency_id} competency={competency} />
        ))}
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Kategori: {bandsText(analysis)}. Skor kompetensi = 100 × Σ(bobot × benar) / Σ bobot.
      </p>
    </section>
  )
}

/** Mobile: kode + nama di baris atas, batang + skor + kategori di bawah. sm+: satu baris. */
function CompetencyRow({ competency }: { competency: AnalysisCompetency }) {
  const style = competency.band_code ? BAND_STYLE[competency.band_code] : null
  const insufficient = competency.insufficient_data || competency.score == null
  const score = competency.score ?? 0
  const label = insufficient ? 'Belum cukup data' : (competency.band_label ?? style?.label ?? '—')

  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 text-sm sm:grid-cols-[2.25rem_minmax(0,14rem)_minmax(0,1fr)_2.5rem_8.5rem]">
      <span className="font-semibold text-muted">{competency.code}</span>
      <span className="text-text" title={competency.band_meaning ?? undefined}>
        {competency.name}
      </span>
      <div
        className="col-start-2 h-2 overflow-hidden rounded-full bg-canvas sm:col-start-auto"
        role="progressbar"
        aria-label={`Skor ${competency.name ?? competency.code ?? ''}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={insufficient ? undefined : score}
      >
        {insufficient ? null : (
          <div
            className={`h-full rounded-full ${style?.bar ?? 'bg-muted'}`}
            style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }}
          />
        )}
      </div>
      <div className="col-start-2 flex items-center justify-between gap-3 sm:contents">
        <span className="font-semibold text-text tabular-nums">{insufficient ? '—' : formatScore(score)}</span>
        <span>
          <Badge tone={insufficient ? 'neutral' : (style?.tone ?? 'neutral')}>{label}</Badge>
        </span>
      </div>
    </li>
  )
}

function ScoreList({
  title,
  titleClass,
  items,
  empty,
}: {
  title: string
  titleClass: string
  items: AnalysisCompetencyRef[]
  empty: string
}) {
  return (
    <section className="rounded-xl border bg-white p-5 sm:p-6">
      <h2 className={`text-lg font-semibold ${titleClass}`}>{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      ) : (
        <dl className="mt-3 flex flex-col gap-3 text-sm">
          {items.map((item) => (
            <div key={item.competency_id} className="flex items-center justify-between gap-4">
              <dt className="text-muted">
                {item.competency_name} ({item.competency_code})
              </dt>
              <dd className="font-semibold text-text tabular-nums">{formatScore(item.score)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
