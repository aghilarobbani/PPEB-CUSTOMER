import type { LocalAnswer } from '../hooks/useExam'
import type { ExamQuestion } from '../types/exam'

// Rekap jawaban satu mapel (WC-14, WC-18). Kategori saling lepas: ragu-ragu > dijawab > belum.

export type AnswerKind = 'answered' | 'doubtful' | 'empty'

export function answerKind(answer: LocalAnswer | undefined): AnswerKind {
  if (answer?.doubtful) return 'doubtful'
  return answer?.selected != null ? 'answered' : 'empty'
}

export function countAnswers(questions: ExamQuestion[], answers: Record<number, LocalAnswer>) {
  const counts = { answered: 0, doubtful: 0, empty: 0 }
  const emptyNumbers: number[] = []
  for (const question of questions) {
    const kind = answerKind(answers[question.question_id])
    counts[kind] += 1
    if (kind === 'empty') emptyNumbers.push(question.number)
  }
  return { ...counts, emptyNumbers }
}
