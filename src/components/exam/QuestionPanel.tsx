import type { LocalAnswer } from '../../hooks/useExam'
import type { ExamQuestion } from '../../types/exam'
import Button from '../ui/Button'
import { answerKind, countAnswers, type AnswerKind } from '../../lib/examAnswers'

// Panel nomor (WC-14): lompat ke nomor mana pun.

const KIND_CLASS: Record<AnswerKind, string> = {
  answered: 'border-primary bg-primary text-white',
  doubtful: 'border-warning bg-warning text-text',
  empty: 'bg-white text-text hover:bg-canvas',
}
const CURRENT_CLASS = 'border-2 border-primary bg-white text-primary'

const LEGEND: { label: string; className: string }[] = [
  { label: 'Dijawab', className: KIND_CLASS.answered },
  { label: 'Ragu-ragu', className: KIND_CLASS.doubtful },
  { label: 'Belum dijawab', className: KIND_CLASS.empty },
  { label: 'Sedang dibuka', className: CURRENT_CLASS },
]

const KIND_LABEL: Record<AnswerKind, string> = { answered: 'dijawab', doubtful: 'ragu-ragu', empty: 'belum dijawab' }

export default function QuestionPanel({
  questions,
  answers,
  currentIndex,
  subjectName,
  onJump,
  onSubmit,
  disabled,
}: {
  questions: ExamQuestion[]
  answers: Record<number, LocalAnswer>
  currentIndex: number
  subjectName: string
  onJump: (index: number) => void
  onSubmit: () => void
  disabled: boolean
}) {
  const counts = countAnswers(questions, answers)

  return (
    <section className="rounded-2xl border bg-white p-6" aria-label="Nomor soal">
      <h2 className="text-lg font-semibold text-text">Nomor soal</h2>
      <p className="mt-2 text-sm text-muted">
        Dijawab {counts.answered} · Ragu {counts.doubtful} · Belum {counts.empty}
      </p>

      <ol className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
        {questions.map((question, index) => {
          const kind = answerKind(answers[question.question_id])
          const current = index === currentIndex
          return (
            <li key={question.question_id}>
              <button
                type="button"
                onClick={() => onJump(index)}
                aria-current={current ? 'step' : undefined}
                aria-label={`Soal ${question.number}, ${KIND_LABEL[kind]}${current ? ', sedang dibuka' : ''}`}
                className={`flex aspect-square w-full max-w-12 items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  current ? CURRENT_CLASS : KIND_CLASS[kind]
                }`}
              >
                {question.number}
              </button>
            </li>
          )
        })}
      </ol>

      <ul className="mt-5 grid grid-cols-2 gap-3 text-xs text-muted lg:grid-cols-1">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-2.5">
            <span className={`size-6 shrink-0 rounded-md border ${item.className}`} aria-hidden="true" />
            {item.label}
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t pt-5">
        <Button className="w-full py-3 font-semibold" onClick={onSubmit} disabled={disabled}>
          Kumpulkan {subjectName}
        </Button>
      </div>
    </section>
  )
}
