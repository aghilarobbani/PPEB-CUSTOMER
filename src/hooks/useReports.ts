import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { api } from '../lib/api'
import type { ReportAnalysis, ReportListItem, ReportSummary, ReviewQuestion, ReviewSubject } from '../types/report'

/** WC-24: riwayat rapor, terbaru di atas (urutan dari backend). */
export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: async () => (await api.get<{ data: ReportListItem[] }>('/reports')).data.data,
  })
}

/** WC-20, WC-23: ringkasan satu rapor. 403 = rapor belum terbit (RB-09), 404 = bukan milik anak ini. */
export function useReportSummary(resultId: string | undefined) {
  return useQuery({
    queryKey: ['reports', resultId],
    queryFn: async () => (await api.get<{ data: ReportSummary }>(`/reports/${resultId}`)).data.data,
    enabled: resultId !== undefined,
    retry: (count, error) => count < 2 && !(axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)),
  })
}

/** WC-22: analisis keunggulan berbasis aturan (PRD 5.6). */
export function useReportAnalysis(resultId: string | undefined) {
  return useQuery({
    queryKey: ['reports', resultId, 'analysis'],
    queryFn: async () => (await api.get<{ data: ReportAnalysis }>(`/reports/${resultId}/analysis`)).data.data,
    enabled: resultId !== undefined,
    retry: (count, error) => count < 2 && !(axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)),
  })
}

const noRetryOnDenied = (count: number, error: unknown) =>
  count < 2 && !(axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0))

/** WC-21: grid nomor per mapel (benar/salah/kosong). */
export function useReportAnswers(resultId: string | undefined) {
  return useQuery({
    queryKey: ['reports', resultId, 'answers'],
    queryFn: async () => (await api.get<{ data: ReviewSubject[] }>(`/reports/${resultId}/answers`)).data.data,
    enabled: resultId !== undefined,
    retry: noRetryOnDenied,
  })
}

/** WC-21: satu nomor lengkap dengan kunci dan pembahasan. Data rapor tidak berubah, jadi disimpan lama. */
export function useReportAnswer(resultId: string | undefined, questionId: number | undefined) {
  return useQuery({
    queryKey: ['reports', resultId, 'answers', questionId],
    queryFn: async () =>
      (await api.get<{ data: ReviewQuestion }>(`/reports/${resultId}/answers/${questionId}`)).data.data,
    enabled: resultId !== undefined && questionId !== undefined,
    staleTime: 10 * 60_000,
    retry: noRetryOnDenied,
  })
}
