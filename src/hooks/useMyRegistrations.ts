import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { MyRegistration, RegistrationDetail } from '../types/registration'

interface MyRegistrationsResponse {
  data: MyRegistration[]
  meta: { server_now: string }
}

/** WC-09: try out yang diikuti anak. Dimuat ulang tiap menit agar status dan tombol Mulai mengikuti server. */
export function useMyRegistrations() {
  return useQuery({
    queryKey: ['my-registrations'],
    queryFn: async () => (await api.get<MyRegistrationsResponse>('/my-registrations')).data,
    refetchInterval: 60_000,
  })
}

/**
 * WC-10 (tahap Nanti): batalkan pendaftaran; kursi kembali ke kuota.
 * CATATAN: endpoint ini BELUM ADA di backend. Usulan kontrak:
 *   POST /my-registrations/{id}/cancel → 200 { message }, status pendaftaran jadi 'cancelled';
 *   ditolak 422 jika pendaftaran sudah ditutup atau try out sudah dimulai.
 */
export function useCancelRegistration() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (registrationId: number) =>
      (await api.post<{ message: string }>(`/my-registrations/${registrationId}/cancel`)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
      void queryClient.invalidateQueries({ queryKey: ['schedules'] }) // sisa kuota
    },
  })
}

/** WC-13: detail satu pendaftaran untuk halaman instruksi. */
export function useRegistration(id: string | undefined) {
  return useQuery({
    queryKey: ['my-registrations', 'detail', id],
    queryFn: async () =>
      (await api.get<{ data: RegistrationDetail; meta: { server_now: string } }>(`/my-registrations/${id}`)).data,
    enabled: id !== undefined,
    refetchInterval: 30_000,
  })
}

/** WC-13: masuk ruang try out. Backend membuat attempt (atau mengembalikan yang sedang berjalan). */
export function useStartAttempt(registrationId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (clientInfo: Record<string, unknown>) =>
      (
        await api.post<{ data: { attempt: { id: number } } }>(`/registrations/${registrationId}/attempt`, {
          client_info: clientInfo,
        })
      ).data.data,
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ['my-registrations'] }),
  })
}
