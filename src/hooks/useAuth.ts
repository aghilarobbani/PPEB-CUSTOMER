import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../lib/api'
import { clearToken, getToken, setToken, subscribeToken } from '../lib/token'
import type { Me, TokenPayload } from '../types/auth'

export const ME_QUERY_KEY = ['me'] as const

const fetchMe = async () => (await api.get<{ data: Me }>('/me')).data.data

/**
 * Setelah login: ambil /me dengan token baru LEBIH DULU, baru simpan token dan pindah halaman
 * dalam satu tick. Dengan begitu tidak ada render "token ada tapi /me belum dimuat" yang membuat
 * GuestOnly membongkar halaman login sebelum sempat mengarahkan ke tujuan.
 */
async function authenticate(payload: TokenPayload): Promise<{ token: string; me: Me }> {
  const me = (
    await api.get<{ data: Me }>('/me', { headers: { Authorization: `Bearer ${payload.token}` } })
  ).data.data
  return { token: payload.token, me }
}

/**
 * Status login orang tua. Dianggap login hanya jika token ada DAN GET /me berhasil,
 * jadi token kedaluwarsa atau dicabut (401 → token dihapus di lib/api) otomatis jadi tamu.
 * `isLoading` true hanya saat token ada dan /me belum selesai dimuat.
 */
export function useAuth() {
  const token = useSyncExternalStore(subscribeToken, getToken, () => null)
  const hasToken = token !== null
  const query = useQuery({
    // Token ikut di key: ganti akun (mis. dari tab lain) tidak memakai data /me akun sebelumnya.
    queryKey: [...ME_QUERY_KEY, token],
    queryFn: fetchMe,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60_000,
  })

  return {
    me: hasToken ? (query.data ?? null) : null,
    isLoggedIn: hasToken && query.data != null,
    isLoading: hasToken && query.isPending,
  }
}

export interface LoginInput {
  email: string
  password: string
}

function useSignIn() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return ({ token, me }: { token: string; me: Me }, redirectTo: string) => {
    queryClient.setQueryData([...ME_QUERY_KEY, token], me)
    setToken(token)
    navigate(redirectTo, { replace: true })
  }
}

/** WC-04: login dengan email dan password, lalu pindah ke `redirectTo`. */
export function useLogin(redirectTo: string) {
  const signIn = useSignIn()
  return useMutation({
    mutationFn: async (input: LoginInput) =>
      authenticate((await api.post<{ data: TokenPayload }>('/auth/login', input)).data.data),
    onSuccess: (result) => signIn(result, redirectTo),
  })
}

export interface RegisterInput {
  name: string
  email: string
  phone: string
  password: string
  data_consent: boolean
}

/** WC-01: registrasi orang tua. Tidak langsung masuk: email harus diverifikasi dulu (WC-02). */
export function useRegister() {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: async (input: RegisterInput) =>
      // Desain hanya punya satu kolom password; backend memakai aturan `confirmed`.
      (await api.post<{ data: { email: string } }>('/auth/register', { ...input, password_confirmation: input.password }))
        .data.data,
    onSuccess: ({ email }) =>
      navigate('/cek-email', { replace: true, state: { email, justSent: true } satisfies CheckEmailState }),
  })
}

/** State navigasi ke /cek-email. `justSent`: email baru saja dikirim, jadi kirim ulang menunggu jeda. */
export interface CheckEmailState {
  email: string
  justSent?: boolean
}

/**
 * WC-02: kirim ulang link verifikasi. Backend selalu menjawab sukses (tidak membocorkan apakah email
 * terdaftar) dan hanya mengirim satu email per 60 detik untuk email yang sama.
 */
export function useResendVerification() {
  return useMutation({
    mutationFn: async (email: string) => (await api.post<{ message: string }>('/auth/email/resend', { email })).data,
  })
}

export interface VerifyEmailParams {
  id: string
  hash: string
  expires: string
  signature: string
}

/**
 * WC-02: verifikasi dari link email. Memakai useQuery (bukan mutation) agar berjalan otomatis sekali
 * saat halaman dibuka; aman karena backend membalas sukses jika link yang sama dipanggil ulang.
 */
export function useVerifyEmail(params: VerifyEmailParams | null) {
  return useQuery({
    queryKey: ['verify-email', params],
    queryFn: async () => {
      const { id, hash, expires, signature } = params!
      return (
        await api.post<{ message: string }>(
          `/auth/email/verify/${encodeURIComponent(id)}/${encodeURIComponent(hash)}`,
          null,
          { params: { expires, signature } },
        )
      ).data
    },
    enabled: params !== null,
    retry: false,
    staleTime: Infinity,
    refetchOnReconnect: false,
  })
}

/**
 * WC-05: minta link atur ulang password. Backend selalu menjawab sukses (tidak membocorkan
 * apakah email terdaftar) dan hanya mengirim satu email per 60 detik untuk email yang sama.
 */
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) =>
      (await api.post<{ message: string }>('/auth/forgot-password', { email })).data,
  })
}

export interface ResetPasswordInput {
  token: string
  email: string
  password: string
  password_confirmation: string
}

/** WC-05: atur password baru dari link email. Backend mencabut semua sesi akun tersebut. */
export function useResetPassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: ResetPasswordInput) =>
      (await api.post<{ message: string }>('/auth/reset-password', input)).data,
    onSuccess: () => {
      // Sesi di perangkat ini ikut tidak berlaku lagi.
      clearToken()
      queryClient.clear()
    },
  })
}

export interface ChangePasswordInput {
  current_password: string
  password: string
  password_confirmation: string
}

/** Ubah password (menu Akun, PRD 8.1). Backend mencabut sesi di perangkat lain; sesi ini tetap. */
export function useChangePassword() {
  return useMutation({
    mutationFn: async (input: ChangePasswordInput) =>
      (await api.put<{ message: string }>('/auth/password', input)).data,
  })
}

/** WC-04: keluar lalu ke /masuk. Token lokal tetap dihapus walau permintaan ke server gagal. */
export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      // Pindah halaman di sini (bukan di komponen): halaman wajib login sudah dibongkar RequireAuth
      // begitu token dihapus, dan tanpa ini /masuk akan menyimpan halaman itu sebagai tujuan.
      navigate('/masuk', { replace: true })
      clearToken()
      queryClient.clear()
    },
  })
}
