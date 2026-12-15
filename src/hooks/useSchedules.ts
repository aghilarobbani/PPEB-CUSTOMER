import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { CustomerScheduleCard, CustomerScheduleDetail } from '../types/schedule'

interface SchedulesResponse {
  data: CustomerScheduleCard[]
  meta: { server_now: string; profile_complete: boolean }
}

/** WC-06: jadwal try out (dan remedial yang berhak) untuk orang tua yang sudah login. */
export function useSchedules(type?: 'tryout' | 'remedial', options: { enabled?: boolean } = {}) {
  return useQuery({
    enabled: options.enabled ?? true,
    queryKey: ['schedules', type ?? 'all'],
    queryFn: async () => (await api.get<SchedulesResponse>('/schedules', { params: { type } })).data,
  })
}

/** WC-07: detail satu jadwal. */
export function useSchedule(id: string | undefined) {
  return useQuery({
    queryKey: ['schedules', 'detail', id],
    queryFn: async () =>
      (await api.get<{ data: CustomerScheduleDetail; meta: SchedulesResponse['meta'] }>(`/schedules/${id}`)).data,
    enabled: id !== undefined,
    retry: (count, error) => count < 1 && !(error && 'status' in error && error.status === 404),
  })
}

/**
 * WC-07: daftar sekali klik; gratis, langsung Terdaftar (RB-02). Kuota, profil lengkap, dan
 * pendaftaran ganda dicek backend secara atomik (RB-01, RB-03, RB-05).
 */
export function useRegisterSchedule(id: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => (await api.post<{ message: string }>(`/schedules/${id}/register`)).data,
    // Sukses atau gagal (mis. kuota baru saja penuh), muat ulang supaya sisa kuota dan tombol akurat.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['schedules'] })
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
    },
  })
}
