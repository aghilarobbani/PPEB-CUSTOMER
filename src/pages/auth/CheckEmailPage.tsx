import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import AuthCard from '../../components/auth/AuthCard'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { useResendVerification } from '../../hooks/useAuth'
import type { CheckEmailState } from '../../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../../lib/apiError'

// WC-02: setelah daftar, atau saat meminta link verifikasi baru.
// Tanpa email di state navigasi (mis. dari link kedaluwarsa) yang tampil adalah form isian email.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Sama dengan jeda kirim ulang di EmailVerificationController (backend). */
const RESEND_COOLDOWN_SECONDS = 60

export default function CheckEmailPage() {
  const state = useLocation().state as Partial<CheckEmailState> | null
  const navigate = useNavigate()
  const [sentTo, setSentTo] = useState<string | null>(state?.email ?? null)
  const [cooldown, setCooldown] = useState(state?.justSent ? RESEND_COOLDOWN_SECONDS : 0)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const resend = useResendVerification()

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  // Popup setelah daftar. `justSent` dihapus dari state navigasi agar popup tidak muncul lagi saat halaman dimuat ulang.
  const closeSentModal = () =>
    navigate('/cek-email', { replace: true, state: { email: state?.email ?? '' } satisfies CheckEmailState })

  const send = (target: string) => {
    resend.mutate(target, {
      onSuccess: () => {
        setSentTo(target)
        setCooldown(RESEND_COOLDOWN_SECONDS)
      },
      onError: (err) => setError(getFieldErrors(err).email),
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const target = email.trim()
    const nextError = !target
      ? 'Email wajib diisi.'
      : !EMAIL_PATTERN.test(target)
        ? 'Format email tidak valid.'
        : undefined
    setError(nextError)
    if (!nextError) send(target)
  }

  const formError = resend.isError && !error ? getErrorMessage(resend.error) : null
  const errorBox = formError ? (
    <p role="alert" className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-sm text-danger">
      {formError}
    </p>
  ) : null

  if (sentTo) {
    return (
      <>
        <AuthCard
          icon={<span className="text-2xl font-bold">@</span>}
          title="Cek email kamu"
          description={
            <>
              Buka link verifikasi yang dikirim ke <span className="font-medium break-all text-text">{sentTo}</span>, lalu
              masuk dengan email dan password yang kamu daftarkan. Link berlaku 60 menit.
            </>
          }
        >
          {errorBox}

          <Link
            to="/masuk"
            className="block w-full rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas"
          >
            Ke halaman Masuk
          </Link>

          <p className="mt-5 text-xs text-muted" aria-live="polite">
            {resend.isSuccess ? 'Link sudah dikirim. ' : 'Belum menerima? '}
            {cooldown > 0 ? (
              `Kirim ulang dalam ${cooldown} detik`
            ) : (
              <button
                type="button"
                onClick={() => send(sentTo)}
                disabled={resend.isPending}
                className="font-semibold text-primary hover:underline disabled:opacity-50"
              >
                {resend.isPending ? 'Mengirim…' : 'Kirim ulang'}
              </button>
            )}
          </p>
          <p className="mt-2 text-xs text-muted">
            Periksa juga folder spam. Salah alamat email?{' '}
            <Link to="/daftar" className="font-semibold text-primary hover:underline">
              Daftar ulang
            </Link>
          </p>
        </AuthCard>

        <Modal
          open={Boolean(state?.justSent)}
          onClose={closeSentModal}
          icon={<span className="text-2xl font-bold">@</span>}
          title="Verifikasi email kamu dulu"
          description={
            <>
              Akun berhasil dibuat. Link verifikasi sudah dikirim ke{' '}
              <span className="font-medium break-words text-text">{sentTo}</span>. Buka link itu untuk mengaktifkan akun.
              Kamu baru bisa masuk setelah email terverifikasi.
            </>
          }
          actions={
            <Button onClick={closeSentModal} className="w-full font-semibold sm:w-auto">
              Mengerti
            </Button>
          }
        />
      </>
    )
  }

  return (
    <AuthCard title="Kirim ulang verifikasi" description="Masukkan email yang kamu daftarkan. Kami kirim link verifikasi baru.">
      {errorBox}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error}
          autoFocus
        />
        <Button type="submit" disabled={resend.isPending} className="w-full font-semibold">
          {resend.isPending ? 'Mengirim…' : 'Kirim link verifikasi'}
        </Button>
      </form>

      <p className="mt-6 text-center">
        <Link to="/masuk" className="text-sm font-medium text-primary hover:underline">
          ← Kembali ke Masuk
        </Link>
      </p>
    </AuthCard>
  )
}
