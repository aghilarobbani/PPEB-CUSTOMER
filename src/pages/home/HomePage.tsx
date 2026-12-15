import { useAuth } from '../../hooks/useAuth'
import LandingPage from './LandingPage'

// Beranda sama untuk tamu dan orang tua yang sudah login; pembedanya ada di Header
// dan di data "Jadwal terdekat" (lihat UpcomingSchedules).
export default function HomePage() {
  const { isLoading } = useAuth()
  // Tunggu status login agar bagian jadwal tidak memanggil endpoint yang salah lalu berganti.
  if (isLoading) return null
  return <LandingPage />
}
