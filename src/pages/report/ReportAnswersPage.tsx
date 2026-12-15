import { useRef } from 'react'
import { useParams, useSearchParams } from 'react-router'
import RichText from '../../components/exam/RichText'
import Badge from '../../components/ui/Badge'
import type { BadgeTone } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useReportAnswer, useReportAnswers } from '../../hooks/useReports'
import { getErrorMessage } from '../../lib/apiError'
import type { ReviewQuestion, ReviewState, ReviewSubject } from '../../types/report'
import { useReportContext } from './reportContext'

// Rapor · Detail per nomor (WC-21): grid nomor hijau (benar), merah (salah), abu-abu (kosong);
// klik nomor untuk melihat jawaban anak, kunci, dan pembahasan. Mapel dan nomor disimpan di URL
// (?mapel=…&nomor=…) agar bisa dibagikan dan tombol Kembali browser bekerja.

const CELL: Record<ReviewState, string> = {
  benar: 'border-success bg-success text-white',
  salah: 'border-danger bg-danger text-white',
  kosong: 'border-canvas bg-canvas text-muted',
}
const STATE: Record<ReviewState, { label: string; tone: BadgeTone }> = {
  benar: { label: 'Benar', tone: 'success' },
  salah: { label: 'Salah', tone: 'warning' },
  kosong: { label: 'Kosong', tone: 'neutral' },
}

function countStates(subject: ReviewSubject) {
  const counts: Record<ReviewState, number> = { benar: 0, salah: 0, kosong: 0 }
  for (const question of subject.questions) counts[question.state] += 1
  return counts
}

export default function ReportAnswersPage() {
  const { resultId } = useParams()
  const { childName } = useReportContext()
  const query = useReportAnswers(resultId)
  const [params, setParams] = useSearchParams()
  const detailRef = useRef<HTMLElement>(null)

  if (query.isPending) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]" aria-busy="true" aria-label="Memuat jawaban">
        <div className="h-80 animate-pulse rounded-xl border bg-white" />
        <div className="h-96 animate-pulse rounded-xl border bg-white" />
      </div>
    )
  }
  if (query.isError) {
    return (
      <div role="alert" className="rounded-xl border bg-white p-6">
        <p className="text-sm text-danger">{getErrorMessage(query.error, 'Detail jawaban gagal dimuat.')}</p>
        <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
          Coba lagi
        </Button>
      </div>
    )
  }

  const subjects = query.data
  if (subjects.length === 0) {
    return (
      <p className="rounded-xl border border-dashed bg-white px-6 py-14 text-center text-sm text-muted">
        Belum ada detail jawaban untuk rapor ini.
      </p>
    )
  }

  const subject = subjects.find((item) => item.subject_id === Number(params.get('mapel'))) ?? subjects[0]
  const questions = subject.questions
  const index = Math.max(
    questions.findIndex((item) => item.number === Number(params.get('nomor'))),
    0,
  )
  const current = questions[index]
  const counts = countStates(subject)

  const select = (subjectId: number, number: number, scroll = false) => {
    setParams({ mapel: String(subjectId), nomor: String(number) }, { replace: true, preventScrollReset: true })
    // Di layar sempit panel nomor ada di atas soal: bawa soal ke layar setelah nomor diklik.
    if (scroll && window.matchMedia('(max-width: 1023px)').matches) {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Mata pelajaran">
        {subjects.map((item) => {
          const active = item.subject_id === subject.subject_id
          const c = countStates(item)
          return (
            <button
              key={item.subject_id}
              type="button"
              aria-pressed={active}
              onClick={() => select(item.subject_id, item.questions[0]?.number ?? 1)}
              className={`inline-flex min-h-10 cursor-pointer items-baseline gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                active ? 'border-primary bg-primary text-white' : 'bg-white text-text hover:bg-canvas'
              }`}
            >
              <span className="font-semibold">{item.name ?? 'Mata pelajaran'}</span>
              <span className={`text-xs ${active ? 'text-white/80' : 'text-muted'}`}>
                <span className="sr-only">benar, salah, kosong: </span>
                {c.benar} · {c.salah} · {c.kosong}
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="rounded-xl border bg-white p-5 sm:p-6 lg:sticky lg:top-24" aria-labelledby="grid-title">
          <h2 id="grid-title" className="text-lg font-semibold text-text">
            Nomor soal
          </h2>
          <p className="mt-2 text-sm text-muted">Klik nomor untuk melihat jawaban dan pembahasan.</p>
          <ol className="mt-4 grid grid-cols-7 gap-2">
            {questions.map((item, itemIndex) => {
              const active = itemIndex === index
              return (
                <li key={item.question_id}>
                  <button
                    type="button"
                    onClick={() => select(subject.subject_id, item.number, true)}
                    aria-current={active ? 'true' : undefined}
                    aria-label={`Nomor ${item.number}, ${STATE[item.state].label.toLowerCase()}`}
                    className={`flex aspect-square w-full cursor-pointer items-center justify-center rounded-lg border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      CELL[item.state]
                    } ${active ? 'ring-2 ring-primary ring-offset-2' : 'hover:opacity-90'}`}
                  >
                    {item.number}
                  </button>
                </li>
              )
            })}
          </ol>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            <Legend className={CELL.benar} label={`Benar ${counts.benar}`} />
            <Legend className={CELL.salah} label={`Salah ${counts.salah}`} />
            <Legend className={CELL.kosong} label={`Kosong ${counts.kosong}`} />
          </ul>
        </section>

        <section ref={detailRef} className="scroll-mt-24 rounded-xl border bg-white p-5 sm:p-8" aria-live="polite">
          {current ? (
            <QuestionReview
              resultId={resultId}
              questionId={current.question_id}
              number={current.number}
              childName={childName}
            />
          ) : null}
          <div className="mt-6 flex items-center justify-between gap-3">
            {index > 0 ? (
              <Button variant="secondary" onClick={() => select(subject.subject_id, questions[index - 1].number)}>
                ← Nomor {questions[index - 1].number}
              </Button>
            ) : (
              <span />
            )}
            {index < questions.length - 1 ? (
              <Button variant="secondary" onClick={() => select(subject.subject_id, questions[index + 1].number)}>
                Nomor {questions[index + 1].number} →
              </Button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-6 rounded-md border ${className}`} aria-hidden="true" />
      {label}
    </li>
  )
}

function QuestionReview({
  resultId,
  questionId,
  number,
  childName,
}: {
  resultId: string | undefined
  questionId: number
  number: number
  childName: string
}) {
  const query = useReportAnswer(resultId, questionId)

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label={`Memuat soal nomor ${number}`}>
        <div className="h-7 w-48 animate-pulse rounded bg-canvas" />
        <div className="h-32 animate-pulse rounded-xl bg-canvas" />
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="h-14 animate-pulse rounded-xl bg-canvas" />
        ))}
      </div>
    )
  }
  if (query.isError) {
    return (
      <div role="alert">
        <p className="text-sm text-danger">{getErrorMessage(query.error, 'Soal gagal dimuat.')}</p>
        <Button variant="secondary" className="mt-4" onClick={() => void query.refetch()}>
          Coba lagi
        </Button>
      </div>
    )
  }

  return <ReviewBody question={query.data} childName={childName} />
}

function ReviewBody({ question, childName }: { question: ReviewQuestion; childName: string }) {
  const state = STATE[question.state]

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-1 text-xl font-semibold text-text">Soal nomor {question.number}</h2>
        <Badge tone={state.tone}>{state.label}</Badge>
        {question.competency ? (
          <Badge>
            {question.competency.code} · {question.competency.name}
          </Badge>
        ) : null}
      </div>

      {question.passage ? (
        <section className="mt-5 rounded-xl bg-canvas px-5 py-4" aria-label="Bacaan">
          <p className="text-xs font-semibold text-muted">{question.passage.title || 'Bacaan'}</p>
          {question.passage.image_url ? (
            <img src={question.passage.image_url} alt="" className="mt-3 max-h-80 rounded-lg object-contain" />
          ) : null}
          <RichText text={question.passage.body} className="mt-2 text-sm leading-relaxed text-text sm:text-base" />
        </section>
      ) : null}

      {question.stem_image_url ? (
        <div className="mt-5 flex justify-center rounded-xl bg-canvas p-4">
          <img
            src={question.stem_image_url}
            alt={`Gambar soal nomor ${question.number}`}
            className="max-h-96 w-auto max-w-full rounded-lg object-contain"
          />
        </div>
      ) : null}

      <RichText text={question.stem} className="mt-5 text-base leading-relaxed text-text sm:text-lg" />

      <ul className="mt-5 flex flex-col gap-3">
        {question.options.map((option) => {
          const wrongPick = option.is_selected && !option.is_correct
          const tags = [option.is_correct ? 'Kunci jawaban' : null, option.is_selected ? `Jawaban ${childName}` : null]
            .filter(Boolean)
            .join(' · ')
          const box = option.is_correct
            ? 'border-success bg-success/10'
            : wrongPick
              ? 'border-danger bg-danger/10'
              : 'bg-white'
          const circle = option.is_correct
            ? 'border-success bg-success text-white'
            : wrongPick
              ? 'border-danger bg-danger text-white'
              : 'bg-white text-text'
          return (
            <li key={option.id} className={`flex items-center gap-4 rounded-xl border px-4 py-4 sm:px-5 ${box}`}>
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${circle}`}
                aria-hidden="true"
              >
                {option.label}
              </span>
              <div className="min-w-0 flex-1 text-text">
                <span className="sr-only">{option.label}. </span>
                <RichText text={option.body} />
                {option.image_url ? (
                  <img src={option.image_url} alt="" className="mt-2 max-h-48 rounded-lg object-contain" />
                ) : null}
                {tags ? (
                  <p
                    className={`mt-1 text-xs font-semibold sm:hidden ${option.is_correct ? 'text-success' : 'text-danger'}`}
                  >
                    {tags}
                  </p>
                ) : null}
              </div>
              {tags ? (
                <span
                  className={`hidden shrink-0 text-xs font-semibold sm:block ${option.is_correct ? 'text-success' : 'text-danger'}`}
                >
                  {tags}
                </span>
              ) : null}
            </li>
          )
        })}
      </ul>

      {question.state === 'kosong' ? (
        <p className="mt-4 text-sm text-muted">{childName} tidak menjawab soal ini.</p>
      ) : null}

      {question.explanation ? (
        <section className="mt-6 rounded-xl bg-canvas px-5 py-4">
          <h3 className="font-semibold text-text">Pembahasan</h3>
          <RichText text={question.explanation} className="mt-2 text-sm leading-relaxed text-text sm:text-base" />
        </section>
      ) : null}
    </div>
  )
}
