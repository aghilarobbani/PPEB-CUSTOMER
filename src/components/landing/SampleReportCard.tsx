import { COMPETENCIES, bandOf } from '../../lib/competency'
import type { CompetencyCode } from '../../lib/competency'

// Ilustrasi rapor di hero beranda. Data statis dan diberi label "Contoh"; bukan data siswa.
// Skor kompetensi = contoh perhitungan PRD 5.6 e.
const SAMPLE = {
  title: 'Contoh rapor · Try Out TKA #2',
  total: 78,
  rank: 5,
  participants: 28,
  scores: { M1: 90, M2: 60, M3: 55, M4: 75, B1: 80, B2: 70, B3: 65 } satisfies Record<CompetencyCode, number>,
}

export default function SampleReportCard() {
  return (
    <figure
      className="w-full max-w-sm rounded-xl border bg-white p-5 shadow-xl shadow-text/5"
      aria-label="Contoh tampilan rapor"
    >
      <figcaption className="text-xs text-muted">{SAMPLE.title}</figcaption>

      <div className="mt-3 flex items-end gap-6 border-b pb-4">
        <div>
          <p className="text-4xl leading-none font-bold text-primary">{SAMPLE.total}</p>
          <p className="mt-1.5 text-xs text-muted">Skor total</p>
        </div>
        <div>
          <p className="text-xl leading-none font-semibold text-text">
            {SAMPLE.rank} / {SAMPLE.participants}
          </p>
          <p className="mt-1.5 text-xs text-muted">Peringkat</p>
        </div>
      </div>

      <ul className="mt-4 flex flex-col gap-3">
        {COMPETENCIES.map(({ code, name }) => {
          const score = SAMPLE.scores[code]
          return (
            <li key={code} className="grid grid-cols-[1.75rem_1fr_6rem_1.5rem] items-center gap-2 text-xs">
              <span className="text-muted">{code}</span>
              <span className="truncate text-text">{name}</span>
              <span className="h-1.5 overflow-hidden rounded-full bg-canvas">
                <span className={`block h-full rounded-full ${bandOf(score).barClass}`} style={{ width: `${score}%` }} />
              </span>
              <span className="text-right font-medium text-text">{score}</span>
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
