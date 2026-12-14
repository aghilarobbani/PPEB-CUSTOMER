import type { LocalAnswer } from '../../hooks/useExam'
import type { ExamQuestion } from '../../types/exam'
import RichText from './RichText'

// Satu soal per layar (WC-14): bacaan (jika ada), gambar, teks soal, dan opsi pilihan ganda (WC-15).

export default function QuestionView({
  question,
  total,
  subjectName,
  answer,
  disabled,
  onSelect,
}: {
  question: ExamQuestion
  total: number
  subjectName: string
  answer: LocalAnswer
  disabled: boolean
  onSelect: (optionId: number) => void
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-text">
          Soal {question.number} dari {total}
        </h2>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{subjectName}</span>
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

      <fieldset className="mt-5" disabled={disabled}>
        <legend className="sr-only">Pilihan jawaban soal {question.number}</legend>
        <div className="flex flex-col gap-3">
          {question.options.map((option) => {
            const selected = answer.selected === option.id
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-4 rounded-xl border px-4 py-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40 sm:px-5 ${
                  selected ? 'border-primary bg-primary/10' : 'bg-white hover:bg-canvas'
                } ${disabled ? 'cursor-not-allowed opacity-70' : ''}`}
              >
                <input
                  type="radio"
                  name={`question-${question.question_id}`}
                  value={option.id}
                  checked={selected}
                  onChange={() => onSelect(option.id)}
                  className="sr-only"
                />
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                    selected ? 'border-primary bg-primary text-white' : 'bg-white text-text'
                  }`}
                  aria-hidden="true"
                >
                  {option.label}
                </span>
                <span className="min-w-0 flex-1 text-text">
                  <span className="sr-only">{option.label}. </span>
                  <RichText text={option.body} />
                  {option.image_url ? (
                    <img src={option.image_url} alt="" className="mt-2 max-h-48 rounded-lg object-contain" />
                  ) : null}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
