import { Outlet } from 'react-router'

// Kerangka Web Customer. Menu bar atas (Jadwal Try Out, Jadwal Saya, Rapor; PRD 8.1)
// ditambahkan saat halamannya dibangun.
export default function CustomerLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white px-4 py-4 sm:px-6">
        <span className="font-semibold text-primary">Try Out TKA SD</span>
      </header>
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  )
}
