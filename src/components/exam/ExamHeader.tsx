import type { ReactNode } from 'react'
import type { SaveStatus } from '../../hooks/useExam'
import { formatClock } from '../../lib/datetime'
import type { ExamSection } from '../../types/exam'

// Header Ruang Try Out (layar penuh, tanpa menu, PRD 8.1): identitas, tab mapel, status simpan, timer.

export function ExamIdentity({ scheduleName, studentLine }: { scheduleName: string; studentLine: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-semibold text-text">{scheduleName}</p>
      {studentLine ? <p className="truncate text-xs text-muted">{studentLine}</p> : null}
    </div>
  )
}

export function ExamHeaderBar({ children }: { children: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-white">
      <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-8">
        {children}
      </div>
    </header>
  )
}

/** Tab mapel hanya penanda urutan: mapel dikerjakan berurutan dan yang terkumpul tidak bisa dibuka lagi. */
function SectionTabs({ sections, activeSubjectId }: { sections: ExamSection[]; activeSubjectId: number | null }) {
  return (
    <ol className="order-3 flex w-full flex-wrap justify-center gap-2 lg:order-none lg:w-auto" aria-label="Mata pelajaran">
      {sections.map((section) => {
        const active = section.subject_id === activeSubjectId
        const meta = section.state === 'submitted' ? 'Terkumpul' : `${section.question_count} soal`
        return (
          <li
            key={section.subject_id}
            aria-current={active ? 'step' : undefined}
            className={`flex items-baseline gap-2 rounded-full border px-4 py-1.5 text-sm ${
              active ? 'border-primary bg-primary text-white' : 'bg-white text-text'
            }`}
          >
            <span className="font-semibold">{section.subject_name}</span>
            <span className={`text-xs ${active ? 'text-white/80' : 'text-muted'}`}>{meta}</span>
          </li>
        )
      })}
    </ol>
  )
}

const SAVE_TEXT: Record<SaveStatus, { text: string; className: string }> = {
  saved: { text: '✓ Tersimpan otomatis', className: 'text-success' },
  saving: { text: 'Menyimpan…', className: 'text-muted' },
  offline: { text: 'Belum tersimpan', className: 'text-danger' },
}

const LOW_TIME_MS = 5 * 60_000

export default function ExamHeader({
  scheduleName,
  studentLine,
  sections,
  activeSubjectId,
  saveStatus,
  remainingMs,
}: {
  scheduleName: string
  studentLine: string
  sections: ExamSection[]
  activeSubjectId: number | null
  saveStatus: SaveStatus
  remainingMs: number | null
}) {
  const active = sections.find((section) => section.subject_id === activeSubjectId)
  const low = remainingMs !== null && remainingMs <= LOW_TIME_MS

  return (
    <ExamHeaderBar>
      <ExamIdentity scheduleName={scheduleName} studentLine={studentLine} />
      <SectionTabs sections={sections} activeSubjectId={activeSubjectId} />
      <div className="flex items-center gap-4">
        <p className={`hidden text-sm font-medium sm:block ${SAVE_TEXT[saveStatus].className}`} aria-live="polite">
          {SAVE_TEXT[saveStatus].text}
        </p>
        {active && remainingMs !== null ? (
          <div
            className={`rounded-xl px-4 py-2 ${low ? 'bg-danger/10' : 'bg-warning/15'}`}
            role="timer"
            aria-label={`Sisa waktu ${active.subject_name}`}
          >
            <p className="text-xs text-muted">Sisa waktu {active.subject_name}</p>
            <p className={`text-2xl leading-tight font-bold tabular-nums ${low ? 'text-danger' : 'text-text'}`}>
              {formatClock(remainingMs).replace(/^00:/, '')}
            </p>
          </div>
        ) : null}
      </div>
    </ExamHeaderBar>
  )
}
