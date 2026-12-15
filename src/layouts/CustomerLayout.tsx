import { Outlet, ScrollRestoration } from 'react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'

// Kerangka Web Customer: Header global (isinya berganti sesuai status login) + Footer.
// Lebar konten diatur tiap halaman (Container / AuthCard) karena beranda memakai section selebar layar.
// Ruang Try Out (layar penuh, PRD 8.1) nanti berada di luar layout ini.
export default function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* Scroll ke atas saat pindah halaman, dan ke section saat URL punya #hash. */}
      <ScrollRestoration />
    </div>
  )
}
