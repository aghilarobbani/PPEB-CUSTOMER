import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import type { ExamQuestion, ExamState, SubmitSectionResult } from '../types/exam'

// Ruang Try Out (WC-13 s.d. WC-19). Semua waktu dan status dari server; frontend hanya menampilkan.

export const examKey = (attemptId: string | undefined) => ['attempt', attemptId] as const

/** Status lengkap ujian: mapel aktif, timer, soal mapel aktif, jawaban tersimpan. */
export function useExamState(attemptId: string | undefined) {
  return useQuery({
    queryKey: examKey(attemptId),
    queryFn: async () => (await api.get<{ data: ExamState }>(`/attempts/${attemptId}`)).data.data,
    enabled: attemptId !== undefined,
    staleTime: 0,
    retry: (count, error) => count < 2 && !(axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)),
  })
}

/** Mulai mapel berikutnya (timer server berjalan sejak dipanggil, WC-16). Idempoten di backend. */
export function useStartSection(attemptId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (subjectId: number) =>
      (await api.post<{ data: ExamState }>(`/attempts/${attemptId}/sections/${subjectId}/start`)).data.data,
    onSuccess: (state) => queryClient.setQueryData(examKey(attemptId), state),
  })
}

/** Kumpulkan satu mapel (WC-18). Setelahnya status dimuat ulang: mapel berikutnya atau layar Selesai. */
export function useSubmitSection(attemptId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (subjectId: number) =>
      (await api.post<{ data: SubmitSectionResult }>(`/attempts/${attemptId}/sections/${subjectId}/submit`)).data.data,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: examKey(attemptId) })
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
    },
  })
}

// ---------------------------------------------------------------------------------------------
// Simpan otomatis (WC-17)
// ---------------------------------------------------------------------------------------------

export interface LocalAnswer {
  selected: number | null
  doubtful: boolean
}

export type SaveStatus = 'saved' | 'saving' | 'offline'

const RETRY_MS = 5_000

/**
 * Jawaban disimpan per soal, langsung terlihat di layar (optimistis), lalu dikirim ke server.
 * Jika koneksi putus, jawaban terakhir per soal diantrikan dan dikirim ulang otomatis begitu tersambung.
 * `onClosed` dipanggil jika server menolak karena mapel sudah habis waktunya/terkumpul (422).
 */
export function useAnswerSaver(attemptId: number, questions: ExamQuestion[], onClosed: () => void) {
  const [answers, setAnswers] = useState<Record<number, LocalAnswer>>(() =>
    Object.fromEntries(
      questions.map((q) => [q.question_id, { selected: q.selected_option_id, doubtful: q.is_doubtful }]),
    ),
  )
  // Salinan sinkron dari `answers` agar perubahan beruntun (klik cepat) tidak memakai state lama.
  const answersRef = useRef(answers)
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [online, setOnline] = useState(() => navigator.onLine)

  // Antrean: soal → jawaban terbaru yang belum dikonfirmasi server.
  const pending = useRef(new Map<number, LocalAnswer>())
  const flushing = useRef<Promise<boolean> | null>(null)
  const retryTimer = useRef<number | undefined>(undefined)
  const onClosedRef = useRef(onClosed)
  useEffect(() => {
    onClosedRef.current = onClosed
  }, [onClosed])

  // Dipakai timer coba-ulang agar callback tidak merujuk dirinya sendiri.
  const flushRef = useRef<() => Promise<boolean>>(() => Promise.resolve(true))

  const flush = useCallback((): Promise<boolean> => {
    if (flushing.current) return flushing.current
    window.clearTimeout(retryTimer.current)

    const run = async (): Promise<boolean> => {
      while (pending.current.size > 0) {
        const [questionId, answer] = pending.current.entries().next().value as [number, LocalAnswer]
        setStatus('saving')
        try {
          await api.put(`/attempts/${attemptId}/answers/${questionId}`, {
            selected_option_id: answer.selected,
            is_doubtful: answer.doubtful,
          })
          // Hapus hanya jika tidak ada perubahan baru untuk soal ini selama permintaan berjalan.
          if (pending.current.get(questionId) === answer) pending.current.delete(questionId)
          setOnline(true)
        } catch (error) {
          const response = axios.isAxiosError(error) ? error.response : undefined
          if (response && response.status === 422) {
            // Mapel sudah habis waktunya / terkumpul: jawaban tidak bisa lagi disimpan.
            pending.current.clear()
            setStatus('saved')
            onClosedRef.current()
            return false
          }
          // Tanpa respons (offline/timeout) atau error server: coba lagi nanti.
          if (!response) setOnline(false)
          setStatus('offline')
          retryTimer.current = window.setTimeout(() => void flushRef.current(), RETRY_MS)
          return false
        }
      }
      setStatus('saved')
      return true
    }

    flushing.current = run().finally(() => {
      flushing.current = null
    })
    return flushing.current
  }, [attemptId])

  useEffect(() => {
    flushRef.current = flush
  }, [flush])

  useEffect(() => {
    const goOnline = () => {
      setOnline(true)
      void flush()
    }
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      window.clearTimeout(retryTimer.current)
    }
  }, [flush])

  // Peringatkan sebelum menutup tab jika masih ada jawaban yang belum tersimpan.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (pending.current.size > 0) event.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  const update = useCallback(
    (questionId: number, change: Partial<LocalAnswer>) => {
      const next = { ...answersRef.current[questionId], ...change }
      answersRef.current = { ...answersRef.current, [questionId]: next }
      pending.current.set(questionId, next)
      setAnswers(answersRef.current)
      void flush()
    },
    [flush],
  )

  /** Pastikan semua jawaban sudah sampai server (dipakai sebelum Kumpulkan). */
  const flushAll = useCallback(async () => (pending.current.size === 0 ? true : flush()), [flush])

  return { answers, update, status, online, flushAll }
}
