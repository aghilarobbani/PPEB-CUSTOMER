import axios from 'axios'
import { queryClient } from './queryClient'
import { clearToken, getToken } from './token'

const baseURL = import.meta.env.VITE_API_URL

if (!baseURL) {
  throw new Error('VITE_API_URL belum diisi. Salin .env.example ke .env.local lalu isi alamat backend.')
}

// Satu instance axios bersama untuk seluruh Web Customer.
export const api = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
    // Melewati halaman peringatan ngrok (dev domain gratis).
    'ngrok-skip-browser-warning': 'true',
  },
})

api.interceptors.request.use((config) => {
  const token = getToken()
  // Header yang sudah diisi pemanggil (mis. token baru saat login) tidak ditimpa.
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token kedaluwarsa atau dicabut: hapus agar pengguna login ulang.
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearToken()
      queryClient.removeQueries({ queryKey: ['me'] })
    }
    return Promise.reject(error)
  },
)
