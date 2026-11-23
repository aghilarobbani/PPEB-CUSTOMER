import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <Link to="/" className="text-sm font-medium text-primary hover:underline">
        Kembali ke beranda
      </Link>
    </div>
  )
}
