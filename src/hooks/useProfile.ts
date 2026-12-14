import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Profile, ProfileInput } from '../types/auth'
import { ME_QUERY_KEY } from './useAuth'

export const PROFILE_QUERY_KEY = ['profile'] as const

/** WC-03: data orang tua dan anak. */
export function useProfile() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async () => (await api.get<{ data: Profile }>('/profile')).data.data,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: ProfileInput) => (await api.put<{ data: Profile }>('/profile', input)).data.data,
    onSuccess: (profile) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, profile)
      // Nama di header dan status lengkap (tombol Daftar, RB-05) ikut berubah.
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: ['schedules'] })
    },
  })
}
