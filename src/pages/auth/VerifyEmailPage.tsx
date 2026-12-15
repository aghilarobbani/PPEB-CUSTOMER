import { Link, useSearchParams } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import { useVerifyEmail } from '../../hooks/useAuth'
import { getErrorCode, getErrorMessage } from '../../lib/apiError'

// WC-02: tujuan link email, /verifikasi-email?id=…&hash=…&expires=…&signature=… (dibentuk backend).

const PRIMARY_LINK =
  'block w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'

export default function VerifyEmailPage() {
  const [search] = useSearchParams()
  const id = search.get('id')
  const hash = search.get('hash')
  const expires = search.get('expires')
  const signature = search.get('signature')
  const params = id && hash && expires && signature ? { id, hash, expires, signature } : null
  const verify = useVerifyEmail(params)

  if (verify.isSuccess) {
    return (
      <AuthCard
        icon={
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-5" aria-hidden="true">
            <path d="M5 10.5l3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
        iconTone="success"
        title="Email terverifikasi"
        description="Akun kamu sudah aktif. Silakan masuk dengan email dan password yang didaftarkan."
      >
        <Link to="/masuk" replace state={{ from: '/jadwal' }} className={PRIMARY_LINK}>
          Masuk
        </Link>
      </AuthCard>
    )
  }

  if (params && verify.isPending) {
    return (
      <AuthCard icon={<span className="text-2xl font-bold">@</span>} title="Memverifikasi email…">
        <p role="status" className="text-sm text-muted">
          Tunggu sebentar.
        </p>
      </AuthCard>
    )
  }

  const code = getErrorCode(verify.error)
  // Bukan penolakan link (server mati, koneksi putus, terlalu banyak percobaan): link masih bisa dicoba lagi.
  if (params && code !== 'verification_link_invalid' && code !== 'verification_link_expired') {
    return (
      <AuthCard
        icon={<span className="text-2xl font-bold">!</span>}
        iconTone="danger"
        title="Verifikasi belum berhasil"
        description={getErrorMessage(verify.error)}
      >
        <Button onClick={() => void verify.refetch()} disabled={verify.isFetching} className="w-full font-semibold">
          {verify.isFetching ? 'Mencoba…' : 'Coba lagi'}
        </Button>
      </AuthCard>
    )
  }

  const expired = code === 'verification_link_expired'
  return (
    <AuthCard
      icon={<span className="text-2xl font-bold">!</span>}
      iconTone="danger"
      title={expired ? 'Link kedaluwarsa' : 'Link tidak valid'}
      description={
        expired
          ? 'Link verifikasi hanya berlaku 60 menit. Minta link baru untuk melanjutkan.'
          : 'Link verifikasi tidak lengkap atau sudah berubah. Buka lagi dari email, atau minta link baru.'
      }
    >
      <Link to="/cek-email" className={PRIMARY_LINK}>
        Minta link baru
      </Link>
    </AuthCard>
  )
}
