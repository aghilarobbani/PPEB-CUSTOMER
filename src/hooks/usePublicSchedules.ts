import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ScheduleCardBase } from '../types/schedule'

/**
 * Jadwal try out terdekat untuk beranda tamu.
 *
 * CATATAN: endpoint ini BELUM ADA di backend (GET /schedules butuh login). Usulan kontrak:
 *   GET /public/schedules?limit=3 → { data: ScheduleCardBase[] }
 *   hanya try out (bukan remedial), status ≠ hidden, ends_at > now, urut starts_at.
 * Selama belum tersedia, permintaan gagal dan beranda menampilkan keadaan kosong.
 */
export function usePublicSchedules(limit = 3, options: { enabled?: boolean } = {}) {
  return useQuery({
    enabled: options.enabled ?? true,
    queryKey: ['public-schedules', limit],
    queryFn: async () =>
      (await api.get<{ data: ScheduleCardBase[] }>('/public/schedules', { params: { limit } })).data.data,
    retry: false,
    staleTime: 60_000,
  })
}
