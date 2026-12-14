import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import ConnectionBanner from '../../components/exam/ConnectionBanner'
import { SubmitSectionDialog, TimeUpDialog } from '../../components/exam/ExamDialogs'
import ExamHeader, { ExamHeaderBar, ExamIdentity } from '../../components/exam/ExamHeader'
import FinishedScreen from '../../components/exam/FinishedScreen'
import QuestionPanel from '../../components/exam/QuestionPanel'
import QuestionView from '../../components/exam/QuestionView'
import Button from '../../components/ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { useAnswerSaver, useExamState, useStartSection, useSubmitSection } from '../../hooks/useExam'
import { useServerClock } from '../../hooks/useServerClock'
import { getErrorMessage } from '../../lib/apiError'
import { countAnswers } from '../../lib/examAnswers'
import type { ExamSection, ExamState } from '../../types/exam'

// Ruang Try Out (WC-13 s.d. WC-19, PRD 8.1): layar penuh tanpa menu. Mapel dikerjakan berurutan; timer,
// batas waktu, dan penilaian sepenuhnya di server. Ditujukan untuk laptop/komputer (NF-07).

export default function ExamPage() {
  const { attemptId } = useParams()
  const query = useExamState(attemptId)

  if (query.isPending) return <FullScreenMessage title="Memuat try out…" />
  if (query.isError) {
    return (
      <FullScreenMessage
        title="Try out tidak bisa dibuka"
        description={getErrorMessage(query.error)}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={() => void query.refetch()}>
              Coba lagi
            </Button>
            <Link
              to="/jadwal-saya"
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary/90"
            >
              Ke Jadwal Saya
            </Link>
          </div>
        }
      />
    )
  }

  return <ExamRoom state={query.data} receivedAt={query.dataUpdatedAt} refetch={query.refetch} />
}

function ExamRoom({
  state,
  receivedAt,
  refetch,
}: {
  state: ExamState
  receivedAt: number
  refetch: () => Promise<unknown>
}) {
  const attemptId = String(state.attempt.id)
  const { me } = useAuth()
  const student = me?.student
  const studentLine = [student?.full_name, student?.grade ? `Kelas ${student.grade}` : null].filter(Boolean).join(' · ')

  const now = useServerClock(state.server_now, receivedAt, 1000)
  const startSection = useStartSection(attemptId)

  const sections = [...state.sections].sort((a, b) => a.sort_order - b.sort_order)
  const active = sections.find((section) => section.subject_id === state.active_subject_id) ?? null
  const remainingMs = active?.deadline_at ? Date.parse(active.deadline_at) - now : null
  const finished = state.attempt.status !== 'in_progress'

  // Modal "Waktu habis": mapel aktif yang timer-nya lewat, atau mapel yang baru saja dikumpulkan otomatis
  // oleh server. Mapel yang sudah otomatis terkumpul sebelum halaman dibuka tidak diumumkan lagi.
  const [announced, setAnnounced] = useState(
    () => new Set(state.sections.filter((section) => section.auto_submitted).map((section) => section.subject_id)),
  )
  const timeUpSection: ExamSection | null =
    active && remainingMs !== null && remainingMs <= 0
      ? active
      : (sections.find((section) => section.auto_submitted && !announced.has(section.subject_id)) ?? null)
  const [continuing, setContinuing] = useState(false)

  const continueAfterTimeUp = async () => {
    if (!timeUpSection) return
    setContinuing(true)
    try {
      await refetch() // server mengumpulkan mapel yang lewat waktu saat status dimuat (expireSections)
    } finally {
      setAnnounced((prev) => new Set(prev).add(timeUpSection.subject_id))
      setContinuing(false)
    }
  }

  // Mulai mapel berikutnya otomatis (setelah mapel sebelumnya terkumpul), kecuali modal waktu habis
  // masih terbuka agar timer mapel berikutnya tidak berjalan selagi anak membaca pesan.
  const nextSubjectId = state.next_subject_id
  // Jika gagal, tidak diulang otomatis: anak menekan "Coba lagi".
  const shouldStart =
    !finished && !active && nextSubjectId !== null && !timeUpSection && !startSection.isPending && !startSection.isError
  const { mutate: startMutate } = startSection
  useEffect(() => {
    if (shouldStart && nextSubjectId !== null) startMutate(nextSubjectId)
  }, [shouldStart, nextSubjectId, startMutate])

  const timeUpDialog = (
    <TimeUpDialog
      open={timeUpSection !== null}
      subjectName={timeUpSection?.subject_name ?? ''}
      isPending={continuing}
      onContinue={() => void continueAfterTimeUp()}
    />
  )

  if (finished) {
    return (
      <>
        <FinishedScreen
          scheduleName={state.schedule.name}
          studentLine={studentLine}
          studentName={student?.nickname || student?.full_name?.split(' ')[0] || null}
          finishedAt={state.attempt.finished_at}
          resultsOpenAt={state.schedule.results_open_at}
        />
        {timeUpDialog}
      </>
    )
  }

  if (!active) {
    return (
      <div className="min-h-screen bg-canvas">
        <ExamHeader
          scheduleName={state.schedule.name}
          studentLine={studentLine}
          sections={sections}
          activeSubjectId={null}
          saveStatus="saved"
          remainingMs={null}
        />
        <StartingSection
          subjectName={sections.find((section) => section.subject_id === nextSubjectId)?.subject_name ?? null}
          error={startSection.isError ? getErrorMessage(startSection.error) : null}
          onRetry={() => nextSubjectId !== null && startMutate(nextSubjectId)}
        />
        {timeUpDialog}
      </div>
    )
  }

  return (
    <>
      <ExamSession
        key={active.subject_id}
        state={state}
        sections={sections}
        active={active}
        studentLine={studentLine}
        remainingMs={remainingMs}
        timeUp={timeUpSection !== null}
        onClosed={() => void refetch()}
      />
      {timeUpDialog}
    </>
  )
}

function ExamSession({
  state,
  sections,
  active,
  studentLine,
  remainingMs,
  timeUp,
  onClosed,
}: {
  state: ExamState
  sections: ExamSection[]
  active: ExamSection
  studentLine: string
  remainingMs: number | null
  timeUp: boolean
  onClosed: () => void
}) {
  const attemptId = state.attempt.id
  const questions = state.questions
  const saver = useAnswerSaver(attemptId, questions, onClosed)
  const submit = useSubmitSection(String(attemptId))
  const [index, setIndex] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [flushing, setFlushing] = useState(false)

  const question = questions[index]
  const answer = question ? (saver.answers[question.question_id] ?? { selected: null, doubtful: false }) : null
  const counts = countAnswers(questions, saver.answers)
  const nextSection = sections.find((section) => section.sort_order > active.sort_order && section.state !== 'submitted')
  const locked = timeUp || submit.isPending

  const goTo = useCallback(
    (next: number) => {
      setIndex(Math.min(Math.max(next, 0), questions.length - 1))
      window.scrollTo({ top: 0 })
    },
    [questions.length],
  )

  const openConfirm = () => {
    setSubmitError(null)
    submit.reset()
    setConfirmOpen(true)
  }

  const confirmSubmit = async () => {
    setSubmitError(null)
    setFlushing(true)
    const saved = await saver.flushAll()
    setFlushing(false)
    if (!saved) {
      setSubmitError('Masih ada jawaban yang belum tersimpan. Periksa koneksi internet, lalu coba lagi.')
      return
    }
    submit.mutate(active.subject_id, {
      onError: (error) => setSubmitError(getErrorMessage(error)),
    })
  }

  const offline = saver.status === 'offline' || !saver.online

  return (
    <div className="min-h-screen bg-canvas">
      <ExamHeader
        scheduleName={state.schedule.name}
        studentLine={studentLine}
        sections={sections}
        activeSubjectId={active.subject_id}
        saveStatus={saver.status}
        remainingMs={remainingMs}
      />
      {offline ? <ConnectionBanner /> : null}

      <main className="mx-auto max-w-[100rem] px-4 py-6 sm:px-8 sm:py-8">
        <p className="mb-4 rounded-xl bg-warning/15 px-4 py-3 text-sm text-text lg:hidden">
          Ruang Try Out paling nyaman dikerjakan di laptop atau komputer.
        </p>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <section className="rounded-2xl border bg-white p-5 sm:p-8">
            {question && answer ? (
              <>
                <QuestionView
                  key={question.question_id}
                  question={question}
                  total={questions.length}
                  subjectName={active.subject_name}
                  answer={answer}
                  disabled={locked}
                  onSelect={(optionId) => saver.update(question.question_id, { selected: optionId })}
                />

                <div className="mt-8 grid grid-cols-2 gap-3 border-t pt-6 sm:flex sm:items-center sm:justify-between">
                  <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0}>
                    ← Sebelumnya
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => saver.update(question.question_id, { doubtful: !answer.doubtful })}
                    disabled={locked}
                    aria-pressed={answer.doubtful}
                    className={`order-last col-span-2 sm:order-none ${
                      answer.doubtful ? 'border-warning bg-warning text-text hover:bg-warning/90' : ''
                    }`}
                  >
                    {answer.doubtful ? 'Ragu-ragu (ditandai)' : 'Tandai ragu-ragu'}
                  </Button>
                  <Button onClick={() => goTo(index + 1)} disabled={index === questions.length - 1}>
                    Berikutnya →
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-muted">Soal mapel ini belum tersedia.</p>
            )}
          </section>

          <aside className="lg:sticky lg:top-28">
            <QuestionPanel
              questions={questions}
              answers={saver.answers}
              currentIndex={index}
              subjectName={active.subject_name}
              onJump={goTo}
              onSubmit={openConfirm}
              disabled={locked}
            />
          </aside>
        </div>
      </main>

      <SubmitSectionDialog
        open={confirmOpen && !timeUp}
        subjectName={active.subject_name}
        nextSubjectName={nextSection?.subject_name ?? null}
        answered={counts.answered}
        doubtful={counts.doubtful}
        emptyNumbers={counts.emptyNumbers}
        isPending={flushing || submit.isPending}
        error={submitError}
        onConfirm={() => void confirmSubmit()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}

function StartingSection({
  subjectName,
  error,
  onRetry,
}: {
  subjectName: string | null
  error: string | null
  onRetry: () => void
}) {
  return (
    <main className="px-4 py-16 text-center">
      {error ? (
        <>
          <p className="font-semibold text-text">Gagal memulai {subjectName ?? 'mapel berikutnya'}</p>
          <p className="mt-2 text-sm text-danger">{error}</p>
          <Button className="mt-6" onClick={onRetry}>
            Coba lagi
          </Button>
        </>
      ) : (
        <p className="text-muted">Menyiapkan {subjectName ?? 'mapel berikutnya'}…</p>
      )}
    </main>
  )
}

function FullScreenMessage({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="min-h-screen bg-canvas">
      <ExamHeaderBar>
        <ExamIdentity scheduleName="Ruang Try Out" studentLine="" />
      </ExamHeaderBar>
      <main className="px-4 py-16 text-center">
        <p className="font-semibold text-text">{title}</p>
        {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
        {action ? <div className="mt-6">{action}</div> : null}
      </main>
    </div>
  )
}
